"use client";

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  FileText,
  Inbox,
  Mail,
  MessageCircle,
  ReceiptText,
  UserRound,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useDemoWorkspace } from "@/components/dashboard/demo-workspace-provider";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { findDemoClientHistory } from "@/lib/client-history";
import type { Appointment, RequestActivity, RequestStatus } from "@/lib/domain";
import { cn } from "@/lib/utils";

const DEMO_NOW = new Date("2026-07-22T12:00:00-04:00");

const requestStatusColors: Partial<Record<RequestStatus, string>> = {
  new: "bg-[var(--coral)]",
  needs_information: "bg-[#ffd972]",
  quoted: "bg-[#a9c9ff]",
  awaiting_deposit: "bg-[#ffd972]",
  booked: "bg-[var(--acid)]",
  completed: "bg-[var(--violet)] text-white",
  declined: "bg-[#f1d2cb]",
  canceled: "bg-[#e6e4dd]",
};

const appointmentStatusColors: Record<Appointment["status"], string> = {
  pending: "bg-[#ffd972]",
  confirmed: "bg-[var(--acid)]",
  completed: "bg-[var(--violet)] text-white",
  canceled: "bg-[#e6e4dd] text-black/50",
  no_show: "bg-[#f1d2cb] text-[#74372e]",
};

function requestStatusKey(status: RequestStatus) {
  if (status === "needs_information") return "needsInformation";
  if (status === "ready_for_review") return "readyForReview";
  if (status === "awaiting_deposit") return "awaitingDeposit";
  return status;
}

function appointmentStatusKey(status: Appointment["status"]) {
  return status === "no_show" ? "noShow" : status;
}

function activityTitleKey(kind: RequestActivity["kind"]) {
  if (kind === "request") return "historyRequestReceived";
  if (kind === "email") return "historyEmailSent";
  if (kind === "quote") return "historyQuoteSent";
  if (kind === "client") return "historyClientReply";
  if (kind === "deposit") return "historyDepositPaid";
  return "historyAppointmentBooked";
}

function activityIcon(kind: RequestActivity["kind"]) {
  if (kind === "email") return Mail;
  if (kind === "quote") return ReceiptText;
  if (kind === "client") return MessageCircle;
  if (kind === "deposit") return CircleDollarSign;
  if (kind === "booking") return CalendarDays;
  return Inbox;
}

export function ClientHistoryView({ clientId }: { clientId: string }) {
  const t = useTranslations("Dashboard");
  const locale = useLocale();
  const { requests, appointments } = useDemoWorkspace();
  const client = findDemoClientHistory(clientId, requests, appointments);
  const dateFormatter = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric" });
  const appointmentFormatter = new Intl.DateTimeFormat(locale, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  const money = new Intl.NumberFormat(locale, { style: "currency", currency: "USD", maximumFractionDigits: 0 });

  if (!client) {
    return <div data-client-history><Button asChild variant="outline" size="sm"><Link href="/dashboard/clients"><ArrowLeft size={14} />{t("backToClients")}</Link></Button><section data-section-panel className="mt-6 rounded-3xl border border-black/[.07] bg-white/80 p-8 text-center"><UserRound size={28} className="mx-auto text-[var(--muted)]" /><h1 className="mt-4 text-2xl font-extrabold">{t("clientNotFound")}</h1><p className="mt-2 text-sm text-[var(--muted)]">{t("clientNotFoundBody")}</p></section></div>;
  }

  const completedAppointments = client.appointments.filter((appointment) => appointment.status === "completed");
  const upcomingAppointments = client.appointments.filter((appointment) => {
    const startsAt = new Date(appointment.startsAt);
    return startsAt >= DEMO_NOW && (appointment.status === "pending" || appointment.status === "confirmed");
  }).sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
  const totalCollected = client.appointments.reduce((total, appointment) => {
    if (appointment.status === "completed") return total + (appointment.finalAmount ?? appointment.baseAmount ?? 0) + (appointment.tipAmount ?? 0);
    if (appointment.depositPaidAt) return total + (appointment.depositAmount ?? 0);
    return total;
  }, 0);
  const activity = [
    ...client.requests.flatMap((request) => request.activity.map((event) => ({ id: event.id, date: event.createdAt, title: t(activityTitleKey(event.kind)), detail: event.message, kind: event.kind }))),
    ...client.appointments.map((appointment) => ({ id: `history-${appointment.id}`, date: appointment.completedAt ?? appointment.startsAt, title: t("historyAppointmentStatus", { status: t(appointmentStatusKey(appointment.status)) }), detail: appointment.concept, kind: "booking" as const })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const initials = client.name.split(" ").map((part) => part[0]).join("");

  return (
    <div data-client-history>
      <Button asChild variant="outline" size="sm"><Link href="/dashboard/clients"><ArrowLeft size={14} />{t("backToClients")}</Link></Button>

      <section data-section-header className="relative mt-5 overflow-hidden rounded-[2rem] bg-[var(--ink)] p-6 text-white md:p-8">
        <div className="absolute -right-12 -top-16 size-52 rounded-full border-[34px] border-white/[.06]" />
        <div className="relative flex flex-wrap items-center gap-5">
          <span className="grid size-16 shrink-0 place-items-center rounded-full bg-[var(--acid)] text-lg font-black text-black">{initials}</span>
          <div className="min-w-0"><p className="text-[10px] font-black uppercase tracking-[.14em] text-[var(--acid)]">{t("clientHistoryEyebrow")}</p><h1 className="mt-2 truncate text-3xl font-extrabold tracking-[-.04em] md:text-4xl">{client.name}</h1><p className="mt-2 flex items-center gap-2 text-xs text-white/55"><Mail size={13} />{client.email}</p></div>
          <span className="ml-auto rounded-full border border-white/15 bg-white/[.07] px-3 py-2 text-[10px] font-black uppercase">{client.locale === "es-US" ? "ES" : "EN"}</span>
        </div>
      </section>

      <div className="mt-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          ["clientLifetimeValue", money.format(totalCollected), CircleDollarSign, "bg-[var(--acid)]"],
          ["completedSessions", String(completedAppointments.length), CheckCircle2, "bg-[var(--violet)] text-white"],
          ["upcomingSessions", String(upcomingAppointments.length), Clock3, "bg-[#a9c9ff]"],
          ["requestsCount", String(client.requests.length), FileText, "bg-[var(--coral)]"],
        ].map(([label, value, Icon, color]) => { const KpiIcon = Icon as typeof CircleDollarSign; return <article key={label as string} className="min-w-0 rounded-2xl border border-black/[.07] bg-white/80 p-4 sm:p-5"><div className="flex items-start justify-between gap-2"><p className="text-[10px] font-extrabold leading-4 text-[var(--muted)] sm:text-xs">{t(label as string)}</p><span className={cn("grid size-8 shrink-0 place-items-center rounded-full", color as string)}><KpiIcon size={15} /></span></div><p className="mt-5 truncate text-3xl font-extrabold tracking-[-.05em] sm:text-4xl">{value as string}</p></article>; })}
      </div>

      <div className="mt-4 grid min-w-0 gap-4 xl:grid-cols-[1.15fr_.85fr]">
        <section data-section-panel className="min-w-0 rounded-3xl border border-black/[.07] bg-white/80 p-5 md:p-6">
          <div><h2 className="text-lg font-extrabold">{t("clientTimeline")}</h2><p className="mt-1 text-xs text-[var(--muted)]">{t("clientTimelineBody")}</p></div>
          <ol className="mt-6 space-y-1">
            {activity.map((event, index) => { const EventIcon = activityIcon(event.kind); return <li key={event.id} className="grid grid-cols-[36px_1fr] gap-3"><div className="flex flex-col items-center"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#f0eee7] text-[var(--violet)]"><EventIcon size={14} /></span>{index < activity.length - 1 && <span className="my-1 w-px flex-1 bg-[var(--line)]" />}</div><div className="min-w-0 pb-6"><div className="flex flex-wrap items-baseline justify-between gap-2"><h3 className="text-xs font-extrabold">{event.title}</h3><time className="text-[9px] font-bold uppercase text-[var(--muted)]">{dateFormatter.format(new Date(event.date))}</time></div><p className="mt-2 text-[11px] leading-5 text-[var(--muted)]">{event.detail}</p></div></li>; })}
          </ol>
        </section>

        <div className="min-w-0 space-y-4">
          <section data-section-panel className="min-w-0 rounded-3xl border border-black/[.07] bg-white/80 p-5 md:p-6">
            <div className="flex items-center justify-between gap-3"><div><h2 className="font-extrabold">{t("clientAppointments")}</h2><p className="mt-1 text-xs text-[var(--muted)]">{t("clientAppointmentsBody")}</p></div><CalendarDays size={18} className="shrink-0 text-[var(--violet)]" /></div>
            <div className="mt-5 space-y-3">{client.appointments.length ? [...client.appointments].sort((a, b) => new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime()).map((appointment) => <article key={appointment.id} className="min-w-0 rounded-2xl bg-[#f3f2ed] p-4"><div className="flex min-w-0 items-start justify-between gap-3"><div className="min-w-0"><p className="truncate text-xs font-extrabold">{appointment.concept}</p><p className="mt-1 text-[10px] text-[var(--muted)]">{appointmentFormatter.format(new Date(appointment.startsAt))}</p></div><span className={cn("max-w-full shrink-0 whitespace-nowrap rounded-full px-2 py-1 text-[8px] font-black uppercase", appointmentStatusColors[appointment.status])}>{t(appointmentStatusKey(appointment.status))}</span></div>{(appointment.finalAmount ?? appointment.baseAmount) !== undefined && <p className="mt-3 text-sm font-extrabold">{money.format(appointment.finalAmount ?? appointment.baseAmount ?? 0)}{appointment.tipAmount ? <span className="ml-2 text-[9px] text-[#39816a]">+{money.format(appointment.tipAmount)} {t("tipAmount")}</span> : null}</p>}</article>) : <p className="rounded-2xl bg-[#f3f2ed] p-4 text-xs text-[var(--muted)]">{t("noClientAppointments")}</p>}</div>
          </section>

          <section data-section-panel className="min-w-0 rounded-3xl border border-black/[.07] bg-white/80 p-5 md:p-6">
            <div className="flex items-center justify-between gap-3"><div><h2 className="font-extrabold">{t("clientRequests")}</h2><p className="mt-1 text-xs text-[var(--muted)]">{t("clientRequestsBody")}</p></div><FileText size={18} className="shrink-0 text-[var(--violet)]" /></div>
            <div className="mt-5 space-y-3">{client.requests.length ? client.requests.map((request) => <article key={request.id} className="rounded-2xl bg-[#f3f2ed] p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><p className="text-xs font-extrabold">{request.style} · {request.placement}</p><p className="mt-1 text-[10px] text-[var(--muted)]">{dateFormatter.format(new Date(request.createdAt))}</p></div><span className={cn("rounded-full px-2 py-1 text-[8px] font-black uppercase", requestStatusColors[request.status] ?? "bg-[#e6e4dd]")}>{t(requestStatusKey(request.status))}</span></div><p className="mt-3 line-clamp-2 text-[11px] leading-5 text-[var(--muted)]">{request.concept}</p><div className="mt-3 flex items-center justify-between border-t border-black/10 pt-3 text-[10px] font-bold"><span>{request.referenceCount} {t("references")}</span><span>{request.artistEstimate ?? t("notQuoted")}</span></div></article>) : <p className="rounded-2xl bg-[#f3f2ed] p-4 text-xs text-[var(--muted)]">{t("noClientRequests")}</p>}</div>
          </section>
        </div>
      </div>
    </div>
  );
}
