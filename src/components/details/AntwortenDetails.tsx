import type { Antworten, Quizabende, Fragen, Tische } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf } from '@/lib/journey/rules';

export interface AntwortenDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Antworten;
  /** N:1-Ziel „Quizabende": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  quizabendeList: Quizabende[];
  /** Klick auf die Quizabende-Relation → overlay.push auf dessen Detail. */
  onOpenQuizabende?: (record: Quizabende) => void;
  /** N:1-Ziel „Fragen": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  fragenList: Fragen[];
  /** Klick auf die Fragen-Relation → overlay.push auf dessen Detail. */
  onOpenFragen?: (record: Fragen) => void;
  /** N:1-Ziel „Tische": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  tischeList: Tische[];
  /** Klick auf die Tische-Relation → overlay.push auf dessen Detail. */
  onOpenTische?: (record: Tische) => void;
}

export function AntwortenDetails({
  record,
  quizabendeList,
  onOpenQuizabende,
  fragenList,
  onOpenFragen,
  tischeList,
  onOpenTische,
}: AntwortenDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const abendTarget = quizabendeList.find(r => r.record_id === extractRecordId(record.fields.abend));
  const frageTarget = fragenList.find(r => r.record_id === extractRecordId(record.fields.frage));
  const tischTarget = tischeList.find(r => r.record_id === extractRecordId(record.fields.tisch));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('antworten', 'gewaehlte_antwort')} value={record.fields.gewaehlte_antwort} format="pill" />
        <RecordField label={fieldLabel('antworten', 'teamname')} value={record.fields.teamname} format="text" />
        <RecordField label={fieldLabel('antworten', 'teamcode')} value={record.fields.teamcode} format="text" />
        <RecordField label={fieldLabel('antworten', 'abgegeben_am')} value={record.fields.abgegeben_am} format="datetime" />
        <RecordField label={fieldLabel('antworten', 'gewertet')} value={record.fields.gewertet} format="bool" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={2}>
        <RecordRelation
          label={fieldLabel('antworten', 'abend')}
          name={abendTarget ? (displayNameOf('quizabende', abendTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[abendTarget?.fields.ort].filter(Boolean).join(' · ') || undefined}
          onClick={abendTarget && onOpenQuizabende ? () => onOpenQuizabende!(abendTarget!) : undefined}
        />
        <RecordRelation
          label={fieldLabel('antworten', 'frage')}
          name={frageTarget ? (displayNameOf('fragen', frageTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[frageTarget?.fields.antwort_b, frageTarget?.fields.antwort_c].filter(Boolean).join(' · ') || undefined}
          onClick={frageTarget && onOpenFragen ? () => onOpenFragen!(frageTarget!) : undefined}
        />
        <RecordRelation
          label={fieldLabel('antworten', 'tisch')}
          name={tischTarget ? (displayNameOf('tische', tischTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={undefined}
          onClick={tischTarget && onOpenTische ? () => onOpenTische!(tischTarget!) : undefined}
        />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.ANTWORTEN} recordId={record.record_id} readOnly={!perms.canWrite('antworten')} />
    </>
  );
}
