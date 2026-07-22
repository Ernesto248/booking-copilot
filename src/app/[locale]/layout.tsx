import type { Metadata } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { Instrument_Serif, Manrope } from "next/font/google";
import { notFound } from "next/navigation";
import { AppProviders } from "@/components/providers/app-providers";
import { routing } from "@/i18n/routing";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-display",
  weight: "400",
  display: "swap",
});

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const isSpanish = locale === "es-US";
  const title = isSpanish
    ? "Booking Copilot — De consultas a citas reservadas"
    : "Booking Copilot — Turn tattoo inquiries into booked sessions";
  const description = isSpanish
    ? "Reservas, clientes, depósitos y un copiloto de IA para tatuadores independientes."
    : "Bookings, clients, deposits and an AI copilot for independent tattoo artists.";

  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
    title: { default: title, template: "%s · Booking Copilot" },
    description,
    applicationName: "Booking Copilot",
    icons: { icon: "/icon.svg" },
    alternates: {
      canonical: isSpanish ? "/es" : "/",
      languages: { "en-US": "/", "es-US": "/es" },
    },
    openGraph: {
      title,
      description,
      type: "website",
      locale: isSpanish ? "es_US" : "en_US",
      siteName: "Booking Copilot",
    },
    robots: { index: true, follow: true },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale} data-scroll-behavior="smooth" className={`${manrope.variable} ${instrumentSerif.variable}`}>
      <body>
        <NextIntlClientProvider messages={messages}>
          <AppProviders>{children}</AppProviders>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
