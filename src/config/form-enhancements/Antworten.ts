// Auto-generated. Per-entity form-enhancements config for "Antworten".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: [{"row": ["teamname", "teamcode"], "cols": "2fr 1fr"}, "abend", "frage", "tisch", "gewaehlte_antwort", "abgegeben_am", "gewertet"],
  defaults: {},
  computed: {},
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
