"use client";

import * as Dialog from "@radix-ui/react-dialog";
import {
  addMonths,
  addWeeks,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { CalendarPlus, ChevronLeft, ChevronRight, Clock3, Plus, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDemoWorkspace } from "@/components/dashboard/demo-workspace-provider";
import { AppointmentManagerDialog } from "@/components/dashboard/appointment-manager-dialog";
import type { Appointment } from "@/lib/domain";
import { cn } from "@/lib/utils";

type CalendarMode = "week" | "month";

const DEMO_TODAY = new Date(2026, 6, 21, 12);
function appointmentDate(appointment: Appointment) {
  return new Date(appointment.startsAt);
}

const appointmentColors: Record<Appointment["status"], string> = {
  pending: "bg-[#ffd972]",
  confirmed: "bg-[var(--acid)]",
  completed: "bg-[var(--violet)] text-white",
  canceled: "bg-[#e6e4dd] text-black/45",
  no_show: "bg-[#f1d2cb] text-[#74372e]",
};

function AppointmentCard({ appointment, locale, compact = false, onOpen }: { appointment: Appointment; locale: string; compact?: boolean; onOpen: () => void }) {
  const t = useTranslations("Dashboard");
  const date = appointmentDate(appointment);
  const dateFormatter = new Intl.DateTimeFormat(locale, { weekday: "short", month: "short", day: "numeric" });
  const timeFormatter = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" });

  return (
    <button
      data-appointment-card
      type="button"
      onClick={onOpen}
      className={cn(
        "focus-ring min-w-0 w-full overflow-hidden rounded-2xl text-left transition-transform hover:-translate-y-0.5",
        appointmentColors[appointment.status],
        compact ? "p-3" : "p-4",
      )}
    >
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-black uppercase tracking-wide">
        <span className="inline-flex items-center gap-1"><Clock3 size={12} />{timeFormatter.format(date)}</span>
        {!compact && <span className="opacity-55">{dateFormatter.format(date)}</span>}
      </p>
      <p className={cn("truncate font-extrabold", compact ? "mt-3 text-xs" : "mt-4 text-sm")}>{appointment.clientName}</p>
      <p className="mt-1 line-clamp-2 text-[10px] leading-4 opacity-65">{appointment.concept}</p>
      <div className="mt-3 flex min-w-0 flex-wrap items-center gap-2 text-[9px] font-black uppercase tracking-wide">
        <span className="shrink-0">{appointment.durationMinutes} {t("minutes")}</span>
        <span data-status-badge className="ml-auto max-w-full shrink-0 whitespace-nowrap rounded-full bg-black/10 px-2 py-1 leading-none">{t(appointment.status === "no_show" ? "noShow" : appointment.status)}</span>
      </div>
    </button>
  );
}

function NewAppointmentDialog({
  open,
  onOpenChange,
  defaultDate,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultDate: Date;
  onCreate: (appointment: Appointment) => void;
}) {
  const t = useTranslations("Dashboard");
  const common = useTranslations("Common");
  const inputClass = "focus-ring mt-2 h-11 w-full rounded-xl border border-[var(--line)] bg-white px-4 text-sm outline-none";

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const date = String(form.get("date"));
    const time = String(form.get("time"));
    const startsAt = new Date(`${date}T${time}:00`);
    if (Number.isNaN(startsAt.getTime())) return;

    onCreate({
      id: globalThis.crypto.randomUUID(),
      clientName: String(form.get("clientName")),
      clientEmail: String(form.get("clientEmail")),
      concept: String(form.get("concept")),
      startsAt: startsAt.toISOString(),
      durationMinutes: Number(form.get("duration")),
      status: String(form.get("status")) === "pending" ? "pending" : "confirmed",
      source: "manual",
      notes: String(form.get("notes") ?? ""),
    });
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-black/45 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[71] max-h-[92vh] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[2rem] bg-[var(--paper)] p-6 shadow-2xl focus:outline-none md:p-8">
          <div className="flex items-start justify-between gap-4">
            <div><p className="eyebrow text-[var(--violet)]">{t("manualAppointment")}</p><Dialog.Title className="mt-3 text-3xl font-extrabold tracking-[-.04em]">{t("createAppointmentTitle")}</Dialog.Title><Dialog.Description className="mt-2 max-w-lg text-sm leading-6 text-[var(--muted)]">{t("createAppointmentBody")}</Dialog.Description></div>
            <Dialog.Close aria-label={common("close")} className="grid size-10 shrink-0 place-items-center rounded-full border border-[var(--line)]"><X size={17} /></Dialog.Close>
          </div>
          <form onSubmit={submit} className="mt-7 grid gap-5 sm:grid-cols-2">
            <label className="text-xs font-extrabold">{t("clientName")}<input required name="clientName" autoComplete="name" className={inputClass} /></label>
            <label className="text-xs font-extrabold">{t("clientEmail")}<input required name="clientEmail" type="email" autoComplete="email" className={inputClass} /></label>
            <label className="text-xs font-extrabold sm:col-span-2">{t("appointmentReason")}<input required name="concept" className={inputClass} placeholder={t("appointmentReasonPlaceholder")} /></label>
            <label className="text-xs font-extrabold">{t("appointmentDate")}<input required name="date" type="date" defaultValue={format(defaultDate, "yyyy-MM-dd")} className={inputClass} /></label>
            <label className="text-xs font-extrabold">{t("appointmentTime")}<input required name="time" type="time" defaultValue="10:00" className={inputClass} /></label>
            <label className="text-xs font-extrabold">{t("duration")}<select name="duration" defaultValue="120" className={inputClass}>{[30, 60, 90, 120, 180, 240, 360].map((minutes) => <option key={minutes} value={minutes}>{minutes} {t("minutes")}</option>)}</select></label>
            <label className="text-xs font-extrabold">{t("requestStatus")}<select name="status" defaultValue="confirmed" className={inputClass}><option value="confirmed">{t("confirmed")}</option><option value="pending">{t("pending")}</option></select></label>
            <label className="text-xs font-extrabold sm:col-span-2">{t("internalNotes")}<textarea name="notes" rows={3} className="focus-ring mt-2 w-full resize-none rounded-xl border border-[var(--line)] bg-white p-4 text-sm outline-none" /></label>
            <div className="flex justify-end gap-2 sm:col-span-2"><Dialog.Close asChild><Button type="button" variant="ghost">{t("cancel")}</Button></Dialog.Close><Button type="submit"><CalendarPlus size={16} />{t("createAppointment")}</Button></div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function CalendarView() {
  const t = useTranslations("Dashboard");
  const locale = useLocale();
  const { appointments, addAppointment, updateAppointment } = useDemoWorkspace();
  const [mode, setMode] = useState<CalendarMode>("week");
  const [anchorDate, setAnchorDate] = useState(DEMO_TODAY);
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);

  const weekDays = useMemo(() => {
    const start = startOfWeek(anchorDate, { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end: endOfWeek(anchorDate, { weekStartsOn: 1 }) });
  }, [anchorDate]);

  const monthDays = useMemo(() => {
    const monthStart = startOfMonth(anchorDate);
    return eachDayOfInterval({
      start: startOfWeek(monthStart, { weekStartsOn: 1 }),
      end: endOfWeek(endOfMonth(monthStart), { weekStartsOn: 1 }),
    });
  }, [anchorDate]);

  const periodTitle = new Intl.DateTimeFormat(locale, mode === "month" ? { month: "long", year: "numeric" } : { month: "long", day: "numeric", year: "numeric" }).format(mode === "month" ? anchorDate : weekDays[0]);
  const dayFormatter = new Intl.DateTimeFormat(locale, { weekday: "short", month: "short", day: "numeric" });
  const weekdayFormatter = new Intl.DateTimeFormat(locale, { weekday: "short" });
  function appointmentsOn(day: Date) {
    return appointments.filter((appointment) => isSameDay(appointmentDate(appointment), day));
  }

  function movePeriod(direction: -1 | 1) {
    setAnchorDate((current) => mode === "month" ? addMonths(current, direction) : addWeeks(current, direction));
  }

  function createAppointment(appointment: Appointment) {
    addAppointment(appointment);
    setAnchorDate(appointmentDate(appointment));
    setCreateOpen(false);
    toast.success(t("appointmentCreated"));
  }

  function saveAppointment(appointment: Appointment) {
    updateAppointment(appointment);
    setSelectedAppointment(null);
    toast.success(t(appointment.status === "completed" ? "appointmentCompletedToast" : "appointmentUpdated"));
  }

  return (
    <>
      <div data-section-header className="flex flex-wrap items-end justify-between gap-5">
        <div className="max-w-2xl"><p className="eyebrow text-[var(--violet)]">{t("calendarEyebrow")}</p><h1 className="mt-3 text-4xl font-extrabold tracking-[-.05em] md:text-5xl">{t("calendarTitle")}</h1><p className="mt-2 leading-7 text-[var(--muted)]">{t("calendarBody")}</p></div>
        <Button onClick={() => setCreateOpen(true)}><Plus size={16} />{t("newAppointment")}</Button>
      </div>

      <section data-section-panel className="mt-8 rounded-3xl border border-black/[.07] bg-white/80 p-4 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex rounded-full border border-[var(--line)] bg-[#f3f2ed] p-1"><button type="button" onClick={() => setMode("week")} aria-pressed={mode === "week"} className={cn("rounded-full px-4 py-2 text-xs font-extrabold", mode === "week" && "bg-[var(--ink)] text-white")}>{t("weekView")}</button><button type="button" onClick={() => setMode("month")} aria-pressed={mode === "month"} className={cn("rounded-full px-4 py-2 text-xs font-extrabold", mode === "month" && "bg-[var(--ink)] text-white")}>{t("monthView")}</button></div>
          <p className="capitalize text-lg font-extrabold">{periodTitle}</p>
          <div className="flex items-center gap-2"><Button variant="outline" size="sm" onClick={() => setAnchorDate(DEMO_TODAY)}>{t("today")}</Button><Button aria-label={t(mode === "month" ? "previousMonth" : "previousWeek")} variant="outline" size="icon" onClick={() => movePeriod(-1)}><ChevronLeft size={16} /></Button><Button aria-label={t(mode === "month" ? "nextMonth" : "nextWeek")} variant="outline" size="icon" onClick={() => movePeriod(1)}><ChevronRight size={16} /></Button></div>
        </div>

        {mode === "week" ? (
          <>
            <div data-calendar-mobile-week className="mt-6 space-y-3 md:hidden">
              {weekDays.map((day) => {
                const dayAppointments = appointmentsOn(day);
                return <section key={day.toISOString()} className={cn("rounded-2xl p-3", isSameDay(day, DEMO_TODAY) ? "bg-[var(--violet)]/10 ring-1 ring-[var(--violet)]/25" : "bg-[#f3f2ed]")}><div className="flex items-center justify-between gap-3 border-b border-black/10 pb-3"><p className="text-xs font-black uppercase tracking-wide">{dayFormatter.format(day)}</p><p className="shrink-0 text-[9px] font-bold text-[var(--muted)]">{dayAppointments.length ? t("appointmentsCount", { count: dayAppointments.length }) : t("availableDay")}</p></div><div className="mt-3 space-y-2">{dayAppointments.length ? dayAppointments.map((appointment) => <AppointmentCard key={appointment.id} appointment={appointment} locale={locale} compact onOpen={() => setSelectedAppointment(appointment)} />) : <button type="button" onClick={() => { setAnchorDate(day); setCreateOpen(true); }} className="focus-ring flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-black/10 px-3 text-center text-[10px] font-bold text-[var(--muted)] hover:border-[var(--violet)]/40 hover:text-[var(--violet)]"><Plus size={14} />{t("addOnThisDay")}</button>}</div></section>;
              })}
            </div>
            <div className="mt-6 hidden overflow-x-auto md:block"><div className="grid min-w-[840px] grid-cols-7 gap-3">{weekDays.map((day) => { const dayAppointments = appointmentsOn(day); return <div key={day.toISOString()} className={cn("min-h-[390px] min-w-0 rounded-2xl p-3", isSameDay(day, DEMO_TODAY) ? "bg-[var(--violet)]/10 ring-1 ring-[var(--violet)]/25" : "bg-[#f3f2ed]")}><div className="border-b border-black/10 pb-3"><p className="text-xs font-black uppercase tracking-wide">{dayFormatter.format(day)}</p><p className="mt-1 text-[9px] font-bold text-[var(--muted)]">{dayAppointments.length ? t("appointmentsCount", { count: dayAppointments.length }) : t("availableDay")}</p></div><div className="mt-3 space-y-3">{dayAppointments.length ? dayAppointments.map((appointment) => <AppointmentCard key={appointment.id} appointment={appointment} locale={locale} compact onOpen={() => setSelectedAppointment(appointment)} />) : <button type="button" onClick={() => { setAnchorDate(day); setCreateOpen(true); }} className="focus-ring grid min-h-28 w-full place-items-center rounded-xl border border-dashed border-black/10 px-2 text-center text-[10px] font-bold text-[var(--muted)] hover:border-[var(--violet)]/40 hover:text-[var(--violet)]"><span><Plus size={14} className="mx-auto mb-2" />{t("addOnThisDay")}</span></button>}</div></div>; })}</div></div>
          </>
        ) : (
          <div className="mt-6">
            <div data-calendar-month className="grid grid-cols-7 gap-1 sm:gap-2">{weekDays.map((day) => <div key={day.getDay()} className="px-0.5 py-2 text-center text-[9px] font-black uppercase tracking-wide text-[var(--muted)] sm:px-3 sm:text-[10px]">{weekdayFormatter.format(day)}</div>)}{monthDays.map((day) => { const dayAppointments = appointmentsOn(day); const inMonth = isSameMonth(day, anchorDate); const availabilityLabel = dayAppointments.length ? t("appointmentsCount", { count: dayAppointments.length }) : t("availableDay"); return <button type="button" key={day.toISOString()} aria-label={inMonth ? `${dayFormatter.format(day)}: ${availabilityLabel}` : dayFormatter.format(day)} onClick={() => { setAnchorDate(day); setMode("week"); }} className={cn("focus-ring min-h-16 min-w-0 rounded-xl border p-1 text-left transition-colors sm:min-h-28 sm:rounded-2xl sm:p-3", inMonth ? "border-black/[.07] bg-[#f7f6f1] hover:border-[var(--violet)]/30" : "border-transparent bg-black/[.025] text-black/30", dayAppointments.length && inMonth && "bg-[var(--acid)]/30")}><span className={cn("mx-auto grid size-7 place-items-center rounded-full text-[10px] font-black sm:mx-0 sm:size-8 sm:text-xs", isSameDay(day, DEMO_TODAY) && "bg-[var(--ink)] text-white")}>{day.getDate()}</span>{inMonth && <span className={cn("mt-1 flex items-center justify-center gap-1 text-[8px] font-black uppercase tracking-wide sm:mt-4 sm:justify-start sm:gap-2 sm:text-[9px]", dayAppointments.length ? "text-[var(--violet)]" : "text-[#39816a]")}><span className={cn("size-1.5 shrink-0 rounded-full sm:size-2", dayAppointments.length ? "bg-[var(--violet)]" : "bg-[#58a48a]")} /><span className="sm:hidden">{dayAppointments.length || ""}</span><span className="hidden sm:inline">{availabilityLabel}</span></span>}{dayAppointments[0] && inMonth && <span className="mt-2 hidden truncate text-[10px] font-bold sm:block">{dayAppointments[0].clientName}</span>}</button>; })}</div>
          </div>
        )}
      </section>

      <NewAppointmentDialog open={createOpen} onOpenChange={setCreateOpen} defaultDate={anchorDate} onCreate={createAppointment} />
      <AppointmentManagerDialog appointment={selectedAppointment} onClose={() => setSelectedAppointment(null)} onSave={saveAppointment} />
    </>
  );
}
