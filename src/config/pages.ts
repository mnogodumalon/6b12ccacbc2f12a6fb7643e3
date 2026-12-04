/**
 * pages — the plan's DESIGNED public pages as data: ONE spec per page (`orchestrator/pagespec.py`), generated
 * from plan + structure. Its parts are in the plural (sources with their role, creates, selections,
 * counters, previews, extras); `src/config/entries.ts` and `src/config/lists.ts` are VIEWS of it.
 */
import type { PageSpec } from '@/lib/journey/pageSpec';

/** slug → the page's spec. Empty when the plan has no designed page shape. */
export const PAGES: Record<string, PageSpec> = {
  "meldung-abgeben": {
    "slug": "meldung-abgeben",
    "shape": "entry",
    "frame": {
      "link": null
    },
    "sources": [],
    "creates": [
      {
        "role": "parent",
        "entity": "umwelt_newsletter",
        "fields": [
          {
            "key": "vorname",
            "required": true
          },
          {
            "key": "nachname",
            "required": true
          },
          {
            "key": "email",
            "required": true
          },
          {
            "key": "einwilligung",
            "required": true
          }
        ],
        "systemFields": [],
        "deviceFields": [],
        "keyField": null,
        "ref": "newsletter_anmeldung"
      },
      {
        "role": "main",
        "entity": "laerm_und_geruchsmeldung",
        "fields": [
          {
            "key": "art",
            "required": true
          },
          {
            "key": "zeitpunkt",
            "required": true
          },
          {
            "key": "sekunden",
            "required": true
          },
          {
            "key": "staerke",
            "required": true
          },
          {
            "key": "laermquelle",
            "required": true,
            "when": {
              "field": "art",
              "values": [
                "laerm"
              ],
              "op": "in"
            }
          },
          {
            "key": "geruchsart",
            "required": true,
            "when": {
              "field": "art",
              "values": [
                "geruch"
              ],
              "op": "in"
            }
          },
          {
            "key": "beschreibung",
            "required": false
          },
          {
            "key": "ort",
            "required": true
          },
          {
            "key": "vorname",
            "required": false
          },
          {
            "key": "nachname",
            "required": false
          },
          {
            "key": "email",
            "required": false
          }
        ],
        "systemFields": [],
        "deviceFields": [],
        "keyField": null,
        "linkRef": null,
        "shownRef": null,
        "customBlocks": [
          {
            "id": "ortswahl_karte",
            "kind": "input",
            "binds": "laerm_und_geruchsmeldung.ort",
            "fields": [],
            "uses": [],
            "place": "after"
          }
        ]
      }
    ],
    "selections": [],
    "counters": [],
    "previews": [],
    "extras": [],
    "reads": {},
    "choices": []
  },
  "meldungen-karte": {
    "slug": "meldungen-karte",
    "shape": "list",
    "frame": {
      "link": null
    },
    "sources": [
      {
        "role": "directory",
        "entity": "laerm_und_geruchsmeldung",
        "columns": [
          "art",
          "zeitpunkt",
          "sekunden",
          "staerke",
          "ort"
        ],
        "title": "art",
        "filterable": [
          "art",
          "staerke"
        ],
        "searchable": [],
        "geo": "ort"
      }
    ],
    "creates": [],
    "selections": [],
    "counters": [],
    "previews": [],
    "extras": [],
    "reads": {}
  }
};
