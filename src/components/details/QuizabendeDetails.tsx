import type { Quizabende, Tische, Fragen, Antworten } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf, displayPart } from '@/lib/journey/rules';

export interface QuizabendeDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Quizabende;
  /** 1:N „Tische" (abend): VOLLE Liste — der Block filtert auf diesen Record. */
  tischeList: Tische[];
  /** Zeilen-Klick → overlay.push auf das Tische-Detail (nie der Edit-Dialog). */
  onOpenTische: (record: Tische) => void;
  /** Kontextuelles „+": öffnet den Tische-Dialog mit diesem Record vorgesetzt. */
  onAddTische?: () => void;
  /** 1:N „Fragen" (abend): VOLLE Liste — der Block filtert auf diesen Record. */
  fragenList: Fragen[];
  /** Zeilen-Klick → overlay.push auf das Fragen-Detail (nie der Edit-Dialog). */
  onOpenFragen: (record: Fragen) => void;
  /** Kontextuelles „+": öffnet den Fragen-Dialog mit diesem Record vorgesetzt. */
  onAddFragen?: () => void;
  /** 1:N „Antworten" (abend): VOLLE Liste — der Block filtert auf diesen Record. */
  antwortenList: Antworten[];
  /** Zeilen-Klick → overlay.push auf das Antworten-Detail (nie der Edit-Dialog). */
  onOpenAntworten: (record: Antworten) => void;
  /** Kontextuelles „+": öffnet den Antworten-Dialog mit diesem Record vorgesetzt. */
  onAddAntworten?: () => void;
}

export function QuizabendeDetails({
  record,
  tischeList,
  onOpenTische,
  onAddTische,
  fragenList,
  onOpenFragen,
  onAddFragen,
  antwortenList,
  onOpenAntworten,
  onAddAntworten,
}: QuizabendeDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('quizabende', 'titel')} value={record.fields.titel} format="text" />
        <RecordField label={fieldLabel('quizabende', 'beginn')} value={record.fields.beginn} format="datetime" />
        <RecordField label={fieldLabel('quizabende', 'ort')} value={record.fields.ort} format="text" />
        <RecordField label={fieldLabel('quizabende', 'beschreibung')} value={record.fields.beschreibung} format="longtext" className="md:col-span-2" />
      </RecordSection>

      <SatelliteSection
        title={appLabel('tische')}
        items={tischeList.filter(r => extractRecordId(r.fields.abend) === record.record_id)}
        map={r => ({ name: displayNameOf('tische', r.fields as Record<string, unknown>) || appLabel('tische'), meta: undefined })}
        onOpen={onOpenTische}
        onAdd={onAddTische}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={appLabel('fragen')}
        items={fragenList.filter(r => extractRecordId(r.fields.abend) === record.record_id)}
        map={r => ({ name: displayNameOf('fragen', r.fields as Record<string, unknown>) || appLabel('fragen'), meta: undefined })}
        onOpen={onOpenFragen}
        onAdd={onAddFragen}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={appLabel('antworten')}
        items={antwortenList.filter(r => extractRecordId(r.fields.abend) === record.record_id)}
        map={r => ({ name: displayNameOf('antworten', r.fields as Record<string, unknown>) || appLabel('antworten'), meta: displayPart(r.fields.abgegeben_am) })}
        onOpen={onOpenAntworten}
        onAdd={onAddAntworten}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.QUIZABENDE} recordId={record.record_id} readOnly={!perms.canWrite('quizabende')} />
    </>
  );
}
