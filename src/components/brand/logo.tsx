import { Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export function Logo({ inverse = false, compact = false }: { inverse?: boolean; compact?: boolean }) {
  const t = useTranslations("Common");
  return (
    <Link
      href="/"
      className={cn(
        "focus-ring inline-flex items-center gap-2.5 rounded-full font-extrabold tracking-[-0.03em]",
        inverse ? "text-white" : "text-[var(--ink)]",
      )}
    >
      <span className="grid size-8 place-items-center rounded-full bg-[var(--acid)] text-[var(--ink)]">
        <Sparkles size={15} strokeWidth={2.6} aria-hidden="true" />
      </span>
      {!compact && <span>{t("brand")}</span>}
    </Link>
  );
}
