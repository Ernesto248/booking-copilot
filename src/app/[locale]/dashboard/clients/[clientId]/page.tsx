import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { DashboardApp } from "@/components/dashboard/dashboard-app";
import type { AppLocale } from "@/i18n/routing";

export const metadata: Metadata = { title: "Client history · Dashboard demo", robots: { index: false, follow: false } };

export default async function ClientHistoryPage({ params }: { params: Promise<{ locale: AppLocale; clientId: string }> }) {
  const { locale, clientId } = await params;
  setRequestLocale(locale);
  return <DashboardApp section="clients" clientId={clientId} />;
}
