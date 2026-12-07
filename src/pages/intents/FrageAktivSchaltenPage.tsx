/**
 * Frage aktiv schalten — 3-Schritt-Wizard.
 * Steps: 1) Abend wählen → 2) Eine noch nicht aktive Frage des Abends wählen → 3) Bestätigen & aktiv schalten.
 * Reads: quizabende (Abendliste über flow.port), fragen (Pick im Flow-Hook). Writes: fragen (aktiv = true, Update).
 * Composes: IntentWizardShell, EntitySelectStep, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { IconCalendarEvent, IconMapPin } from '@tabler/icons-react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldNumber, fieldDate, fieldRef, useLiveList } from '@/lib/journey';
import type { JourneyRecord } from '@/lib/journey';
import { useFrageAktivSchaltenFlow } from '@/lib/journey/flows/FrageAktivSchalten';
import { dateFnsLocale, tx } from '@/i18n';

export default function FrageAktivSchaltenPage() {
  const [step, setStep] = useState(1);
  const [abendId, setAbendId] = useState<string | null>(null);
  const [abendTitel, setAbendTitel] = useState('');

  const flow = useFrageAktivSchaltenFlow({
    steps: { fragen: 2 },
    items: {
      fragen: r => {
        const nr = fieldNumber(r, 'reihenfolge');
        const punkte = fieldNumber(r, 'punkte');
        return {
          id: r.id,
          title: `${nr != null ? `${nr}. ` : ''}${fieldText(r, 'fragetext')}`,
          subtitle: punkte != null ? tx`${punkte} Punkte` : undefined,
        };
      },
    },
    where: {
      fragen: r => abendId != null && fieldRef(r, 'abend') === abendId && r.fields.aktiv !== true,
    },
  });

  const abende = useLiveList(flow.port, 'quizabende', { intervalMs: 0 });
  const today = format(new Date(), 'yyyy-MM-dd');
  const startOf = (r: JourneyRecord) => fieldDate(r, 'beginn') ?? '';
  const sorted = [...abende.records].sort((a, b) => {
    const au = startOf(a).slice(0, 10) >= today;
    const bu = startOf(b).slice(0, 10) >= today;
    if (au !== bu) return au ? -1 : 1;
    return au ? startOf(a).localeCompare(startOf(b)) : startOf(b).localeCompare(startOf(a));
  });

  const when = (iso: string) => {
    if (!iso) return '';
    try {
      return format(parseISO(iso), 'EEE, dd.MM.yyyy HH:mm', { locale: dateFnsLocale() });
    } catch {
      return iso;
    }
  };

  const pickAbend = (r: JourneyRecord) => {
    setAbendId(r.id);
    setAbendTitel(fieldText(r, 'titel'));
    setStep(2);
  };

  return (
    <IntentWizardShell
      title={tx('Frage aktiv schalten')}
      currentStep={step}
      onStepChange={setStep}
      loading={abende.loading && !abende.loaded}
      error={abende.error}
      onRetry={abende.reload}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{ description: tx('Eine Frage des Abends freigeben, damit Teams darauf antworten können.'), needs: [tx('Den Abend, der gerade läuft')] }}
    >
      <WizardStep label={tx('Abend')} description={tx('Für welchen Abend willst du eine Frage freischalten?')}>
        {sorted.length === 0 ? (
          <p className="text-sm text-muted-foreground">{tx('Es gibt noch keinen Quizabend.')}</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {sorted.map(r => {
              const beginn = startOf(r);
              const isToday = beginn.slice(0, 10) === today;
              const past = beginn.slice(0, 10) < today;
              const ort = fieldText(r, 'ort');
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => pickAbend(r)}
                  className={`min-w-0 overflow-hidden rounded-xl border p-4 text-left transition-colors hover:bg-muted ${
                    abendId === r.id ? 'border-primary bg-primary/5' : 'border-border bg-card'
                  } ${past ? 'opacity-70' : ''}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="min-w-0 truncate font-medium text-foreground">{fieldText(r, 'titel')}</span>
                    {isToday && (
                      <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
                        {tx('Heute')}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                    <IconCalendarEvent size={16} className="shrink-0" />
                    <span className="truncate">{when(beginn)}</span>
                  </div>
                  {ort && (
                    <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                      <IconMapPin size={16} className="shrink-0" />
                      <span className="truncate">{ort}</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </WizardStep>

      <WizardStep
        label={tx('Frage')}
        description={abendTitel ? tx`Welche Frage von „${abendTitel}“ soll jetzt aktiv werden?` : tx('Welche Frage soll jetzt aktiv werden?')}
      >
        {abendId ? (
          <EntitySelectStep
            {...flow.picks.fragen.select}
            {...flow.pick('fragen')}
            searchPlaceholder={tx('Frage suchen …')}
            emptyText={tx('Alle Fragen dieses Abends sind schon aktiv oder es gibt noch keine. Neue Fragen legst du im Ablauf „Fragen für einen Abend erfassen“ an.')}
          />
        ) : (
          <StepNav onBack={() => setStep(1)} nextDisabled>
            {tx('Dieser Schritt braucht zuerst die Wahl eines Abends.')}
          </StepNav>
        )}
      </WizardStep>

      <WizardStep label={tx('Prüfen')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            items={[{ key: 'aktiv_neu', label: tx('Danach'), value: tx('Aktiv — Teams können nur auf diese Frage antworten') }]}
            whatHappensNext={tx('Die Frage wird freigegeben. Teams können dann nur auf sie antworten.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          undo={flow.undo}
          actions={{ copy: false, print: false }}
          next={[
            { label: tx('Frage schließen'), href: '#/intents/frage-schliessen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
