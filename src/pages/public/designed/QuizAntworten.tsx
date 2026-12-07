// Generated from the plan — the page „quiz-antworten“: its workings are the hook, its look the block list.
import { DesignedPage, type BlockDrawers } from '@/components/public/DesignedPage';
import { DesignedEntry } from '@/components/public/DesignedEntry';
import { PAGE_BLOCKS } from '@/config/designs';
import { useQuizAntwortenPage } from '@/lib/journey/pages/QuizAntworten';

// the drawers of the block types this page has — nothing else is loaded with it
const DRAW = { entry: DesignedEntry } as unknown as BlockDrawers;

export default function QuizAntworten() {
  return <DesignedPage slug="quiz-antworten" blocks={PAGE_BLOCKS['quiz-antworten']} page={useQuizAntwortenPage()} draw={DRAW} />;
}
