import type { LaermUndGeruchsmeldung, UmweltNewsletter } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { MapRouteLinks } from '@/components/widgets/MapWidget';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf } from '@/lib/journey/rules';

export interface LaermUndGeruchsmeldungDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: LaermUndGeruchsmeldung;
  /** N:1-Ziel „UmweltNewsletter": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  umweltNewsletterList: UmweltNewsletter[];
  /** Klick auf die UmweltNewsletter-Relation → overlay.push auf dessen Detail. */
  onOpenUmweltNewsletter?: (record: UmweltNewsletter) => void;
}

export function LaermUndGeruchsmeldungDetails({
  record,
  umweltNewsletterList,
  onOpenUmweltNewsletter,
}: LaermUndGeruchsmeldungDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const newsletter_anmeldungTarget = umweltNewsletterList.find(r => r.record_id === extractRecordId(record.fields.newsletter_anmeldung));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('laerm_und_geruchsmeldung', 'art')} value={record.fields.art} format="pill" />
        <RecordField label={fieldLabel('laerm_und_geruchsmeldung', 'zeitpunkt')} value={record.fields.zeitpunkt} format="datetime" />
        <RecordField label={fieldLabel('laerm_und_geruchsmeldung', 'sekunden')} value={record.fields.sekunden} format="text" />
        <RecordField label={fieldLabel('laerm_und_geruchsmeldung', 'staerke')} value={record.fields.staerke} format="pill" />
        <RecordField label={fieldLabel('laerm_und_geruchsmeldung', 'laermquelle')} value={record.fields.laermquelle} format="text" />
        <RecordField label={fieldLabel('laerm_und_geruchsmeldung', 'geruchsart')} value={record.fields.geruchsart} format="text" />
        <RecordField label={fieldLabel('laerm_und_geruchsmeldung', 'beschreibung')} value={record.fields.beschreibung} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('laerm_und_geruchsmeldung', 'ort')}>
          {record.fields.ort ? (
            <div className="space-y-1">
              <div>{record.fields.ort.info ?? `${record.fields.ort.lat}, ${record.fields.ort.long}`}</div>
              {/* Directions links — the map popup is hover-fleeting; the overlay
                  is the only mobile-reachable place for navigation. */}
              <MapRouteLinks lat={record.fields.ort.lat} long={record.fields.ort.long} />
            </div>
          ) : '—'}
        </RecordField>
        <RecordField label={fieldLabel('laerm_und_geruchsmeldung', 'vorname')} value={record.fields.vorname} format="text" />
        <RecordField label={fieldLabel('laerm_und_geruchsmeldung', 'nachname')} value={record.fields.nachname} format="text" />
        <RecordField label={fieldLabel('laerm_und_geruchsmeldung', 'email')} value={record.fields.email} format="email" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={1}>
        <RecordRelation
          label={fieldLabel('laerm_und_geruchsmeldung', 'newsletter_anmeldung')}
          name={newsletter_anmeldungTarget ? (displayNameOf('umwelt_newsletter', newsletter_anmeldungTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[newsletter_anmeldungTarget?.fields.email].filter(Boolean).join(' · ') || undefined}
          onClick={newsletter_anmeldungTarget && onOpenUmweltNewsletter ? () => onOpenUmweltNewsletter!(newsletter_anmeldungTarget!) : undefined}
        />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.LAERM_UND_GERUCHSMELDUNG} recordId={record.record_id} readOnly={!perms.canWrite('laerm_und_geruchsmeldung')} />
    </>
  );
}
