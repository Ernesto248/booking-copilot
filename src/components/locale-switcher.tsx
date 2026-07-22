"use client";

import { Languages } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";
import { routing, type AppLocale } from "@/i18n/routing";
import { usePathname, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export function LocaleSwitcher({ inverse = false }: { inverse?: boolean }) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("Common");
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function changeLocale(nextLocale: AppLocale) {
    startTransition(() => router.replace(pathname, { locale: nextLocale }));
  }

  return (
    <label
      className={cn(
        "focus-within:ring-2 focus-within:ring-[var(--violet)] flex h-9 items-center gap-2 rounded-full border px-3 text-xs font-bold",
        inverse ? "border-white/20 bg-white/10 text-white" : "border-[var(--line)] bg-white/40",
        pending && "opacity-60",
      )}
    >
      <Languages size={14} aria-hidden="true" />
      <span className="sr-only">{t("language")}</span>
      <select
        value={locale}
        disabled={pending}
        onChange={(event) => changeLocale(event.target.value as AppLocale)}
        className="cursor-pointer appearance-none bg-transparent pr-1 outline-none"
        aria-label={t("language")}
      >
        {routing.locales.map((item) => (
          <option key={item} value={item} className="text-black">
            {item === "en-US" ? "EN" : "ES"}
          </option>
        ))}
      </select>
    </label>
  );
}
