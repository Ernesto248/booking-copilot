import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en-US", "es-US"],
  defaultLocale: "en-US",
  localePrefix: {
    mode: "as-needed",
    prefixes: { "es-US": "/es" },
  },
  localeCookie: {
    name: "BOOKING_COPILOT_LOCALE",
    maxAge: 60 * 60 * 24 * 365,
  },
});

export type AppLocale = (typeof routing.locales)[number];
