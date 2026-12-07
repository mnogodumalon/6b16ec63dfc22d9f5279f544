/**
 * pages — the plan's DESIGNED public pages as data: ONE spec per page (`orchestrator/pagespec.py`), generated
 * from plan + structure. Its parts are in the plural (sources with their role, creates, selections,
 * counters, previews, extras); `src/config/entries.ts` and `src/config/lists.ts` are VIEWS of it.
 */
import type { PageSpec } from '@/lib/journey/pageSpec';

/** slug → the page's spec. Empty when the plan has no designed page shape. */
export const PAGES: Record<string, PageSpec> = {
  "quiz-antworten": {
    "slug": "quiz-antworten",
    "shape": "entry",
    "frame": {
      "link": {
        "name": "abend",
        "entity": "quizabende",
        "labelField": "titel"
      }
    },
    "sources": [
      {
        "role": "subject",
        "entity": "fragen",
        "parentRef": "abend",
        "mode": "all",
        "conditions": [
          {
            "field": "aktiv",
            "value": true
          }
        ],
        "maxRecords": 1,
        "title": "fragetext",
        "body": [
          "antwort_a",
          "antwort_b",
          "antwort_c",
          "antwort_d"
        ],
        "scopedByDoor": true,
        "onePage": true
      }
    ],
    "creates": [
      {
        "role": "main",
        "entity": "antworten",
        "fields": [
          {
            "key": "tisch",
            "required": true,
            "pick": {
              "entity": "tische",
              "title": "tischnummer"
            }
          },
          {
            "key": "gewaehlte_antwort",
            "required": true
          },
          {
            "key": "teamname",
            "required": true
          }
        ],
        "systemFields": [],
        "deviceFields": [
          "teamcode"
        ],
        "keyField": null,
        "linkRef": {
          "field": "abend",
          "preset": true
        },
        "shownRef": "frage"
      }
    ],
    "selections": [
      {
        "kind": "one",
        "field": "frage",
        "source": "fragen"
      }
    ],
    "counters": [],
    "previews": [],
    "extras": [],
    "reads": {
      "tische": [
        "tischnummer"
      ],
      "fragen": [
        "abend",
        "aktiv"
      ]
    },
    "choices": []
  },
  "quiz-rangliste": {
    "slug": "quiz-rangliste",
    "shape": "list",
    "frame": {
      "link": {
        "name": "abend",
        "entity": "quizabende",
        "labelField": "titel"
      }
    },
    "sources": [
      {
        "role": "directory",
        "entity": "quizabende",
        "columns": [
          "titel",
          "beginn",
          "ort"
        ],
        "title": "titel",
        "filterable": [],
        "searchable": [],
        "geo": null,
        "linked": true
      },
      {
        "role": "display",
        "entity": "antworten",
        "columns": [
          "teamname",
          "teamcode"
        ],
        "title": "teamname",
        "sort": null,
        "per": "abend"
      }
    ],
    "creates": [],
    "selections": [],
    "counters": [],
    "previews": [],
    "extras": [],
    "reads": {
      "antworten": [
        "abend"
      ]
    }
  }
};
