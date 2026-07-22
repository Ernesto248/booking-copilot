import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { DashboardApp } from "@/components/dashboard/dashboard-app";
import type { AppLocale } from "@/i18n/routing";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };

export default async function DashboardPage({ params }: { params: Promise<{ locale: AppLocale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <DashboardApp />;
}
