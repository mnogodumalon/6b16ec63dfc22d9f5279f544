import type { Antworten, Fragen, Tische } from './app';

export type EnrichedTische = Tische & {
  abendName: string;
};

export type EnrichedFragen = Fragen & {
  abendName: string;
};

export type EnrichedAntworten = Antworten & {
  abendName: string;
  frageName: string;
  tischName: string;
};
