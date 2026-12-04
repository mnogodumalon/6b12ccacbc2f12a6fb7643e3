import type { LaermUndGeruchsmeldung } from './app';

export type EnrichedLaermUndGeruchsmeldung = LaermUndGeruchsmeldung & {
  newsletter_anmeldungName: string;
};
