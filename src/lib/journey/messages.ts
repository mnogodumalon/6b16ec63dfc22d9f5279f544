/**
 * Required-field messages — WRITTEN BY THE BUILD AGENT, never by a heuristic.
 *
 * The layer knows two things about an empty required field: that it is
 * required and what its label is. Out of that it can only say „„Anreise" ist
 * ein Pflichtfeld". What the person should do instead („Bitte einen Gast
 * auswählen.") is meaning, and meaning is the agent's: the Phase-2 orchestrator
 * writes one short instruction per required field — what is needed, not why — to
 * `.intents-staging/messages.json`, the integration step validates it against
 * the app metadata and renders it into the block below. Scaffold updates keep
 * the block. Do not edit outside the markers.
 *
 * Every door reads this and nothing else: `useStepForm` (flows and public
 * pages), the generated {Entity}Dialog and the public form's server-error line.
 * A field without a sentence falls back to the label sentence — never to a
 * bare „Dieses Feld ist erforderlich".
 *
 * Required fields per entity (from the base view):
 *   - quizabende: titel (Titel des Abends), beginn (Beginn)
 *   - tische: abend (Abend), tischnummer (Tischnummer)
 *   - fragen: abend (Abend), fragetext (Frage), antwort_a (Antwort A), antwort_b (Antwort B), antwort_c (Antwort C), antwort_d (Antwort D), richtige_antwort (Richtige Antwort)
 *   - antworten: abend (Abend), frage (Frage), tisch (Tisch), gewaehlte_antwort (Deine Antwort), teamname (Teamname)
 */
import { t, tx } from '@/i18n';
import { labelOf, type EntityKey } from './rules';

/** The writable fields of each entity — the keys a message may address (generated). */
export interface MessageFields {
  "quizabende": "titel" | "beginn" | "ort" | "beschreibung";
  "tische": "abend" | "tischnummer" | "sitzplaetze";
  "fragen": "abend" | "reihenfolge" | "fragetext" | "antwort_a" | "antwort_b" | "antwort_c" | "antwort_d" | "richtige_antwort" | "punkte" | "aktiv";
  "antworten": "abend" | "frage" | "tisch" | "gewaehlte_antwort" | "teamname" | "teamcode" | "abgegeben_am" | "gewertet";
}
export type MessageFieldKey<E extends EntityKey> = E extends keyof MessageFields ? MessageFields[E] : never;

export const REQUIRED_MESSAGES: { [E in EntityKey]?: Partial<Record<MessageFieldKey<E>, string>> } = {
  // <custom:messages>
  quizabende: { titel: "Bitte den Titel des Abends eingeben.", beginn: "Bitte Datum und Uhrzeit des Beginns wählen." },
  tische: { abend: "Bitte einen Abend auswählen.", tischnummer: "Bitte die Tischnummer eingeben." },
  fragen: { abend: "Bitte einen Abend auswählen.", fragetext: "Bitte die Frage eingeben.", antwort_a: "Bitte Antwort A eingeben.", antwort_b: "Bitte Antwort B eingeben.", antwort_c: "Bitte Antwort C eingeben.", antwort_d: "Bitte Antwort D eingeben.", richtige_antwort: "Bitte die richtige Antwort wählen." },
  antworten: { abend: "Bitte einen Abend auswählen.", frage: "Bitte eine Frage auswählen.", tisch: "Bitte einen Tisch auswählen.", gewaehlte_antwort: "Bitte eine Antwort wählen.", teamname: "Bitte den Teamnamen eingeben." },
  // </custom:messages>
};

/** The sentence shown when `key` of `entity` is required and empty — the
 *  agent's own text (translated at runtime like every page string), else the
 *  label sentence. Call it while rendering, not at module scope. */
export function requiredMessage(entity: EntityKey, key: string): string {
  const own = (REQUIRED_MESSAGES as Record<string, Record<string, string | undefined> | undefined>)[entity]?.[key];
  if (own && own.trim()) return tx(own);
  return t('v_required', { label: labelOf(entity, key) });
}

/** True when the agent wrote a sentence for the field. */
export function hasOwnMessage(entity: EntityKey, key: string): boolean {
  const own = (REQUIRED_MESSAGES as Record<string, Record<string, string | undefined> | undefined>)[entity]?.[key];
  return Boolean(own && own.trim());
}
