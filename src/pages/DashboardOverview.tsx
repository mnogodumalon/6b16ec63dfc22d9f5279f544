import { useMemo, useState } from 'react';
import { format } from 'date-fns';
import { IconPlus, IconListCheck, IconTable, IconPlayerPlay, IconQrcode, IconTrophy } from '@tabler/icons-react';
import type { DashboardData } from '@/hooks/useDashboardData';
import { useEntityCrud } from '@/components/EntityCrud';
import { flowActionFor, countOf } from '@/config/plan';
import { extractRecordId } from '@/services/livingAppsService';
import { formatDate, lookupKey } from '@/lib/formatters';
import { useClock, gruss, namen } from '@/lib/polish';
import { tx, appLabel } from '@/i18n';
import { DashboardGrid } from '@/components/DashboardGrid';
import { StatStrip, StatStripItem } from '@/components/StatCard';
import { WorkList } from '@/components/WorkList';
import { HeroBanner } from '@/components/HeroBanner';
import { Button } from '@/components/ui/button';
import { QuizAntwortenQr, QuizRanglisteQr } from '@/components/widgets/JoinQr';
import { RecordDoorLink } from '@/components/widgets/RecordDoorLink';

const KEYS = ['a', 'b', 'c', 'd'] as const;

export default function DashboardOverview({ data }: { data: DashboardData }) {
  const { quizabende } = data;
  const crud = useEntityCrud(data, {
    footer: (top) => {
      if (top.type !== 'fragen') return undefined;
      const r = top.record;
      const go = flowActionFor('fragen', 'aktiv', r.record_id, r.fields.aktiv ? 'false' : 'true');
      return go ? { label: r.fields.aktiv ? tx('Frage schließen') : tx('Frage aktiv schalten'), onClick: go } : undefined;
    },
  });
  const enrichedTische = crud.enriched.tische;
  const enrichedFragen = crud.enriched.fragen;
  const enrichedAntworten = crud.enriched.antworten;
  const clock = useClock();
  const today = format(clock, 'yyyy-MM-dd');
  const [pickedId, setPickedId] = useState<string | null>(null);

  const abende = useMemo(
    () => [...quizabende].sort((a, b) => (a.fields.beginn ?? '').localeCompare(b.fields.beginn ?? '')),
    [quizabende],
  );
  const defaultAbend = abende.find(a => (a.fields.beginn ?? '').slice(0, 10) >= today) ?? abende[abende.length - 1];
  const abend = abende.find(a => a.record_id === pickedId) ?? defaultAbend;
  const abendId = abend?.record_id;

  const fragenA = useMemo(
    () => enrichedFragen.filter(f => extractRecordId(f.fields.abend) === abendId)
      .sort((a, b) => (a.fields.reihenfolge ?? 0) - (b.fields.reihenfolge ?? 0)),
    [enrichedFragen, abendId],
  );
  const tischeA = useMemo(
    () => enrichedTische.filter(t => extractRecordId(t.fields.abend) === abendId)
      .sort((a, b) => (a.fields.tischnummer ?? '').localeCompare(b.fields.tischnummer ?? '', undefined, { numeric: true })),
    [enrichedTische, abendId],
  );
  const antwortenA = useMemo(
    () => enrichedAntworten.filter(a => extractRecordId(a.fields.abend) === abendId),
    [enrichedAntworten, abendId],
  );

  const aktive = fragenA.find(f => f.fields.aktiv);
  const countsFor = (frageId: string) => {
    const c = { a: 0, b: 0, c: 0, d: 0, total: 0 };
    for (const a of antwortenA) {
      if (extractRecordId(a.fields.frage) !== frageId) continue;
      const k = lookupKey(a.fields.gewaehlte_antwort) as (typeof KEYS)[number] | undefined;
      if (k && k in c) c[k]++;
      c.total++;
    }
    return c;
  };
  const aktivCounts = aktive ? countsFor(aktive.record_id) : null;

  const rangliste = useMemo(() => {
    const punkte = new Map(fragenA.map(f => [f.record_id, f]));
    const teams = new Map<string, { name: string; tisch: string; code: string; punkte: number; antworten: number }>();
    for (const a of antwortenA) {
      const name = a.fields.teamname?.trim() || '—';
      const key = `${name.toLowerCase()}|${extractRecordId(a.fields.tisch) ?? ''}`;
      const t = teams.get(key) ?? { name, tisch: a.tischName, code: a.fields.teamcode ?? '', punkte: 0, antworten: 0 };
      t.antworten++;
      const f = punkte.get(extractRecordId(a.fields.frage) ?? '');
      if (a.fields.gewertet && f && lookupKey(f.fields.richtige_antwort) === lookupKey(a.fields.gewaehlte_antwort)) {
        t.punkte += f.fields.punkte ?? 1;
      }
      teams.set(key, t);
    }
    return [...teams.values()].sort((x, y) => y.punkte - x.punkte || x.name.localeCompare(y.name));
  }, [antwortenA, fragenA]);

  const openFlow = (slug: string) => () => { window.location.hash = `/intents/${slug}`; };
  const activate = (id: string) => flowActionFor('fragen', 'aktiv', id, 'true');
  const nextInactive = fragenA.find(f => !f.fields.aktiv);
  const abendLabel = abend ? `${abend.fields.titel ?? ''}` : '';
  const isToday = !!abend && (abend.fields.beginn ?? '').slice(0, 10) === today;

  const contextLine = !abend
    ? tx('Lege deinen ersten Quizabend an, dann erscheinen hier Fragen, Tische und Rangliste.')
    : aktive
      ? tx`${abendLabel}: Aktiv ist Frage ${aktive.fields.reihenfolge ?? ''} — „${aktive.fields.fragetext ?? ''}“. ${rangliste.length > 0 ? tx`Vorn liegt ${namen([rangliste[0].name])}.` : ''}`
      : rangliste.length > 0
        ? tx`${abendLabel}: Keine Frage aktiv. Vorn liegt ${namen([rangliste[0].name])}.`
        : tx`${abendLabel} am ${formatDate(abend.fields.beginn)}: Noch keine Frage aktiv.`;

  const hero = abend && !aktive && fragenA.length > 0 && isToday ? (
    <HeroBanner
      icon={<IconPlayerPlay size={18} />}
      action={{
        label: tx('Frage aktiv schalten'),
        onClick: () => { if (nextInactive) (activate(nextInactive.record_id) ?? (() => crud.fragen.openDetail(nextInactive)))(); },
      }}
    >
      {tx('Heute ist Quizabend, aber keine Frage ist aktiv — die Teams sehen noch nichts.')}
    </HeroBanner>
  ) : undefined;

  const antwortText = (f: (typeof fragenA)[number], k: (typeof KEYS)[number]) => f.fields[`antwort_${k}` as const] ?? '';

  const primary = abend && (
    <div className="space-y-6">
      <section className="rounded-2xl border bg-card p-4 sm:p-6 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="text-sm font-medium text-muted-foreground">{tx('Aktive Frage')}</h2>
          {aktive && (
            <Button size="sm" variant="outline" onClick={flowActionFor('fragen', 'aktiv', aktive.record_id, 'false') ?? undefined}>
              {tx('Frage schließen')}
            </Button>
          )}
        </div>
        {aktive && aktivCounts ? (
          <div className="space-y-4">
            <button type="button" className="text-left text-xl sm:text-2xl font-semibold leading-snug" onClick={() => crud.fragen.openDetail(aktive)}>
              {aktive.fields.fragetext}
            </button>
            <div className="grid gap-2 sm:grid-cols-2">
              {KEYS.map(k => {
                const n = aktivCounts[k];
                const pct = aktivCounts.total ? Math.round((n / aktivCounts.total) * 100) : 0;
                const right = lookupKey(aktive.fields.richtige_antwort) === k;
                return (
                  <div key={k} className="relative rounded-xl border p-3 overflow-hidden min-w-0">
                    <div className={`absolute inset-y-0 left-0 ${right ? 'bg-emerald-100' : 'bg-muted'}`} style={{ width: `${pct}%` }} />
                    <div className="relative flex items-center gap-3 min-w-0">
                      <span className="font-bold uppercase w-6 shrink-0">{k}</span>
                      <span className="flex-1 min-w-0 truncate">{antwortText(aktive, k)}</span>
                      <span className="shrink-0 text-sm tabular-nums text-muted-foreground">{n}</span>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="text-sm text-muted-foreground">
              {countOf('antworten', aktivCounts.total, appLabel('antworten'))}
            </p>
          </div>
        ) : (
          <p className="text-muted-foreground">
            {nextInactive ? tx`Keine Frage aktiv. Als Nächstes: „${nextInactive.fields.fragetext ?? ''}“` : tx('Noch keine Fragen für diesen Abend.')}
          </p>
        )}
      </section>

      <section className="rounded-2xl border bg-card overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-3 border-b">
          <IconTrophy size={16} className="shrink-0 text-muted-foreground" />
          <h2 className="text-sm font-medium">{tx('Punktetabelle')}</h2>
        </div>
        {rangliste.length === 0 ? (
          <p className="p-4 text-sm text-muted-foreground">{tx('Noch keine Antworten an diesem Abend.')}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-muted-foreground">
                <tr>
                  <th className="px-4 py-2 w-12">#</th>
                  <th className="px-2 py-2">{tx('Team')}</th>
                  <th className="px-2 py-2 text-right">{tx('Punkte')}</th>
                  <th className="px-4 py-2 text-right">{tx('Teamcode')}</th>
                </tr>
              </thead>
              <tbody>
                {rangliste.map((t, i) => (
                  <tr key={`${t.name}-${t.tisch}-${i}`} className="border-t">
                    <td className="px-4 py-2 font-semibold">{i + 1}</td>
                    <td className="px-2 py-2 min-w-0">
                      <div className="font-medium truncate">{t.name}</div>
                      <div className="text-xs text-muted-foreground">{t.tisch}</div>
                    </td>
                    <td className="px-2 py-2 text-right tabular-nums font-semibold">{t.punkte}</td>
                    <td className="px-4 py-2 text-right font-mono">{t.code}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );

  const aside = abend ? (
    <>
      <WorkList
        title={tx('Fragen des Abends')}
        max={8}
        items={fragenA.map(f => {
          const go = f.fields.aktiv ? null : activate(f.record_id);
          const c = countsFor(f.record_id);
          return {
            id: f.record_id,
            title: `${f.fields.reihenfolge ?? ''}. ${f.fields.fragetext ?? ''}`,
            secondLine: (
              <>
                <span className={f.fields.aktiv ? 'font-medium text-emerald-600' : 'text-muted-foreground'}>
                  {f.fields.aktiv ? tx('Aktiv') : tx('Inaktiv')}
                </span>
                <span className="text-muted-foreground"> · {countOf('antworten', c.total, appLabel('antworten'))}</span>
              </>
            ),
            action: go ? { label: tx('Aktiv schalten'), onClick: go } : undefined,
          };
        })}
        onItemClick={id => { const r = fragenA.find(x => x.record_id === id); if (r) crud.fragen.openDetail(r); }}
        empty={{ text: tx('Noch keine Fragen erfasst.'), action: { label: tx('Fragen erfassen'), onClick: openFlow('fragen-erfassen') } }}
      />
      <WorkList
        title={tx('Tische des Abends')}
        max={6}
        items={tischeA.map(t => ({
          id: t.record_id,
          title: t.fields.tischnummer ?? '—',
          secondLine: (
            <span className="text-muted-foreground">
              {t.fields.sitzplaetze ? tx`${t.fields.sitzplaetze} Plätze` : tx('Plätze offen')}
              {' · '}{countOf('antworten', antwortenA.filter(a => extractRecordId(a.fields.tisch) === t.record_id).length, appLabel('antworten'))}
            </span>
          ),
        }))}
        onItemClick={id => { const r = tischeA.find(x => x.record_id === id); if (r) crud.tische.openDetail(r); }}
        empty={{ text: tx('Noch keine Tische angelegt.'), action: { label: tx('Tische anlegen'), onClick: openFlow('tische-anlegen') } }}
      />
      <section className="rounded-2xl border bg-card p-4 overflow-hidden space-y-3">
        <div className="flex items-center gap-2">
          <IconQrcode size={16} className="shrink-0 text-muted-foreground" />
          <h2 className="text-sm font-medium">{tx('Link & QR-Code für die Tische')}</h2>
        </div>
        <div className="flex flex-wrap gap-4">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground mb-1">{tx('Mitspielen')}</p>
            <QuizAntwortenQr recordId={abend.record_id} size={140} />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground mb-1">{tx('Rangliste')}</p>
            <QuizRanglisteQr recordId={abend.record_id} size={140} />
          </div>
        </div>
        <RecordDoorLink page="quiz-antworten" recordId={abend.record_id} />
      </section>
    </>
  ) : undefined;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold">{gruss(clock)}</h1>
          <p className="text-muted-foreground">{contextLine}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {crud.quizabende.canWrite && (
            <Button size="sm" onClick={() => crud.quizabende.openCreate({})}>
              <IconPlus size={16} className="shrink-0" />{tx('Neuer Abend')}
            </Button>
          )}
          <Button size="sm" variant="outline" onClick={openFlow('fragen-erfassen')}>
            <IconListCheck size={16} className="shrink-0" />{tx('Fragen erfassen')}
          </Button>
          <Button size="sm" variant="outline" onClick={openFlow('tische-anlegen')}>
            <IconTable size={16} className="shrink-0" />{tx('Tische anlegen')}
          </Button>
        </div>
      </div>

      {abende.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {abende.map(a => (
            <Button
              key={a.record_id}
              size="sm"
              variant={a.record_id === abendId ? 'default' : 'outline'}
              onClick={() => setPickedId(a.record_id)}
            >
              {a.fields.titel} · {formatDate(a.fields.beginn)}
            </Button>
          ))}
        </div>
      )}

      {abend ? (
        <DashboardGrid
          variant="split"
          hero={hero}
          kpis={
            <StatStrip>
              <StatStripItem title={appLabel('tische')} value={tischeA.length} />
              <StatStripItem title={appLabel('fragen')} value={fragenA.length} />
              <StatStripItem title={tx('Teams')} value={rangliste.length} />
              <StatStripItem title={appLabel('antworten')} value={antwortenA.length} />
            </StatStrip>
          }
          aside={aside}
          primary={primary}
        />
      ) : (
        <div className="rounded-2xl border bg-card p-8 text-center space-y-3">
          <p className="text-muted-foreground">{tx('Noch kein Quizabend angelegt.')}</p>
          {crud.quizabende.canWrite && (
            <Button onClick={() => crud.quizabende.openCreate({})}>{tx('Ersten Abend anlegen')}</Button>
          )}
        </div>
      )}
      {crud.surfaces}
    </div>
  );
}
