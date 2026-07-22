import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { BookingForm } from "@/components/booking/booking-form";
import type { AppLocale } from "@/i18n/routing";

export const metadata: Metadata = { title: "Book with Alex Rivera" };

export default async function ArtistBookingPage({ params }: { params: Promise<{ locale: AppLocale; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  return <BookingForm artistSlug={slug} />;
}
