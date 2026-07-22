"use client";

import { CalendarClock, Check, CircleDollarSign, Clock3, Mail, ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { Logo } from "@/components/brand/logo";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { Button } from "@/components/ui/button";
import type { AppLocale } from "@/i18n/routing";
import { demoRequests } from "@/lib/demo-data";
import type { TattooRequest } from "@/lib/domain";
import { cn } from "@/lib/utils";

function formatSlot(value: string, locale: AppLocale) {
  return new Intl.DateTimeFormat(locale, { weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(value));
}

export function ClientQuotePortal({ locale }: { locale: AppLocale }) {
  const t = useTranslations("Portal");
  const [request, setRequest] = useState<TattooRequest>(() => demoRequests.find((item) => item.id === "req_5")!);
  const [selectedSlot, setSelectedSlot] = useState<string>("");

  function acceptQuote() {
    if (!request.quote || !selectedSlot) return;
    const now = new Date().toISOString();
    const updated: TattooRequest = {
      ...request,
      status: "awaiting_deposit",
      quote: { ...request.quote, selectedSlot, status: "accepted" },
      activity: [...request.activity, { id: window.crypto.randomUUID(), kind: "client", message: t("acceptedActivity", { date: formatSlot(selectedSlot, locale) }), createdAt: now }],
    };
    setRequest(updated);
    toast.success(t("acceptedToast"));
  }

  const quote = request.quote;
  const accepted = request.status === "awaiting_deposit" || request.status === "booked";
  const steps = [["received", true], ["reviewed", true], ["quoted", true], [accepted ? "waiting" : "chooseTime", accepted]] as const;

  return <main className="noise min-h-screen bg-[var(--paper)]"><header className="page-shell flex h-20 items-center justify-between"><Logo/><LocaleSwitcher/></header><div className="page-shell grid gap-8 pb-20 pt-8 lg:grid-cols-[1fr_360px]"><section><span className="eyebrow text-[var(--violet)]">{t("eyebrow")}</span><div className="mt-5 flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-5xl font-extrabold tracking-[-.05em] md:text-7xl">{t("title")}</h1><p className="mt-2 text-sm font-bold text-[var(--muted)]">{t("reference")}</p></div><span className={cn("rounded-full px-4 py-2 text-xs font-black", accepted ? "bg-[#ffd972]" : "bg-[#a9c9ff]")}>{t(accepted ? "status" : "quoteReady")}</span></div><article className="mt-10 rounded-[2rem] bg-white p-6 shadow-[0_25px_70px_rgba(12,13,13,.07)] md:p-9"><h2 className="font-display text-4xl italic">{accepted ? t("acceptedWelcome", { name: request.clientName.split(" ")[0] }) : t("quoteWelcome", { name: request.clientName.split(" ")[0] })}</h2><p className="mt-4 max-w-2xl leading-7 text-[var(--muted)]">{accepted ? t("body") : t("quoteBody")}</p>{quote && <><div className="mt-8 grid gap-3 sm:grid-cols-2"><div className="rounded-2xl bg-[var(--ink)] p-5 text-white"><p className="text-[10px] font-black uppercase tracking-wide text-white/45">{t("estimate")}</p><p className="mt-3 text-4xl font-extrabold">${quote.estimateAmount.toLocaleString("en-US")}</p></div><div className="rounded-2xl bg-[var(--acid)] p-5"><p className="text-[10px] font-black uppercase tracking-wide">{t("deposit")}</p><p className="mt-3 text-4xl font-extrabold">${quote.depositAmount}</p></div></div>{!accepted ? <section className="mt-5 rounded-2xl border border-[var(--line)] p-5"><h3 className="flex items-center gap-2 text-sm font-extrabold"><CalendarClock size={17} className="text-[var(--violet)]" />{t("chooseAvailableTime")}</h3><div className="mt-4 grid gap-2">{quote.proposedSlots.map((slot) => <label key={slot} className={cn("flex cursor-pointer gap-3 rounded-xl border p-4 text-sm font-bold", selectedSlot === slot ? "border-[var(--violet)] bg-[var(--violet)]/5" : "border-[var(--line)]")}><input type="radio" name="slot" checked={selectedSlot === slot} onChange={() => setSelectedSlot(slot)} />{formatSlot(slot, locale)}</label>)}</div><Button disabled={!selectedSlot} onClick={acceptQuote} className="mt-5 w-full"><Check size={16}/>{t("acceptQuote")}</Button><p className="mt-3 text-center text-[10px] leading-4 text-[var(--muted)]">{t("acceptHint")}</p></section> : <div className="mt-5 rounded-2xl border border-[var(--line)] bg-[#fff7d8] p-5"><p className="flex items-center gap-2 text-xs font-extrabold"><CircleDollarSign size={17} className="text-[#79601e]"/>{t("instructions")}</p><p className="mt-3 text-sm leading-6 text-[var(--muted)]">{t("instructionsBody", { amount: quote.depositAmount, reference: "BC-2048" })}</p><p className="mt-4 flex items-center gap-2 text-[11px] font-bold text-[var(--muted)]"><ShieldCheck size={14}/>{t("paymentBoundary")}</p></div>}</>}</article></section><aside className="space-y-4"><section className="rounded-3xl bg-[var(--violet)] p-6 text-white"><h2 className="font-extrabold">{t("timeline")}</h2><div className="mt-6">{steps.map(([label, done], index) => <div key={label} className="flex gap-3"><div className="flex flex-col items-center"><span className={cn("grid size-7 place-items-center rounded-full", done ? "bg-[var(--acid)] text-black" : "border border-white/30")}>{done ? <Check size={13}/> : <Clock3 size={12}/>}</span>{index < steps.length - 1 && <span className="h-9 w-px bg-white/20"/>}</div><p className={cn("pt-1 text-xs font-bold", done ? "text-white" : "text-white/50")}>{t(label)}</p></div>)}</div></section><section className="rounded-3xl border border-[var(--line)] bg-white/70 p-6"><Mail className="text-[var(--coral)]"/><h2 className="mt-4 font-extrabold">{t("help")}</h2><p className="mt-2 text-sm leading-6 text-[var(--muted)]">{t("reply")}</p></section></aside></div></main>;
}
