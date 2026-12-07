/**
 * Tische anlegen — 3-Schritt-Wizard.
 * Steps: 1) Abend wählen → 2) Mehrere Tische mit Tischnummer und Sitzplätzen erfassen → 3) Prüfen & speichern.
 * Reads: quizabende. Writes: tische (one record per list entry, via useTischeAnlegenFlow).
 * Composes: IntentWizardShell, EntitySelectStep, ListEntries, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { ListEntries } from '@/components/blocks/ListEntries';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldDate } from '@/lib/journey';
import { useTischeAnlegenFlow } from '@/lib/journey/flows/TischeAnlegen';
import { tx } from '@/i18n';

export default function TischeAnlegenPage() {
  const [step, setStep] = useState(1);
  const flow = useTischeAnlegenFlow({
    steps: { abend: 1, tischnummer: 2, sitzplaetze: 2 },
    items: {
      abend: r => ({
        id: r.id,
        title: fieldText(r, 'titel'),
        subtitle: [fieldDate(r, 'beginn')?.replace('T', ' '), fieldText(r, 'ort')].filter(Boolean).join(' · '),
      }),
    },
  });

  return (
    <IntentWizardShell
      title={tx('Tische anlegen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Lege mehrere Tische für einen Quizabend auf einmal an.'),
        needs: [tx('Den Quizabend'), tx('Tischnummern und Sitzplätze')],
      }}
    >
      <WizardStep label={tx('Abend')} description={tx('Für welchen Abend legst du Tische an?')}>
        <EntitySelectStep
          {...flow.picks.abend.select}
          {...flow.pick('abend')}
          searchPlaceholder={tx('Titel des Abends …')}
        />
      </WizardStep>
      <WizardStep
        label={tx('Tische')}
        description={tx('Erfasse Tischnummer und Sitzplätze und füge jeden Tisch hinzu.')}
        needs={['abend']}
      >
        <div className="space-y-4">
          <ListEntries list={flow.lists.tische}>
            <Bound form={flow.forms.tische} name="tischnummer" />
            <Bound form={flow.forms.tische} name="sitzplaetze" />
          </ListEntries>
          <StepNav
            onBack={() => setStep(1)}
            onNext={() => flow.validateStep(2)}
            nextStepLabel={tx('Prüfen')}
          />
        </div>
      </WizardStep>
      <WizardStep label={tx('Prüfen')} description={tx('Prüfe die Tische und speichere sie.')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            whatHappensNext={tx('Antworten können danach nur zu diesen Tischen abgegeben werden.')}
          />
        )}
      </WizardStep>
      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          next={[
            { label: tx('Fragen erfassen'), href: '#/intents/fragen-erfassen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
