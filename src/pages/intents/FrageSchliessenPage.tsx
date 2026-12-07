/**
 * Frage schließen — 3-Schritt-Wizard.
 * Steps: 1) Abend wählen → 2) Die aktive Frage dieses Abends wählen → 3) Bestätigen: die Frage ist nicht mehr aktiv.
 * Reads: quizabende (Abend-Auswahl), fragen (aktive Fragen). Writes: fragen (aktiv = false, über useFrageSchliessenFlow).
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
import { fieldText, fieldDate, fieldRef, fieldNumber, useLiveList } from '@/lib/journey';
import { useFrageSchliessenFlow } from '@/lib/journey/flows/FrageSchliessen';
import { tx } from '@/i18n';

export default function FrageSchliessenPage() {
  const [step, setStep] = useState(1);
  const [abendId, setAbendId] = useState<string | null>(null);

  const flow = useFrageSchliessenFlow({
    steps: { fragen: 2 },
    items: {
      fragen: r => {
        const nr = fieldNumber(r, 'reihenfolge');
        return {
          id: r.id,
          title: fieldText(r, 'fragetext'),
          subtitle: nr != null ? tx`Frage ${nr}` : undefined,
        };
      },
    },
    where: {
      fragen: r => !abendId || fieldRef(r, 'abend') === abendId,
    },
  });

  const abende = useLiveList(flow.port, 'quizabende', { intervalMs: 0 });

  const abendTitel = (id: string | null) => {
    const rec = abende.records.find(a => a.id === id);
    return rec ? fieldText(rec, 'titel') : '';
  };

  return (
    <IntentWizardShell
      title={tx('Frage schließen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Beende die aktive Frage, damit keine weiteren Antworten darauf zählen.'),
        needs: [tx('Der Abend, an dem gespielt wird')],
      }}
    >
      <WizardStep label={tx('Abend')} description={tx('An welchem Quizabend läuft die Frage?')}>
        {abende.loading && !abende.loaded ? (
          <p className="text-sm text-muted-foreground">{tx('Abende werden geladen …')}</p>
        ) : abende.records.length === 0 ? (
          <p className="text-sm text-muted-foreground">{tx('Es gibt noch keinen Quizabend.')}</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {abende.records.map(a => {
              const beginn = fieldDate(a, 'beginn');
              const ort = fieldText(a, 'ort');
              const selected = a.id === abendId;
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => { setAbendId(a.id); setStep(2); }}
                  className={`min-w-0 overflow-hidden rounded-2xl border p-4 text-left transition-colors ${
                    selected ? 'border-primary bg-primary/10' : 'border-border bg-card hover:bg-muted'
                  }`}
                >
                  <div className="truncate font-medium text-foreground">{fieldText(a, 'titel')}</div>
                  {beginn && (
                    <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                      <IconCalendarEvent size={16} className="shrink-0" />
                      <span className="truncate">{format(parseISO(beginn), 'dd.MM.yyyy HH:mm')}</span>
                    </div>
                  )}
                  {ort && (
                    <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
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

      <WizardStep label={tx('Frage')} description={tx('Welche aktive Frage soll beendet werden?')}>
        {abendId ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">{tx`Aktive Fragen von „${abendTitel(abendId)}“`}</p>
            <EntitySelectStep
              {...flow.picks.fragen.select}
              {...flow.pick('fragen')}
              emptyText={tx('An diesem Abend ist gerade keine Frage aktiv.')}
              searchPlaceholder={tx('Fragetext suchen …')}
            />
            <StepNav onBack={() => setStep(1)} hideBack={false} nextDisabled>
              {tx('Tippe auf eine Frage, um fortzufahren.')}
            </StepNav>
          </div>
        ) : (
          <StepNav onBack={() => setStep(1)} nextDisabled>
            {tx('Dieser Schritt braucht die Auswahl des Abends aus Schritt 1.')}
          </StepNav>
        )}
      </WizardStep>

      <WizardStep label={tx('Prüfen')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            items={[{ key: 'aktiv', label: tx('Aktiv danach'), value: tx('Nein — keine weiteren Antworten zählen') }]}
            whatHappensNext={tx('Die Frage wird beendet. Du kannst sie danach wieder aktiv schalten.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          undo={flow.undo}
          next={[
            { label: tx('Frage aktiv schalten'), href: '#/intents/frage-aktiv-schalten' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
          whatHappensNext={tx('Auf diese Frage zählen keine weiteren Antworten mehr.')}
        />
      )}
    </IntentWizardShell>
  );
}
