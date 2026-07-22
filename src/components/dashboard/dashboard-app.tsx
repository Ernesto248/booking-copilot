"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useGSAP } from "@gsap/react";
import { Flip } from "gsap/Flip";
import gsap from "gsap";
import {
  ArrowUpRight, CalendarDays, Check, ChevronRight, CircleDollarSign, Clock3, Command,
  FileCheck2, Inbox, LayoutDashboard, Menu, MoreHorizontal, Palette, Search, Settings,
  Sparkles, TrendingUp, Users, WandSparkles, X,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { DashboardSectionView } from "@/components/dashboard/dashboard-section-view";
import { useDemoWorkspace } from "@/components/dashboard/demo-workspace-provider";
import { RequestDetailDrawer } from "@/components/dashboard/request-detail-drawer";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getDashboardHref, type DashboardSection } from "@/lib/dashboard-sections";
import type { RequestStatus, TattooRequest } from "@/lib/domain";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP, Flip);

const navItems = [
  { section: "overview", label: "navOverview", Icon: LayoutDashboard },
  { section: "requests", label: "navRequests", Icon: Inbox },
  { section: "calendar", label: "navCalendar", Icon: CalendarDays },
  { section: "finances", label: "navFinances", Icon: TrendingUp },
  { section: "clients", label: "navClients", Icon: Users },
  { section: "templates", label: "navTemplates", Icon: Palette },
  { section: "settings", label: "navSettings", Icon: Settings },
] as const;

const columns: { id: RequestStatus; label: string }[] = [
  { id: "new", label: "new" },
  { id: "needs_information", label: "needsInformation" },
  { id: "quoted", label: "quoted" },
  { id: "awaiting_deposit", label: "awaitingDeposit" },
  { id: "booked", label: "booked" },
];

const statusColors: Partial<Record<RequestStatus, string>> = {
  new: "bg-[var(--coral)]", needs_information: "bg-[var(--violet)] text-white", quoted: "bg-[#a9c9ff]",
  awaiting_deposit: "bg-[#ffd972]", booked: "bg-[var(--acid)]",
};

export function DashboardApp({ section = "overview", clientId }: { section?: DashboardSection; clientId?: string }) {
  const t = useTranslations("Dashboard");
  const common = useTranslations("Common");
  const { requests, appointments, setRequests, upsertAppointment } = useDemoWorkspace();
  const root = useRef<HTMLDivElement>(null);
  const pipeline = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<TattooRequest | null>(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [working, setWorking] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-sidebar]", { x: -28, opacity: 0, duration: 0.32, ease: "power3.out", clearProps: "transform,opacity" });
    });
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const timeline = gsap.timeline({ defaults: { ease: "power3.out" } })
        .from("[data-top]", { y: -15, opacity: 0, duration: 0.3, clearProps: "transform,opacity" }, 0.05);
      if (section === "overview") {
        timeline
          .from("[data-stat]", { y: 18, opacity: 0, duration: 0.3, stagger: 0.04 }, 0.12)
          .from("[data-panel]", { y: 24, opacity: 0, duration: 0.35, stagger: 0.04 }, 0.22);
      } else {
        timeline
          .from("[data-section-header]", { y: 18, opacity: 0, duration: 0.32 }, 0.12)
          .from("[data-section-panel]", { y: 24, opacity: 0, duration: 0.38 }, 0.2);
      }
    });
    return () => mm.revert();
  }, { scope: root, dependencies: [section], revertOnUpdate: true });

  const grouped = useMemo(() => Object.fromEntries(columns.map((column) => [column.id, requests.filter((request) => request.status === column.id)])), [requests]);

  useEffect(() => {
    if (!mobileNav || !globalThis.matchMedia("(max-width: 767px)").matches) return;
    const previousOverflow = globalThis.document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileNav(false);
    };
    globalThis.document.body.style.overflow = "hidden";
    globalThis.document.addEventListener("keydown", closeOnEscape);
    return () => {
      globalThis.document.body.style.overflow = previousOverflow;
      globalThis.document.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileNav]);

  function confirmDeposit(request: TattooRequest) {
    const cards = pipeline.current?.querySelectorAll("[data-request-card]");
    const state = cards?.length ? Flip.getState(cards) : null;
    const now = new Date().toISOString();
    const updated: TattooRequest = {
      ...request,
      status: "booked",
      deposit: request.deposit ? { ...request.deposit, status: "paid", receivedAmount: request.deposit.expectedAmount, method: "venmo", receivedAt: now, confirmedAt: now, confirmedBy: "artist_demo" } : request.deposit,
      activity: [
        ...request.activity,
        { id: globalThis.crypto.randomUUID(), kind: "deposit", message: t("depositActivity"), createdAt: now },
        { id: globalThis.crypto.randomUUID(), kind: "booking", message: t("bookingActivity"), createdAt: now },
      ],
    };
    setRequests((current) => current.map((item) => item.id === request.id ? updated : item));
    setSelected(updated);
    if (request.quote?.selectedSlot) {
      upsertAppointment({
        id: `hold-${request.id}`,
        clientName: request.clientName,
        clientEmail: request.clientEmail,
        concept: request.concept,
        startsAt: request.quote.selectedSlot,
        durationMinutes: request.quote.durationMinutes,
        status: "confirmed",
        source: "project",
        baseAmount: request.quote.estimateAmount,
        depositAmount: request.quote.depositAmount,
        depositPaidAt: now,
        finalAmount: request.quote.estimateAmount,
      });
    }
    requestAnimationFrame(() => {
      if (state && !globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        Flip.from(state, { duration: 0.5, ease: "power2.inOut", absolute: true, stagger: 0.03 });
      }
      const confirmation = pipeline.current?.querySelector("[data-confirmation]");
      if (confirmation) gsap.fromTo(confirmation, { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(1.7)" });
    });
    toast.success(t("depositToast"));
  }

  function openRequest(request: TattooRequest) {
    const updated = request.seenAt ? request : { ...request, seenAt: new Date().toISOString() };
    if (!request.seenAt) setRequests((current) => current.map((item) => item.id === request.id ? updated : item));
    setSelected(updated);
  }

  function updateRequest(request: TattooRequest) {
    const cards = pipeline.current?.querySelectorAll("[data-request-card]");
    const state = cards?.length ? Flip.getState(cards) : null;
    setRequests((current) => current.map((item) => item.id === request.id ? request : item));
    setSelected(request);
    requestAnimationFrame(() => {
      if (state && !globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches) Flip.from(state, { duration: 0.45, ease: "power2.inOut", absolute: true });
    });
  }

  function runCopilot() {
    setWorking(true);
    const reduced = globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) gsap.to("[data-copilot-icon]", { rotate: 360, duration: 1, repeat: 1, ease: "none" });
    globalThis.setTimeout(() => setWorking(false), 1550);
  }

  return (
    <div ref={root} className="dashboard-grid min-h-screen bg-[#eeece4] text-[var(--ink)] md:grid md:grid-cols-[238px_1fr]">
      <aside id="dashboard-navigation" data-sidebar className={cn("fixed inset-y-0 left-0 z-40 flex w-[238px] flex-col bg-[var(--ink)] p-4 text-white shadow-2xl transition-transform duration-300 md:sticky md:top-0 md:translate-x-0 md:shadow-none", mobileNav ? "translate-x-0" : "-translate-x-full")}>
        <div className="flex items-center justify-between px-2 py-3"><Link href="/" className="flex items-center gap-2.5 font-extrabold tracking-tight"><span className="grid size-8 place-items-center rounded-full bg-[var(--acid)] text-black"><Sparkles size={15}/></span>Booking Copilot</Link><button type="button" onClick={() => setMobileNav(false)} className="focus-ring grid size-10 place-items-center rounded-full text-white/70 hover:bg-white/10 hover:text-white md:hidden" aria-label={common("closeNavigation")}><X size={20}/></button></div>
        <p className="mt-6 px-3 text-[10px] font-black uppercase tracking-[.16em] text-white/35">{t("workspace")}</p>
        <nav className="mt-3 space-y-1">{navItems.map(({ section: itemSection, label, Icon }) => <Link key={itemSection} href={getDashboardHref(itemSection)} onClick={() => setMobileNav(false)} aria-current={section === itemSection ? "page" : undefined} className={cn("focus-ring flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-bold", section === itemSection ? "bg-white/10 text-[var(--acid)]" : "text-white/55 hover:bg-white/[.06] hover:text-white")}><Icon size={17}/>{t(label)}{itemSection === "requests" && <span className="ml-auto rounded-full bg-[var(--coral)] px-2 py-0.5 text-[10px] text-black">3</span>}</Link>)}</nav>
        <div className="mt-auto rounded-2xl border border-white/10 bg-white/[.055] p-4"><div className="mb-3 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full w-1/4 rounded-full bg-[var(--acid)]"/></div><p className="text-xs font-extrabold">{t("trial")}</p><p className="mt-1 text-[11px] text-white/40">Booking Copilot Pro</p></div>
        <div className="mt-3 flex items-center gap-3 rounded-xl p-2"><span className="grid size-9 place-items-center rounded-full bg-[var(--violet)] font-black">AR</span><div><p className="text-xs font-bold">Alex Rivera</p><p className="text-[10px] text-white/40">alex@studio.co</p></div><MoreHorizontal size={16} className="ml-auto text-white/35"/></div>
      </aside>

      {mobileNav && <button type="button" className="fixed inset-0 z-30 bg-black/45 md:hidden" onClick={() => setMobileNav(false)} aria-label={common("closeNavigation")}/>} 

      <main className="min-w-0">
        <header data-top className="glass sticky top-0 z-20 flex h-[72px] items-center gap-3 border-b border-[var(--line)] px-4 md:px-7">
          <button type="button" onClick={() => setMobileNav(true)} className="grid size-10 place-items-center rounded-full border border-[var(--line)] md:hidden" aria-label={common("openNavigation")} aria-controls="dashboard-navigation" aria-expanded={mobileNav}><Menu size={18}/></button>
          <button onClick={() => setCommandOpen(true)} className="hidden h-10 w-full max-w-sm items-center gap-3 rounded-full border border-[var(--line)] bg-white/60 px-4 text-left text-xs font-bold text-[var(--muted)] md:flex"><Search size={15}/>{t("search")}<kbd className="ml-auto flex items-center rounded border border-[var(--line)] px-1.5 py-0.5 text-[10px]"><Command size={10}/> K</kbd></button>
          <div className="ml-auto flex items-center gap-2"><LocaleSwitcher/><Button asChild size="sm"><Link href="/artist/alex-ink"><span className="text-lg leading-none">+</span>{t("newRequest")}</Link></Button></div>
        </header>

        {section === "overview" ? <div className="mx-auto max-w-[1500px] px-4 py-7 md:px-7 md:py-9">
          <div className="flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow text-[var(--violet)]">July 21 · New York</p><h1 className="mt-3 text-4xl font-extrabold tracking-[-.05em] md:text-5xl">{t("greeting")}</h1><p className="mt-2 text-[var(--muted)]">{t("subtitle")}</p></div><div className="flex -space-x-2"><span className="grid size-10 place-items-center rounded-full border-4 border-[#eeece4] bg-[var(--coral)] text-xs font-black">MC</span><span className="grid size-10 place-items-center rounded-full border-4 border-[#eeece4] bg-[var(--acid)] text-xs font-black">DR</span><span className="grid size-10 place-items-center rounded-full border-4 border-[#eeece4] bg-[var(--violet)] text-xs font-black text-white">+8</span></div></div>

          <div data-overview-kpis className="mt-8 grid grid-cols-2 gap-3 xl:grid-cols-4">{[
            ["statRequests", "12", "statRequestDelta", Inbox, "var(--coral)"],
            ["statResponse", "3.2h", "statResponseDelta", Clock3, "var(--acid)"],
            ["statBooked", "18", "statBookedDelta", CalendarDays, "var(--violet)"],
            ["statConversion", "64%", "statConversionDelta", ArrowUpRight, "#79d5bd"],
          ].map(([label,value,delta,Icon,color]) => { const StatIcon = Icon as typeof Inbox; return <article data-stat key={label as string} className="min-w-0 rounded-2xl border border-black/[.07] bg-white/75 p-4 sm:p-5"><div className="flex items-start justify-between gap-2"><p className="min-w-0 text-[11px] font-extrabold text-[var(--muted)] sm:text-xs">{t(label as string)}</p><span className="grid size-8 shrink-0 place-items-center rounded-full" style={{background: color as string}}><StatIcon size={15}/></span></div><p className="mt-5 text-3xl font-extrabold tracking-[-.05em] sm:text-4xl">{value as string}</p><p className="mt-2 text-[10px] font-bold leading-4 text-[var(--muted)] sm:text-[11px]">{t(delta as string)}</p></article>; })}</div>

          <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_320px]">
            <section data-panel data-mobile-new-requests className="min-w-0 rounded-3xl border border-black/[.07] bg-white/80 p-4 sm:p-5 xl:hidden">
              <div className="flex items-start justify-between gap-4">
                <div><h2 className="text-lg font-extrabold">{t("newRequests")}</h2><p className="mt-1 text-xs leading-5 text-[var(--muted)]">{t("mobilePipelineHint")}</p></div>
                <span className="shrink-0 rounded-full bg-[var(--coral)] px-3 py-1.5 text-xs font-black">{grouped.new?.length ?? 0}</span>
              </div>
              <div className="mt-5 space-y-2">
                {grouped.new?.slice(0, 4).map((request) => <button data-mobile-request-card data-request-status={request.status} key={request.id} onClick={() => openRequest(request)} className="focus-ring flex w-full min-w-0 items-center gap-3 rounded-2xl border border-black/[.07] bg-white p-3 text-left shadow-sm transition-transform hover:-translate-y-0.5">
                  <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-[var(--coral)] text-[10px] font-black">{request.clientName.split(" ").map((part) => part[0]).join("")}{!request.seenAt && <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-white bg-[var(--violet)]" aria-label={t("unread")}/>}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-xs font-extrabold">{request.clientName}</span><span className="mt-0.5 block truncate text-[10px] text-[var(--muted)]">{request.style} · {request.placement}</span><span className="mt-1 block truncate text-[11px] text-[#5c5d57]">{request.concept}</span></span>
                  <ChevronRight size={15} className="shrink-0 text-[var(--muted)]"/>
                </button>)}
                {!grouped.new?.length && <div className="rounded-2xl border border-dashed border-black/10 px-4 py-8 text-center text-xs font-bold text-[var(--muted)]">{t("noNewRequests")}</div>}
              </div>
              <Button asChild variant="outline" className="mt-4 w-full"><Link href="/dashboard/requests">{t("viewAllRequests")}<ChevronRight size={14}/></Link></Button>
            </section>

            <section data-panel className="hidden min-w-0 rounded-3xl border border-black/[.07] bg-white/80 p-4 md:p-6 xl:block"><div className="flex items-center justify-between"><div><h2 className="text-lg font-extrabold">{t("pipeline")}</h2><p className="mt-1 text-xs text-[var(--muted)]">{t("pipelineHint")}</p></div><button className="grid size-9 place-items-center rounded-full border border-[var(--line)]"><MoreHorizontal size={17}/></button></div>
              <div ref={pipeline} className="thin-scrollbar mt-6 grid min-h-[360px] auto-cols-[220px] grid-flow-col gap-3 overflow-x-auto pb-2 xl:grid-flow-row xl:grid-cols-5 xl:overflow-visible">
                {columns.map((column) => <div key={column.id} className="rounded-2xl bg-[#f3f2ed] p-3"><div className="mb-3 flex items-center gap-2"><span className={cn("size-2 rounded-full", statusColors[column.id])}/><p className="text-[10px] font-black uppercase tracking-[.08em]">{t(column.label)}</p><span className="ml-auto text-[10px] font-bold text-[var(--muted)]">{grouped[column.id]?.length ?? 0}</span></div><div className="space-y-2">{grouped[column.id]?.map((request) => <button data-request-card key={request.id} onClick={() => openRequest(request)} className="focus-ring relative w-full rounded-xl border border-black/[.07] bg-white p-3 text-left shadow-sm transition-transform hover:-translate-y-0.5">{!request.seenAt && <span className="absolute right-2 top-2 size-2 rounded-full bg-[var(--coral)]" aria-label={t("unread")}/>}<div className="flex items-center gap-2"><span className={cn("grid size-8 place-items-center rounded-full text-[10px] font-black", statusColors[request.status])}>{request.clientName.split(" ").map((part) => part[0]).join("")}</span><div className="min-w-0"><p className="truncate text-xs font-extrabold">{request.clientName}</p><p className="mt-0.5 truncate text-[10px] text-[var(--muted)]">{request.style} · {request.placement}</p></div></div><p className="mt-3 line-clamp-2 text-[11px] leading-5 text-[#5c5d57]">{request.concept}</p><div className="mt-3 flex items-center justify-between border-t border-[var(--line)] pt-2 text-[9px] font-black uppercase tracking-wide text-[var(--muted)]"><span>{request.referenceCount} {t("references")}</span>{request.fitScore && <span className="rounded-full bg-[var(--acid)] px-2 py-1 text-black">{request.fitScore}% {t("fit")}</span>}</div>{request.status === "booked" && <span data-confirmation className="mt-2 flex items-center gap-1 text-[10px] font-black text-[#35765f]"><Check size={12}/>{t("depositPaid")}</span>}</button>)}</div></div>)}
              </div>
            </section>

            <div className="space-y-4">
              <section data-panel className="rounded-3xl bg-[var(--ink)] p-5 text-white"><div className="flex items-center justify-between"><h2 className="font-extrabold">{t("upNext")}</h2><Link href="/dashboard/calendar" className="text-[10px] font-black uppercase tracking-wide text-[var(--acid)]">{t("viewCalendar")}</Link></div><div className="mt-5 space-y-4">{appointments.filter((appointment) => appointment.status === "confirmed" || appointment.status === "pending").slice(0,2).map((appointment,index) => <div key={appointment.id} className="flex gap-3"><div className="w-10 text-center"><p className="text-lg font-black">{new Date(appointment.startsAt).getDate()}</p><p className="text-[9px] font-black uppercase text-white/40">Jul</p></div><div className="border-l border-white/10 pl-3"><p className="text-xs font-extrabold">{appointment.clientName}</p><p className="mt-1 text-[10px] text-white/45">{appointment.concept}</p><span className={cn("mt-2 inline-flex rounded-full px-2 py-1 text-[9px] font-black text-black", index ? "bg-[#ffd972]" : "bg-[var(--acid)]")}>{t(appointment.status)}</span></div></div>)}</div></section>
              <section data-panel className="relative overflow-hidden rounded-3xl bg-[var(--violet)] p-5 text-white"><div className="absolute -right-8 -top-8 size-32 rounded-full border-[20px] border-white/10"/><div className="relative"><span data-copilot-icon className="grid size-10 place-items-center rounded-full bg-[var(--acid)] text-black"><WandSparkles size={18}/></span><h2 className="mt-5 font-extrabold">{t("copilotTitle")}</h2><p className="mt-2 text-xs leading-5 text-white/65">{working ? t("copilotWorking") : t("copilotBody")}</p><button onClick={runCopilot} className="mt-4 flex items-center gap-2 text-[10px] font-black uppercase tracking-wide text-[var(--acid)]">{t("openSuggestion")}<ChevronRight size={13}/></button></div></section>
              <section data-panel className="rounded-3xl border border-black/[.07] bg-white/75 p-5"><h2 className="font-extrabold">{t("quickTitle")}</h2><div className="mt-3 divide-y divide-[var(--line)]">{[["quickBooking",ArrowUpRight,"/artist/alex-ink"],["quickTemplate",CircleDollarSign,"/dashboard/templates"],["quickConsent",FileCheck2,"/dashboard/templates"]].map(([label,Icon,href]) => { const QuickIcon = Icon as typeof ArrowUpRight; return <Link key={label as string} href={href as string} className="flex w-full items-center gap-3 py-3 text-left text-xs font-bold"><QuickIcon size={15} className="text-[var(--muted)]"/>{t(label as string)}<ChevronRight size={13} className="ml-auto"/></Link>; })}</div></section>
            </div>
          </div>
        </div> : <div className="mx-auto max-w-[1500px] px-4 py-7 md:px-7 md:py-9"><DashboardSectionView section={section} requests={requests} onSelectRequest={openRequest} clientId={clientId} /></div>}
      </main>

      <RequestDetailDrawer request={selected} onClose={() => setSelected(null)} onUpdate={updateRequest} onConfirmDeposit={confirmDeposit} />

      <Dialog.Root open={commandOpen} onOpenChange={setCommandOpen}>
        <Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm"/><Dialog.Content className="fixed left-1/2 top-[16%] z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 rounded-3xl bg-[var(--paper)] p-4 shadow-2xl focus:outline-none"><div className="flex items-start justify-between px-2 pb-4"><div><Dialog.Title className="text-xl font-extrabold">{t("commandTitle")}</Dialog.Title><Dialog.Description className="mt-1 text-xs text-[var(--muted)]">{t("commandBody")}</Dialog.Description></div><Dialog.Close aria-label={common("close")} className="grid size-9 place-items-center rounded-full border border-[var(--line)]"><X size={16}/></Dialog.Close></div><nav className="space-y-1">{navItems.map(({ section: itemSection, label, Icon }) => <Dialog.Close asChild key={itemSection}><Link href={getDashboardHref(itemSection)} className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-extrabold hover:bg-black/5"><Icon size={17} className="text-[var(--violet)]"/>{t(label)}<ChevronRight size={14} className="ml-auto text-[var(--muted)]"/></Link></Dialog.Close>)}</nav></Dialog.Content></Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
