import type { EnrichedLaermUndGeruchsmeldung } from '@/types/enriched';
import type { LaermUndGeruchsmeldung, UmweltNewsletter } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import { displayPart } from '@/lib/journey/rules';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: unknown, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => displayPart(r.fields[f])).filter(Boolean).join(' ').trim();
}

interface LaermUndGeruchsmeldungMaps {
  umweltNewsletterMap: Map<string, UmweltNewsletter>;
}

export function enrichLaermUndGeruchsmeldung(
  laermUndGeruchsmeldung: LaermUndGeruchsmeldung[],
  maps: LaermUndGeruchsmeldungMaps
): EnrichedLaermUndGeruchsmeldung[] {
  return laermUndGeruchsmeldung.map(r => ({
    ...r,
    newsletter_anmeldungName: resolveDisplay(r.fields.newsletter_anmeldung, maps.umweltNewsletterMap, 'vorname', 'nachname'),
  }));
}
