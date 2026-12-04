import type { UmweltNewsletter, LaermUndGeruchsmeldung } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf, displayPart } from '@/lib/journey/rules';

export interface UmweltNewsletterDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: UmweltNewsletter;
  /** 1:N „Lärm- und Geruchsmeldung" (newsletter_anmeldung): VOLLE Liste — der Block filtert auf diesen Record. */
  laermUndGeruchsmeldungList: LaermUndGeruchsmeldung[];
  /** Zeilen-Klick → overlay.push auf das LaermUndGeruchsmeldung-Detail (nie der Edit-Dialog). */
  onOpenLaermUndGeruchsmeldung: (record: LaermUndGeruchsmeldung) => void;
  /** Kontextuelles „+": öffnet den LaermUndGeruchsmeldung-Dialog mit diesem Record vorgesetzt. */
  onAddLaermUndGeruchsmeldung?: () => void;
}

export function UmweltNewsletterDetails({
  record,
  laermUndGeruchsmeldungList,
  onOpenLaermUndGeruchsmeldung,
  onAddLaermUndGeruchsmeldung,
}: UmweltNewsletterDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('umwelt_newsletter', 'vorname')} value={record.fields.vorname} format="text" />
        <RecordField label={fieldLabel('umwelt_newsletter', 'nachname')} value={record.fields.nachname} format="text" />
        <RecordField label={fieldLabel('umwelt_newsletter', 'email')} value={record.fields.email} format="email" />
        <RecordField label={fieldLabel('umwelt_newsletter', 'einwilligung')} value={record.fields.einwilligung} format="bool" />
      </RecordSection>

      <SatelliteSection
        title={appLabel('laerm_und_geruchsmeldung')}
        items={laermUndGeruchsmeldungList.filter(r => extractRecordId(r.fields.newsletter_anmeldung) === record.record_id)}
        map={r => ({ name: displayNameOf('laerm_und_geruchsmeldung', r.fields as Record<string, unknown>) || appLabel('laerm_und_geruchsmeldung'), meta: displayPart(r.fields.zeitpunkt) })}
        onOpen={onOpenLaermUndGeruchsmeldung}
        onAdd={onAddLaermUndGeruchsmeldung}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.UMWELT_NEWSLETTER} recordId={record.record_id} readOnly={!perms.canWrite('umwelt_newsletter')} />
    </>
  );
}
