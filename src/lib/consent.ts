import type { AppLocale } from "@/i18n/routing";

export type ConsentVersion = { locale: AppLocale; body: string; approvedAt: string | null; active: boolean };

export function getApprovedConsent(versions: ConsentVersion[], locale: AppLocale) {
  const match = versions.find((version) => version.locale === locale && version.active && version.approvedAt);
  if (!match) throw new Error(`CONSENT_TRANSLATION_REQUIRED:${locale}`);
  return match;
}
