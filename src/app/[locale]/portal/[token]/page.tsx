import { setRequestLocale } from "next-intl/server";
import { ClientQuotePortal } from "@/components/portal/client-quote-portal";
import type { AppLocale } from "@/i18n/routing";

export default async function ClientPortal({ params }: { params: Promise<{ locale: AppLocale; token: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <ClientQuotePortal locale={locale} />;
}
