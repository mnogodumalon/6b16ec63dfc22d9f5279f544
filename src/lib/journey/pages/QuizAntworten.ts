/**
 * useQuizAntwortenPage — the workings of the public page „quiz-antworten“, generated from the plan.
 *
 * Gäste öffnen den Link ihres Abends und sehen oben den Abend und groß die gerade aktive Frage mit den Antworten A bis D. Sie wählen ihren Tisch aus den Tischen des Abends, wählen eine Antwort und tippen den Teamnamen ein. Nach dem Absenden zeigt das Handy den Teamcode und den Knopf „Zur Rangliste“.
 *
 * A surface draws what this returns and nothing else: it loads no config, makes no port,
 * reads no link and sends nothing itself.
 *
 *   const page = useQuizAntwortenPage();
 *   switch (page.state) { case 'open': …; case 'sent': …; case 'empty': …; … }
 *
 * States: loading · unavailable (not published, or it could not be read — `retry`) ·
 * missing-link (opened without its record, or the record is gone) · empty (nothing to answer
 * right now) · open (the visitor makes the entry) · sent (just sent — `entry.another()`).
 */
import type { JourneyRecord } from '@/lib/journey';
import { usePublicEntry, type PublicEntryView } from '@/lib/journey/usePublicEntry';
import type { EntityKey } from '@/lib/journey/rules';
import type { PublicPageBase } from '@/lib/journey/usePublicPage';
import { frameHeading, frameState, usePageFacts, usePageFrame } from '@/lib/journey/pageFrame';
import { ENTRIES } from '@/config/entries';

export const QuizAntwortenSlug = 'quiz-antworten';

export type QuizAntwortenState = 'loading' | 'unavailable' | 'missing-link' | 'empty' | 'open' | 'sent';
export type QuizAntwortenFactKey = 'beginn' | 'ort';

export interface QuizAntwortenFact {
  key: QuizAntwortenFactKey;
  /** the field's label in the structure */
  label: string;
  /** the value as text (dates and choices formatted); never empty — an empty field is no fact */
  text: string;
}

export interface QuizAntwortenPage {
  state: QuizAntwortenState;
  /** the link record's name (its „titel“), else the page's own title */
  heading: string;
  /** the page's sentence under the heading (the owner's words, Seitenverwaltung) */
  lead: string;
  /** what the page says about its link record, in the plan's order; only filled fields */
  facts: QuizAntwortenFact[];
  fact(key: QuizAntwortenFactKey): string;
  /** the link record, once read */
  record: JourneyRecord | null;
  /** the entry: the shown record, the visitor's input and send, what was sent, the entries so far */
  entry: PublicEntryView;
  retry(): void;
  base: PublicPageBase;
}

const FACTS: Array<{ key: QuizAntwortenFactKey; label: string }> = [  { key: 'beginn', label: "Beginn" },  { key: 'ort', label: "Ort" },];
const HEAD: EntityKey | null = 'quizabende' as EntityKey;
/** the design's steps: the visitor fields each step asks — [] = one card (checked against the page before the code) */
const STEPS: string[][] = [];
/** the design's last step „Alles richtig?“ before the send */
const REVIEW = false;

export function useQuizAntwortenPage(): QuizAntwortenPage {
  // the frame (base, door, link record, facts), then the page's one section with its send
  const frame = usePageFrame(QuizAntwortenSlug, HEAD);
  const { base, record } = frame;
  const entry = usePublicEntry({ port: base.port, spec: ENTRIES[QuizAntwortenSlug], linkedId: base.linkedId, draftKey: QuizAntwortenSlug, steps: STEPS, review: REVIEW });
  const { facts, fact } = usePageFacts(record, FACTS);
  const state: QuizAntwortenState = frameState(base, frame.head)
    ?? (entry.status === 'loading' ? 'loading'
      : entry.status === 'error' ? 'unavailable'
        : entry.status === 'done' ? 'sent'
          : entry.status === 'empty' ? 'empty' : 'open');
  return {
    state,
    heading: frameHeading(base, record, 'titel'),
    lead: base.description,
    facts,
    fact,
    record,
    entry,
    retry: () => { frame.reloadHead(); entry.reload(); },
    base,
  };
}
