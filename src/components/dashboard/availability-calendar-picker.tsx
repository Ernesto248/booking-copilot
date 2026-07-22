"use client";

import { addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, startOfMonth, startOfWeek } from "date-fns";
import { CalendarPlus, ChevronLeft, ChevronRight, Clock3, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { useDemoWorkspace } from "@/components/dashboard/demo-workspace-provider";
import { cn } from "@/lib/utils";

type AvailabilityCalendarPickerProps = {
  value: string[];
  onChange: (slots: string[]) => void;
};

export function AvailabilityCalendarPicker({ value, onChange }: AvailabilityCalendarPickerProps) {
  const t = useTranslations("Dashboard");
  const locale = useLocale();
  const { appointments } = useDemoWorkspace();
  const [month, setMonth] = useState(new Date(2026, 6, 1, 12));
  const [selectedDay, setSelectedDay] = useState(new Date(2026, 6, 30, 12));
  const [time, setTime] = useState("12:00");

  const days = useMemo(() => eachDayOfInterval({
    start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }),
  }), [month]);
  const weekdayFormatter = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
  const monthFormatter = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" });
  const slotFormatter = new Intl.DateTimeFormat(locale, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

  function appointmentsOn(day: Date) {
    return appointments.filter((appointment) => appointment.status !== "canceled" && isSameDay(new Date(appointment.startsAt), day));
  }

  function addSlot() {
    const slot = new Date(`${format(selectedDay, "yyyy-MM-dd")}T${time}:00`).toISOString();
    if (!value.includes(slot)) onChange([...value, slot]);
  }

  return (
    <div className="mt-3 grid gap-4 lg:grid-cols-[1fr_230px]">
      <div className="rounded-2xl border border-[var(--line)] bg-white p-3">
        <div className="flex items-center justify-between gap-3 px-1">
          <button type="button" onClick={() => setMonth((current) => addMonths(current, -1))} aria-label={t("previousMonth")} className="focus-ring grid size-9 place-items-center rounded-full border border-[var(--line)]"><ChevronLeft size={15}/></button>
          <p className="text-sm font-extrabold capitalize">{monthFormatter.format(month)}</p>
          <button type="button" onClick={() => setMonth((current) => addMonths(current, 1))} aria-label={t("nextMonth")} className="focus-ring grid size-9 place-items-center rounded-full border border-[var(--line)]"><ChevronRight size={15}/></button>
        </div>
        <div className="mt-4 grid grid-cols-7 gap-1">{days.slice(0, 7).map((day) => <span key={`weekday-${day.toISOString()}`} className="py-1 text-center text-[9px] font-black uppercase text-[var(--muted)]">{weekdayFormatter.format(day)}</span>)}{days.map((day) => { const count = appointmentsOn(day).length; const selected = isSameDay(day, selectedDay); const inMonth = isSameMonth(day, month); return <button type="button" key={day.toISOString()} onClick={() => setSelectedDay(day)} className={cn("focus-ring relative grid aspect-square place-items-center rounded-xl text-xs font-extrabold transition-colors", !inMonth && "text-black/25", selected ? "bg-[var(--violet)] text-white" : count ? "bg-[#fff2c9] hover:bg-[#ffe99b]" : "hover:bg-black/5")}><span>{day.getDate()}</span>{count > 0 && <span className={cn("absolute bottom-1 size-1.5 rounded-full", selected ? "bg-[var(--acid)]" : "bg-[#c79822]")} />}</button>; })}</div>
        <p className="mt-3 px-1 text-[10px] leading-4 text-[var(--muted)]">{appointmentsOn(selectedDay).length ? t("calendarBusyHint", { count: appointmentsOn(selectedDay).length }) : t("calendarFreeHint")}</p>
      </div>
      <div className="rounded-2xl bg-[#f3f2ed] p-4">
        <p className="text-[10px] font-black uppercase tracking-wide text-[var(--muted)]">{t("selectedDay")}</p>
        <p className="mt-2 text-sm font-extrabold capitalize">{new Intl.DateTimeFormat(locale, { weekday: "long", month: "long", day: "numeric" }).format(selectedDay)}</p>
        <label className="mt-5 block text-xs font-extrabold">{t("appointmentTime")}<input type="time" value={time} onChange={(event) => setTime(event.target.value)} className="focus-ring mt-2 h-11 w-full rounded-xl border border-[var(--line)] bg-white px-3 outline-none" /></label>
        <Button type="button" onClick={addSlot} size="sm" className="mt-4 w-full"><CalendarPlus size={15}/>{t("addTimeOption")}</Button>
        <div className="mt-5 border-t border-black/10 pt-4"><p className="text-[10px] font-black uppercase tracking-wide text-[var(--muted)]">{t("timesToOffer")}</p>{value.length ? <div className="mt-3 space-y-2">{value.map((slot) => <div key={slot} className="flex items-center gap-2 rounded-xl bg-white p-3 text-[10px] font-bold"><Clock3 size={13} className="shrink-0 text-[var(--violet)]"/><span className="min-w-0 flex-1">{slotFormatter.format(new Date(slot))}</span><button type="button" onClick={() => onChange(value.filter((item) => item !== slot))} aria-label={t("removeTimeOption")} className="grid size-7 shrink-0 place-items-center rounded-full hover:bg-black/5"><X size={12}/></button></div>)}</div> : <p className="mt-3 text-[10px] leading-4 text-[var(--muted)]">{t("noTimesSelected")}</p>}</div>
      </div>
    </div>
  );
}
