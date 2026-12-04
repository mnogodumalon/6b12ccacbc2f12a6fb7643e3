// Auto-generated. Per-entity form-enhancements config for "Lärm- und Geruchsmeldung".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: ["art", {"row": ["zeitpunkt", "sekunden"], "cols": "2fr 1fr"}, "staerke", "laermquelle", "geruchsart", {"row": ["vorname", "nachname"]}, "email", "newsletter_anmeldung", "beschreibung"],
  defaults: {
    'zeitpunkt': { kind: 'today', withTime: true },
  },
  computed: {},
  numberFields: {
    'sekunden': { max: 59 },
  },
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
