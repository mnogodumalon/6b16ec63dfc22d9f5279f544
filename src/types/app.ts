import { lookupLabel } from '@/i18n';

// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
/** A raw record URL (applookup reference). NEVER render this directly
 *  in JSX — it is a URL, not a display value. Show the enriched `*Name`
 *  field or resolve it via the entity map instead. Assignable to/from
 *  string everywhere; the `& {}` keeps the alias NAME visible in tsc
 *  error messages (a plain primitive alias gets normalized away). */
export type RecordUrl = string & {};
export type GeoLocation = { lat: number; long: number; info?: string };
/** A geo value as the REST API takes it on WRITE: `info` is required there
 *  (400 illegal_field_value "must contain the key 'info'" without it). A point
 *  nobody named — the device's position, a map click — is named by its
 *  coordinates. Every write path calls this (service, public client); anything
 *  that is not a point passes through untouched. */
export function geoForWire(v: unknown): unknown {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
  const g = v as { lat?: unknown; long?: unknown; info?: unknown };
  if (typeof g.lat !== 'number' || typeof g.long !== 'number') return v;
  if (typeof g.info === 'string' && g.info.trim()) return v;
  return { ...g, info: `${g.lat.toFixed(5)}, ${g.long.toFixed(5)}` };
}

export type AttachmentType = 'file' | 'note' | 'url' | 'json';
export interface Attachment {
  id: string;
  type: AttachmentType;
  label: string | null;
  value: string | null;
  active: boolean;
  createdat?: string | null;
  updatedat?: string | null;
}

export interface AttachmentInput {
  type: AttachmentType;
  label?: string;
  value: string;
  active?: boolean;
}

export interface Quizabende {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    titel?: string;
    beginn?: string; // Format: YYYY-MM-DD oder ISO String
    ort?: string;
    beschreibung?: string;
  };
}

export interface Tische {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    abend?: RecordUrl; // applookup -> URL zu 'Quizabende' Record
    tischnummer?: string;
    sitzplaetze?: number;
  };
}

export interface Fragen {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    abend?: RecordUrl; // applookup -> URL zu 'Quizabende' Record
    reihenfolge?: number;
    fragetext?: string;
    antwort_a?: string;
    antwort_b?: string;
    antwort_c?: string;
    antwort_d?: string;
    richtige_antwort?: LookupValue;
    punkte?: number;
    aktiv?: boolean;
  };
}

export interface Antworten {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    abend?: RecordUrl; // applookup -> URL zu 'Quizabende' Record
    frage?: RecordUrl; // applookup -> URL zu 'Fragen' Record
    tisch?: RecordUrl; // applookup -> URL zu 'Tische' Record
    gewaehlte_antwort?: LookupValue;
    teamname?: string;
    teamcode?: string;
    abgegeben_am?: string; // Format: YYYY-MM-DD oder ISO String
    gewertet?: boolean;
  };
}

export const APP_IDS = {
  QUIZABENDE: '6b16ec1d8c80f302b224ce2b',
  TISCHE: '6b16ec31394adccc7a9ba532',
  FRAGEN: '6b16ec3e26d9dd19af2c9896',
  ANTWORTEN: '6b16ec456fa5501e05410891',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  'fragen': {
    richtige_antwort: [{ key: "a", get label() { return lookupLabel('fragen', 'richtige_antwort', "a") ?? "A"; } }, { key: "b", get label() { return lookupLabel('fragen', 'richtige_antwort', "b") ?? "B"; } }, { key: "c", get label() { return lookupLabel('fragen', 'richtige_antwort', "c") ?? "C"; } }, { key: "d", get label() { return lookupLabel('fragen', 'richtige_antwort', "d") ?? "D"; } }],
  },
  'antworten': {
    gewaehlte_antwort: [{ key: "a", get label() { return lookupLabel('antworten', 'gewaehlte_antwort', "a") ?? "A"; } }, { key: "b", get label() { return lookupLabel('antworten', 'gewaehlte_antwort', "b") ?? "B"; } }, { key: "c", get label() { return lookupLabel('antworten', 'gewaehlte_antwort', "c") ?? "C"; } }, { key: "d", get label() { return lookupLabel('antworten', 'gewaehlte_antwort', "d") ?? "D"; } }],
  },
};

// Optimistic LookupValue writes: never re-type a label — resolve the schema
// option instead (its label is a locale-aware getter; falls back to the key).
// WRONG: status: { key: 'offen', label: 'Offen' }   (frozen in one language)
// RIGHT: status: lookupOption('<appKey>', 'status', 'offen')
export function lookupOption(app: string, field: string, key: string): LookupValue {
  return LOOKUP_OPTIONS[app]?.[field]?.find(o => o.key === key) ?? { key, label: key };
}

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'quizabende': {
    'titel': 'string/text',
    'beginn': 'date/datetimeminute',
    'ort': 'string/text',
    'beschreibung': 'string/textarea',
  },
  'tische': {
    'abend': 'applookup/select',
    'tischnummer': 'string/text',
    'sitzplaetze': 'number',
  },
  'fragen': {
    'abend': 'applookup/select',
    'reihenfolge': 'number',
    'fragetext': 'string/textarea',
    'antwort_a': 'string/text',
    'antwort_b': 'string/text',
    'antwort_c': 'string/text',
    'antwort_d': 'string/text',
    'richtige_antwort': 'lookup/radio',
    'punkte': 'number',
    'aktiv': 'bool',
  },
  'antworten': {
    'abend': 'applookup/select',
    'frage': 'applookup/select',
    'tisch': 'applookup/select',
    'gewaehlte_antwort': 'lookup/radio',
    'teamname': 'string/text',
    'teamcode': 'string/text',
    'abgegeben_am': 'date/datetimeminute',
    'gewertet': 'bool',
  },
};

export const HUB_TOPOLOGY: Record<string, { field: string; entity: string }[]> = {
  'quizabende': [
    { field: 'abend', entity: 'tische' },
    { field: 'abend', entity: 'fragen' },
    { field: 'abend', entity: 'antworten' },
  ],
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | LookupValue | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | LookupValue[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateQuizabende = StripLookup<Quizabende['fields']>;
export type CreateTische = StripLookup<Tische['fields']>;
export type CreateFragen = StripLookup<Fragen['fields']>;
export type CreateAntworten = StripLookup<Antworten['fields']>;