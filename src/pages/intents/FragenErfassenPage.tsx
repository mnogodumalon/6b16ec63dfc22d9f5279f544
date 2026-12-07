/**
 * Fragen erfassen — 3-Schritt-Wizard.
 * Steps: 1) Abend wählen → 2) Fragen erfassen (mehrere, mit Antworten A–D, richtiger Antwort, Punkten) → 3) Prüfen & speichern.
 * Reads: quizabende. Writes: fragen (mehrere pro Durchlauf, zunächst nicht aktiv).
 * Composes: IntentWizardShell, EntitySelectStep, ListEntries, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { ListEntries } from '@/components/blocks/ListEntries';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldDate } from '@/lib/journey';
import { useFragenErfassenFlow } from '@/lib/journey/flows/FragenErfassen';
import { tx } from '@/i18n';

export default function FragenErfassenPage() {
  const [step, setStep] = useState(1);
  const flow = useFragenErfassenFlow({
    steps: {
      abend: 1,
      reihenfolge: 2,
      fragetext: 2,
      antwort_a: 2,
      antwort_b: 2,
      antwort_c: 2,
      antwort_d: 2,
      richtige_antwort: 2,
      punkte: 2,
    },
    items: {
      abend: r => {
        const beginn = fieldDate(r, 'beginn');
        const ort = fieldText(r, 'ort');
        const when = beginn ? format(parseISO(beginn), 'dd.MM.yyyy HH:mm') : '';
        return { id: r.id, title: fieldText(r, 'titel'), subtitle: [when, ort].filter(Boolean).join(' · ') };
      },
    },
  });

  return (
    <IntentWizardShell
      title={tx('Fragen erfassen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Mehrere Quizfragen für einen Abend auf einmal anlegen.'),
        needs: [tx('Fragetexte'), tx('Vier Antworten pro Frage'), tx('Die richtige Antwort')],
      }}
    >
      <WizardStep label={tx('Abend')} description={tx('Für welchen Quizabend sind die Fragen?')}>
        <EntitySelectStep
          {...flow.picks.abend.select}
          {...flow.pick('abend')}
          searchPlaceholder={tx('Titel des Abends …')}
        />
      </WizardStep>

      <WizardStep
        label={tx('Fragen')}
        description={tx('Frage ausfüllen und hinzufügen — so oft du willst.')}
        needs={['abend']}
      >
        <ListEntries list={flow.lists.fragen} addLabel={tx('Frage hinzufügen')}>
          <Bound form={flow.forms.fragen} name="reihenfolge" />
          <Bound form={flow.forms.fragen} name="fragetext" rows={3} />
          <Bound form={flow.forms.fragen} name="antwort_a" />
          <Bound form={flow.forms.fragen} name="antwort_b" />
          <Bound form={flow.forms.fragen} name="antwort_c" />
          <Bound form={flow.forms.fragen} name="antwort_d" />
          <Bound form={flow.forms.fragen} name="richtige_antwort" />
          <Bound form={flow.forms.fragen} name="punkte" />
        </ListEntries>
        <StepNav
          onBack={() => setStep(1)}
          onNext={() => flow.validateStep(2)}
          nextStepLabel={tx('Prüfen')}
        />
      </WizardStep>

      <WizardStep label={tx('Prüfen')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            items={[{ key: 'aktiv', label: tx('Aktuell aktiv'), value: tx('Nein') }]}
            whatHappensNext={tx('Die Fragen werden gespeichert, sind aber noch nicht aktiv. Schalte sie am Abend einzeln frei.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          next={[
            { label: tx('Frage aktiv schalten'), href: '#/intents/frage-aktiv-schalten' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
          whatHappensNext={tx('Die Fragen sind angelegt und noch nicht aktiv.')}
        />
      )}
    </IntentWizardShell>
  );
}
