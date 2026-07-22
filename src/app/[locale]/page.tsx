import { setRequestLocale } from "next-intl/server";
import { LandingExperience } from "@/components/landing/landing-experience";
import type { AppLocale } from "@/i18n/routing";

export default async function HomePage({ params }: { params: Promise<{ locale: AppLocale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <LandingExperience />;
}
