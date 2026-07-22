"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { CheckCircle2, CircleDollarSign, Save, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { Appointment } from "@/lib/domain";

type AppointmentManagerDialogProps = {
  appointment: Appointment | null;
  onClose: () => void;
  onSave: (appointment: Appointment) => void;
};

const inputClass = "focus-ring mt-2 h-11 w-full rounded-xl border border-[var(--line)] bg-white px-4 text-sm outline-none";

function localDateTime(iso: string) {
  const date = new Date(iso);
  const pad = (value: number) => String(value).padStart(2, "0");
  return { date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`, time: `${pad(date.getHours())}:${pad(date.getMinutes())}` };
}

export function AppointmentManagerDialog({ appointment, onClose, onSave }: AppointmentManagerDialogProps) {
  const t = useTranslations("Dashboard");
  if (!appointment) return null;
  const local = localDateTime(appointment.startsAt);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!appointment) return;
    const form = new FormData(event.currentTarget);
    const status = String(form.get("status")) as Appointment["status"];
    const startsAt = new Date(`${String(form.get("date"))}T${String(form.get("time"))}:00`).toISOString();
    const depositPaid = form.get("depositPaid") === "on";
    onSave({
      ...appointment,
      clientName: String(form.get("clientName")),
      clientEmail: String(form.get("clientEmail")),
      concept: String(form.get("concept")),
      startsAt,
      durationMinutes: Number(form.get("duration")),
      status,
      baseAmount: Number(form.get("baseAmount")) || 0,
      depositAmount: Number(form.get("depositAmount")) || 0,
      depositPaidAt: depositPaid ? appointment.depositPaidAt ?? new Date().toISOString() : undefined,
      discountAmount: Number(form.get("discountAmount")) || 0,
      tipAmount: Number(form.get("tipAmount")) || 0,
      finalAmount: Number(form.get("finalAmount")) || 0,
      completedAt: status === "completed" ? appointment.completedAt ?? new Date().toISOString() : undefined,
      notes: String(form.get("notes") ?? ""),
    });
  }

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-black/45 backdrop-blur-sm" />
        <Dialog.Content className="fixed inset-y-0 right-0 z-[71] w-full max-w-2xl overflow-y-auto bg-[var(--paper)] p-5 shadow-2xl focus:outline-none md:p-8">
          <div className="flex items-start justify-between gap-4"><div><p className="eyebrow text-[var(--violet)]">{t("manageAppointment")}</p><Dialog.Title className="mt-3 text-3xl font-extrabold tracking-[-.04em]">{appointment.clientName}</Dialog.Title><Dialog.Description className="mt-2 text-sm text-[var(--muted)]">{t("manageAppointmentBody")}</Dialog.Description></div><Dialog.Close aria-label={t("cancel")} className="grid size-10 shrink-0 place-items-center rounded-full border border-[var(--line)]"><X size={17}/></Dialog.Close></div>
          <form onSubmit={submit} className="mt-7 grid gap-5 sm:grid-cols-2">
            <label className="text-xs font-extrabold">{t("clientName")}<input required name="clientName" defaultValue={appointment.clientName} className={inputClass}/></label>
            <label className="text-xs font-extrabold">{t("clientEmail")}<input name="clientEmail" type="email" defaultValue={appointment.clientEmail} className={inputClass}/></label>
            <label className="text-xs font-extrabold sm:col-span-2">{t("appointmentReason")}<input required name="concept" defaultValue={appointment.concept} className={inputClass}/></label>
            <label className="text-xs font-extrabold">{t("appointmentDate")}<input required name="date" type="date" defaultValue={local.date} className={inputClass}/></label>
            <label className="text-xs font-extrabold">{t("appointmentTime")}<input required name="time" type="time" defaultValue={local.time} className={inputClass}/></label>
            <label className="text-xs font-extrabold">{t("duration")}<select name="duration" defaultValue={appointment.durationMinutes} className={inputClass}>{[30,60,90,120,180,240,300,360].map((minutes) => <option key={minutes} value={minutes}>{minutes} {t("minutes")}</option>)}</select></label>
            <label className="text-xs font-extrabold">{t("appointmentStatus")}<select name="status" defaultValue={appointment.status} className={inputClass}><option value="pending">{t("pending")}</option><option value="confirmed">{t("confirmed")}</option><option value="completed">{t("completed")}</option><option value="canceled">{t("canceled")}</option><option value="no_show">{t("noShow")}</option></select></label>

            <section className="rounded-3xl border border-[var(--line)] bg-white/70 p-5 sm:col-span-2"><h3 className="flex items-center gap-2 text-sm font-extrabold"><CircleDollarSign size={17} className="text-[#39816a]"/>{t("appointmentMoney")}</h3><p className="mt-2 text-[11px] leading-5 text-[var(--muted)]">{t("appointmentMoneyBody")}</p><div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-extrabold">{t("basePrice")}<input name="baseAmount" type="number" min="0" step="1" defaultValue={appointment.baseAmount ?? 0} className={inputClass}/></label>
              <label className="text-xs font-extrabold">{t("depositAmount")}<input name="depositAmount" type="number" min="0" step="1" defaultValue={appointment.depositAmount ?? 0} className={inputClass}/></label>
              <label className="text-xs font-extrabold">{t("discountAmount")}<input name="discountAmount" type="number" min="0" step="1" defaultValue={appointment.discountAmount ?? 0} className={inputClass}/></label>
              <label className="text-xs font-extrabold">{t("tipAmount")}<input name="tipAmount" type="number" min="0" step="1" defaultValue={appointment.tipAmount ?? 0} className={inputClass}/></label>
              <label className="text-xs font-extrabold sm:col-span-2">{t("finalAmount")}<input name="finalAmount" type="number" min="0" step="1" defaultValue={appointment.finalAmount ?? appointment.baseAmount ?? 0} className={inputClass}/></label>
            </div><label className="mt-5 flex cursor-pointer items-center gap-3 rounded-2xl bg-[#f3f2ed] p-4 text-xs font-extrabold"><input name="depositPaid" type="checkbox" defaultChecked={Boolean(appointment.depositPaidAt)} className="accent-[var(--violet)]"/><CheckCircle2 size={17} className="text-[var(--violet)]"/>{t("depositReceived")}</label></section>

            <label className="text-xs font-extrabold sm:col-span-2">{t("internalNotes")}<textarea name="notes" rows={4} defaultValue={appointment.notes} className="focus-ring mt-2 w-full resize-none rounded-xl border border-[var(--line)] bg-white p-4 text-sm outline-none"/></label>
            <div className="flex justify-end gap-2 sm:col-span-2"><Button type="button" variant="ghost" onClick={onClose}>{t("cancel")}</Button><Button type="submit"><Save size={15}/>{t("saveAppointment")}</Button></div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
