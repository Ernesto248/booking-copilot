import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { DashboardApp } from "@/components/dashboard/dashboard-app";
import type { AppLocale } from "@/i18n/routing";
import { isDashboardSection } from "@/lib/dashboard-sections";

export const metadata: Metadata = { title: "Dashboard demo", robots: { index: false, follow: false } };

export default async function DashboardSectionPage({ params }: { params: Promise<{ locale: AppLocale; section: string }> }) {
  const { locale, section } = await params;
  setRequestLocale(locale);
  if (!isDashboardSection(section) || section === "overview") notFound();
  return <DashboardApp section={section} />;
}
