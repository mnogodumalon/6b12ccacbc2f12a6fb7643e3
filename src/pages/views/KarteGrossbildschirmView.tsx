/**
 * src/pages/views/KarteGrossbildschirmView.tsx — Karte Großbildschirm (Umweltamt).
 * Zeigt alle Meldungen der letzten 30 Tage als Markierungen; nie Name oder E-Mail.
 * Lädt jede Minute neu (useLiveRecords). Route und Chrome-Freiheit stehen in App.tsx.
 */
import { useMemo } from 'react';
import { format, parseISO } from 'date-fns';
import { useLiveRecords } from '@/hooks/useLiveRecords';
import { tx, dateFnsLocale } from '@/i18n';
import { lookupKey } from '@/lib/formatters';
import { countOf } from '@/config/plan';
import { MapWidget, type MapMarker, type MapTone } from '@/components/widgets/MapWidget';
import { MeldungAbgebenQr } from '@/components/widgets/JoinQr';

function toneFor(n: number): MapTone {
  if (n >= 5) return 'destructive';
  if (n === 4) return 'warning';
  if (n === 3) return 'primary';
  return 'default';
}

export default function KarteGrossbildschirmView() {
  const live = useLiveRecords('laerm_und_geruchsmeldung', { intervalMs: 60000, query: { filter: "r.v_zeitpunkt >= now() - days(30)" } });

  const markers = useMemo<MapMarker[]>(
    () => live.records.flatMap(r => {
      const geo = r.fields.ort;
      if (!geo) return [];
      const n = Number((lookupKey(r.fields.staerke) ?? '').replace('staerke_', '')) || 0;
      let zeit = '—';
      if (r.fields.zeitpunkt) {
        try {
          const sek = String(Math.max(0, Math.min(59, Math.floor(r.fields.sekunden ?? 0)))).padStart(2, '0');
          zeit = `${format(parseISO(r.fields.zeitpunkt), 'dd.MM.yyyy HH:mm', { locale: dateFnsLocale() })}:${sek}`;
        } catch { zeit = r.fields.zeitpunkt; }
      }
      return [{
        id: `meldung:${r.record_id}`,
        lat: geo.lat,
        long: geo.long,
        title: `${r.fields.art?.label ?? ''} · ${tx('Stärke')} ${r.fields.staerke?.label ?? '–'}`,
        subtitle: zeit,
        tone: toneFor(n),
        icon: lookupKey(r.fields.art) === 'laerm' ? 'flag' : 'gas',
      } as MapMarker];
    }),
    [live.records],
  );

  const big = { fontSize: 'clamp(1.25rem, 2.2vh, 2.25rem)' } as const;
  const noData = !live.loading && live.records.length === 0;

  return (
    <main className="flex min-h-dvh flex-col gap-4 bg-background p-6 text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-semibold" style={{ fontSize: 'clamp(2rem, 4.5vh, 4.5rem)' }}>{tx('Lärm- und Geruchsmeldungen — letzte 30 Tage')}</h1>
        <div className="flex flex-wrap items-center gap-6" style={big}>
          {!live.stale && !live.error && (
            <span className="inline-flex items-center gap-2 font-medium">
              <span className="inline-block h-3 w-3 rounded-full bg-emerald-500" aria-hidden="true" />
              {tx('Live')}
            </span>
          )}
          <span className="font-medium">{countOf('laerm_und_geruchsmeldung', live.records.length, tx('Meldungen'))}</span>
        </div>
      </header>

      {live.error && live.records.length === 0 && (
        <p role="alert" data-live-error className="text-destructive" style={{ fontSize: 'clamp(1.5rem, 2.8vh, 3rem)' }}>
          {live.unauthorized ? tx('Bitte melde dich an, um diese Ansicht zu sehen.') : tx('Die Daten konnten nicht geladen werden.')}
        </p>
      )}

      <div className="relative flex-1 min-h-[60vh]">
        <MapWidget
          markers={markers}
          legend={[
            { label: tx('Lärm'), icon: 'flag' },
            { label: tx('Geruch'), icon: 'gas' },
            { label: tx('Stärke 1–2'), tone: 'default' },
            { label: tx('Stärke 3'), tone: 'primary' },
            { label: tx('Stärke 4'), tone: 'warning' },
            { label: tx('Stärke 5'), tone: 'destructive' },
          ]}
        />
        {noData && !live.error && (
          <p className="absolute left-1/2 top-6 z-[500] -translate-x-1/2 rounded-2xl bg-card px-6 py-3 font-medium shadow-lg" style={big}>
            {tx('Keine Meldungen in den letzten 30 Tagen')}
          </p>
        )}
      </div>

      <footer className="flex flex-wrap items-center gap-6" style={big}>
        <MeldungAbgebenQr size="14vh" title={tx('QR-Code zum Meldeformular')} />
      </footer>
    </main>
  );
}
