import { useMemo, useState } from 'react';
import { format, parseISO, subDays } from 'date-fns';
import { IconAlertTriangle, IconMapPin, IconPlus, IconPresentation, IconCalendarEvent } from '@tabler/icons-react';
import type { DashboardData } from '@/hooks/useDashboardData';
import { useEntityCrud } from '@/components/EntityCrud';
import type { EnrichedLaermUndGeruchsmeldung } from '@/types/enriched';
import { lookupKey } from '@/lib/formatters';
import { tx, appLabel, dateFnsLocale } from '@/i18n';
import { useClock, gruss } from '@/lib/polish';
import { countOf, viewHref } from '@/config/plan';
import { Button } from '@/components/ui/button';
import { DashboardGrid } from '@/components/DashboardGrid';
import { StatStrip, StatStripItem } from '@/components/StatCard';
import { WorkList } from '@/components/WorkList';
import { HeroBanner } from '@/components/HeroBanner';
import { MapWidget, type MapMarker, type MapTone } from '@/components/widgets/MapWidget';
import { ChartWidget, type ChartRow } from '@/components/widgets/ChartWidget';
import { MeldungAbgebenQr } from '@/components/widgets/JoinQr';

type Filter = 'all' | 'strong' | 'today';

function staerkeNum(r: EnrichedLaermUndGeruchsmeldung): number {
  const k = lookupKey(r.fields.staerke) ?? '';
  return Number(k.replace('staerke_', '')) || 0;
}

function zeitText(r: EnrichedLaermUndGeruchsmeldung): string {
  const z = r.fields.zeitpunkt;
  if (!z) return '—';
  try {
    const sek = String(Math.max(0, Math.min(59, Math.floor(r.fields.sekunden ?? 0)))).padStart(2, '0');
    return `${format(parseISO(z), 'dd.MM.yyyy HH:mm', { locale: dateFnsLocale() })}:${sek}`;
  } catch {
    return z;
  }
}

function toneFor(n: number): MapTone {
  if (n >= 5) return 'destructive';
  if (n === 4) return 'warning';
  if (n === 3) return 'primary';
  return 'default';
}

function shortPlace(r: EnrichedLaermUndGeruchsmeldung): string {
  const info = r.fields.ort?.info ?? '';
  return info.split(',').slice(0, 2).join(',').trim();
}

export default function DashboardOverview({ data }: { data: DashboardData }) {
  const crud = useEntityCrud(data);
  const alle = crud.enriched.laermUndGeruchsmeldung;
  const clock = useClock();
  const [filter, setFilter] = useState<Filter>('all');

  const todayKey = format(clock, 'yyyy-MM-dd');
  const sinceKey = format(subDays(clock, 30), "yyyy-MM-dd'T'HH:mm");

  const recent = useMemo(
    () => alle
      .filter(r => (r.fields.zeitpunkt ?? '') >= sinceKey)
      .sort((a, b) => (b.fields.zeitpunkt ?? '').localeCompare(a.fields.zeitpunkt ?? '')),
    [alle, sinceKey],
  );
  const strong = useMemo(() => recent.filter(r => staerkeNum(r) >= 4), [recent]);
  const today = useMemo(() => recent.filter(r => (r.fields.zeitpunkt ?? '').slice(0, 10) === todayKey), [recent, todayKey]);

  const shown = filter === 'strong' ? strong : filter === 'today' ? today : recent;

  const markers = useMemo<MapMarker[]>(
    () => shown.flatMap(r => {
      const geo = r.fields.ort;
      if (!geo) return [];
      const isLaerm = lookupKey(r.fields.art) === 'laerm';
      return [{
        id: `meldung:${r.record_id}`,
        lat: geo.lat,
        long: geo.long,
        title: `${r.fields.art?.label ?? ''} · ${tx('Stärke')} ${r.fields.staerke?.label ?? '–'}`,
        subtitle: zeitText(r),
        tone: toneFor(staerkeNum(r)),
        icon: isLaerm ? 'flag' : 'gas',
      } as MapMarker];
    }),
    [shown],
  );

  const rows = useMemo<ChartRow<EnrichedLaermUndGeruchsmeldung>[]>(
    () => recent.map(r => ({ id: `meldung:${r.record_id}`, data: r })),
    [recent],
  );

  const openRecord = (id: string) => {
    const rec = alle.find(r => r.record_id === id);
    if (rec) crud.laermUndGeruchsmeldung.openDetail(rec);
  };

  const latest = recent[0];
  let context: string;
  if (latest) {
    const art = latest.fields.art?.label ?? tx('Meldung');
    const ort = shortPlace(latest);
    context = ort
      ? tx`Zuletzt: ${art} (Stärke ${latest.fields.staerke?.label ?? '–'}) bei ${ort}, ${zeitText(latest)}.`
      : tx`Zuletzt: ${art} (Stärke ${latest.fields.staerke?.label ?? '–'}), ${zeitText(latest)}.`;
  } else {
    context = tx`Keine Meldungen in den letzten 30 Tagen — die Bürgerinnen und Bürger melden über das öffentliche Formular.`;
  }

  const empty = alle.length === 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{gruss(clock)}</h1>
          <p className="mt-1 text-muted-foreground">{context}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <a href={viewHref('karte-grossbildschirm')} target="_blank" rel="noreferrer">
              <IconPresentation size={16} className="shrink-0" />
              <span>{tx('Karte auf Großbildschirm')}</span>
            </a>
          </Button>
          {crud.laermUndGeruchsmeldung.canWrite && (
            <Button onClick={() => crud.laermUndGeruchsmeldung.openCreate({})}>
              <IconPlus size={16} className="shrink-0" />
              <span>{tx('Meldung erfassen')}</span>
            </Button>
          )}
        </div>
      </div>

      <DashboardGrid
        variant="split"
        hero={empty && crud.laermUndGeruchsmeldung.canWrite ? (
          <HeroBanner
            tone="primary"
            icon={<IconMapPin size={18} />}
            action={{ label: tx('Erste Meldung erfassen'), onClick: () => crud.laermUndGeruchsmeldung.openCreate({}) }}
          >
            {tx('Noch keine Meldung eingegangen — sobald Bürgerinnen und Bürger melden, erscheinen sie hier auf der Karte.')}
          </HeroBanner>
        ) : undefined}
        kpis={empty ? undefined : (
          <StatStrip>
            <StatStripItem
              title={tx('Letzte 30 Tage')}
              value={recent.length}
              icon={<IconCalendarEvent size={18} className="text-muted-foreground" />}
              onClick={() => setFilter('all')}
              active={filter === 'all'}
            />
            <StatStripItem
              title={tx('Heute neu')}
              value={today.length}
              tone={today.length > 0 ? 'primary' : 'default'}
              onClick={() => setFilter(f => (f === 'today' ? 'all' : 'today'))}
              active={filter === 'today'}
            />
            <StatStripItem
              title={tx('Stark (4–5)')}
              value={strong.length}
              icon={<IconAlertTriangle size={18} className="text-muted-foreground" />}
              tone={strong.length > 0 ? 'warning' : 'default'}
              onClick={() => setFilter(f => (f === 'strong' ? 'all' : 'strong'))}
              active={filter === 'strong'}
            />
          </StatStrip>
        )}
        aside={
          <>
            <WorkList
              title={tx('Neue Meldungen')}
              items={recent.map(r => ({
                id: r.record_id,
                title: `${r.fields.art?.label ?? tx('Meldung')} · ${tx('Stärke')} ${r.fields.staerke?.label ?? '–'}`,
                secondLine: (
                  <span className="text-muted-foreground">
                    {zeitText(r)}{shortPlace(r) ? ` · ${shortPlace(r)}` : ''}
                  </span>
                ),
              }))}
              onItemClick={openRecord}
              max={6}
              empty={{ text: tx('Keine Meldungen in den letzten 30 Tagen.') }}
            />
            <ChartWidget<EnrichedLaermUndGeruchsmeldung>
              title={tx('Meldungen nach Stärke')}
              rows={rows}
              dimension={{ kind: 'category', accessor: r => r.data.fields.staerke, label: tx('Stärke') }}
              tone={seg => (seg.key === 'staerke_5' || seg.key === 'staerke_4' ? 'warning' : 'default')}
              interaction={{
                mode: 'drill',
                onSegmentClick: seg => { if (seg.rowIds[0]) openRecord(seg.rowIds[0].split(':')[1]); },
              }}
            />
            <ChartWidget<EnrichedLaermUndGeruchsmeldung>
              title={tx('Meldungen nach Art')}
              rows={rows}
              dimension={{ kind: 'category', accessor: r => r.data.fields.art, label: tx('Art'), mark: 'donut' }}
            />
            <div className="rounded-[27px] bg-card p-5 shadow-lg overflow-hidden">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{tx('Meldeformular teilen')}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{countOf('laerm_und_geruchsmeldung', recent.length, appLabel('laerm_und_geruchsmeldung'))}</p>
              <div className="mt-3">
                <MeldungAbgebenQr size={140} title={tx('QR-Code zum Meldeformular')} />
              </div>
            </div>
          </>
        }
        primary={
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
            onMarkerClick={m => openRecord(m.id.split(':')[1])}
          />
        }
      />
      {crud.surfaces}
    </div>
  );
}
