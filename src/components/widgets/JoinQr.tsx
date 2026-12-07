/**
 * widgets/JoinQr.tsx — the plan's public pages as BOUND QR codes and links.
 *
 * @since 2026-11-26 (a QR view asked for its page by an entity the page has no link to and
 *        read „noch nicht veröffentlicht“ over a published page)
 *
 * GENERATED FROM THE PLAN — one component and one hook per public page, already tied to
 * its page. Place it; never name an entity or a slug, never call PublicPageQr or
 * usePublicPageLink yourself for a page listed here:
 *   <QuizAntwortenQr recordId={<id of the quizabende record>} size="34vh" />   → #/public/quiz-antworten?…=<that record>
 *   <QuizRanglisteQr recordId={<id of the quizabende record>} size="34vh" />   → #/public/quiz-rangliste?…=<that record>
 * Every component takes the QR's own props (size, showLink, linkClassName …).
 */
import { PublicPageQr, usePublicPageLink, type PublicPageQrProps } from '@/components/widgets/PublicPageQr';

type QrProps = Omit<PublicPageQrProps, 'entity' | 'recordId' | 'page'>;
type ForRecord = QrProps & { recordId: string | null | undefined };

/** „quiz-antworten“ for ONE quizabende record — Gäste öffnen den Link ihres Abends und sehen oben den Abend und groß die gerade aktive Frage mit den Antworten A bis D. Sie wählen ihren Tisch aus den Tischen d */
export function QuizAntwortenQr({ recordId, ...qr }: ForRecord) {
  return <PublicPageQr entity="quizabende" recordId={recordId} page="quiz-antworten" {...qr} />;
}
export function useQuizAntwortenLink(recordId: string | null | undefined) {
  return usePublicPageLink('quizabende', recordId, 'quiz-antworten');
}

/** „quiz-rangliste“ for ONE quizabende record — Zeigt die Punktetabelle aller Teams dieses Abends anhand der gewerteten Antworten. Erreichbar über den Knopf „Zur Rangliste“ nach dem Absenden. */
export function QuizRanglisteQr({ recordId, ...qr }: ForRecord) {
  return <PublicPageQr entity="quizabende" recordId={recordId} page="quiz-rangliste" {...qr} />;
}
export function useQuizRanglisteLink(recordId: string | null | undefined) {
  return usePublicPageLink('quizabende', recordId, 'quiz-rangliste');
}
