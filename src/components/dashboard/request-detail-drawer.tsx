"use client";

import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowLeft,
  CalendarClock,
  Check,
  CircleDollarSign,
  Clock3,
  ImageIcon,
  MessageCircleQuestion,
  Send,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AvailabilityCalendarPicker } from "@/components/dashboard/availability-calendar-picker";
import { useDemoWorkspace } from "@/components/dashboard/demo-workspace-provider";
import type { RequestActivity, TattooRequest } from "@/lib/domain";
import { cn } from "@/lib/utils";

type ComposerMode = "overview" | "question" | "quote";

type RequestDetailDrawerProps = {
  request: TattooRequest | null;
  onClose: () => void;
  onUpdate: (request: TattooRequest) => void;
  onConfirmDeposit: (request: TattooRequest) => void;
};

const inputClass = "focus-ring mt-2 h-11 w-full rounded-xl border border-[var(--line)] bg-white px-4 text-sm outline-none";

function makeActivity(kind: RequestActivity["kind"], message: string): RequestActivity {
  return { id: globalThis.crypto.randomUUID(), kind, message, createdAt: new Date().toISOString() };
}

function defaultQuestion(request: TattooRequest) {
  const missing = request.copilot.missingFields[0];
  if (request.clientLocale === "es-US") {
    return `Hola ${request.clientName.split(" ")[0]}, gracias por compartir tu idea. Antes de preparar una cotización, quisiera confirmar lo siguiente: ${missing ?? "¿hay algún detalle adicional que deba considerar?"}`;
  }
  return `Hi ${request.clientName.split(" ")[0]}, thanks for sharing your idea. Before I prepare a quote, I’d like to confirm one detail: ${missing ?? "is there anything else I should consider?"}`;
}

function defaultQuoteMessage(request: TattooRequest, estimate: number, deposit: number) {
  if (request.clientLocale === "es-US") {
    return `Hola ${request.clientName.split(" ")[0]}, revisé tu solicitud y puedo ofrecerte este proyecto por un estimado de $${estimate}, con un depósito de $${deposit} para reservar. Elige una de las fechas disponibles en tu portal.`;
  }
  return `Hi ${request.clientName.split(" ")[0]}, I reviewed your request and can offer this project at an estimated $${estimate}, with a $${deposit} deposit to reserve. Choose one of the available times in your portal.`;
}

function formatDate(value: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function statusKey(status: TattooRequest["status"]) {
  if (status === "needs_information") return "needsInformation";
  if (status === "awaiting_deposit") return "awaitingDeposit";
  if (status === "declined") return "declined";
  return status;
}

export function RequestDetailDrawer({ request, onClose, onUpdate, onConfirmDeposit }: RequestDetailDrawerProps) {
  return (
    <Dialog.Root open={Boolean(request)} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm" />
        <Dialog.Content className="fixed inset-y-0 right-0 z-50 w-full max-w-3xl overflow-y-auto bg-[var(--paper)] shadow-2xl focus:outline-none">
          {request && (
            <RequestDetailContent
              key={`${request.id}:${request.status}:${request.activity.length}`}
              request={request}
              onUpdate={onUpdate}
              onConfirmDeposit={onConfirmDeposit}
            />
          )}
          <Dialog.Close aria-label="Close" className="focus-ring fixed right-4 top-4 z-10 grid size-10 place-items-center rounded-full border border-[var(--line)] bg-[var(--paper)] shadow-sm md:right-6 md:top-6">
            <X size={18} />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function RequestDetailContent({ request, onUpdate, onConfirmDeposit }: Omit<RequestDetailDrawerProps, "request" | "onClose"> & { request: TattooRequest }) {
  const t = useTranslations("Dashboard");
  const locale = useLocale();
  const { upsertAppointment } = useDemoWorkspace();
  const [mode, setMode] = useState<ComposerMode>("overview");
  const [sending, setSending] = useState(false);
  const [questionSubject, setQuestionSubject] = useState(request.clientLocale === "es-US" ? "Una pregunta sobre tu solicitud" : "A question about your tattoo request");
  const [questionBody, setQuestionBody] = useState(() => defaultQuestion(request));
  const [estimate, setEstimate] = useState(request.quote?.estimateAmount ?? 600);
  const [deposit, setDeposit] = useState(request.quote?.depositAmount ?? 150);
  const [duration, setDuration] = useState(request.quote?.durationMinutes ?? 180);
  const [selectedSlots, setSelectedSlots] = useState<string[]>(request.quote?.proposedSlots ?? []);
  const [quoteBody, setQuoteBody] = useState(() => defaultQuoteMessage(request, estimate, deposit));

  async function sendMessage(kind: "question" | "quote", subject: string, body: string) {
    setSending(true);
    try {
      const response = await fetch(`/api/requests/${request.id}/email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, subject, body }),
      });
      if (!response.ok) throw new Error("email_failed");

      if (kind === "question") {
        onUpdate({
          ...request,
          status: "needs_information",
          activity: [...request.activity, makeActivity("email", t("questionActivity"))],
        });
        toast.success(t("questionSent"));
      } else {
        const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();
        onUpdate({
          ...request,
          status: "quoted",
          artistEstimate: `$${estimate.toLocaleString("en-US")}`,
          quote: { estimateAmount: estimate, depositAmount: deposit, durationMinutes: duration, proposedSlots: selectedSlots, expiresAt, status: "sent" },
          deposit: { id: `deposit-${request.id}`, expectedAmount: deposit, receivedAmount: 0, currency: "USD", status: "pending" },
          activity: [...request.activity, makeActivity("quote", t("quoteActivity", { count: selectedSlots.length }))],
        });
        toast.success(t("quoteSent"));
      }
      setMode("overview");
    } catch {
      toast.error(t("emailFailed"));
    } finally {
      setSending(false);
    }
  }

  function acceptQuote() {
    if (!request.quote) return;
    const selectedSlot = request.quote.proposedSlots[0];
    const updated: TattooRequest = {
      ...request,
      status: "awaiting_deposit",
      quote: { ...request.quote, selectedSlot, status: "accepted" },
      activity: [...request.activity, makeActivity("client", t("acceptanceActivity", { date: formatDate(selectedSlot, locale) }))],
    };
    onUpdate(updated);
    upsertAppointment({
      id: `hold-${request.id}`,
      clientName: request.clientName,
      clientEmail: request.clientEmail,
      concept: request.concept,
      startsAt: selectedSlot,
      durationMinutes: request.quote.durationMinutes,
      status: "pending",
      source: "project",
      baseAmount: request.quote.estimateAmount,
      depositAmount: request.quote.depositAmount,
      finalAmount: request.quote.estimateAmount,
    });
    toast.success(t("clientAccepted"));
  }

  function declineRequest() {
    onUpdate({ ...request, status: "declined", activity: [...request.activity, makeActivity("email", t("declineActivity"))] });
    toast.success(t("requestDeclined"));
  }

  function simulateReply() {
    onUpdate({ ...request, clientRepliedAt: new Date().toISOString(), activity: [...request.activity, makeActivity("client", t("replyActivity"))] });
    toast.success(t("clientReplyReceived"));
  }

  return (
    <div className="p-5 pb-12 md:p-8 md:pb-14">
      <div className="pr-14">
        <p className="eyebrow text-[var(--violet)]">{t(statusKey(request.status))}</p>
        <Dialog.Title className="mt-3 text-3xl font-extrabold tracking-[-.04em] md:text-4xl">{request.clientName}</Dialog.Title>
        <Dialog.Description className="mt-2 text-sm text-[var(--muted)]">{request.clientEmail} · {request.clientLocale === "es-US" ? "Español" : "English"}</Dialog.Description>
      </div>

      {mode === "overview" ? (
        <>
          <section className="mt-7">
            <div className="flex items-center justify-between"><h2 className="text-sm font-extrabold">{t("referencesTitle")}</h2><span className="text-[10px] font-black uppercase tracking-wide text-[var(--muted)]">{request.referenceCount} {t("references")}</span></div>
            <div className="thin-scrollbar mt-3 flex gap-3 overflow-x-auto pb-2">
              {request.referenceImages.map((src, index) => <div key={src} className="relative aspect-[4/5] w-44 shrink-0 overflow-hidden rounded-2xl border border-black/10 bg-white"><Image src={src} alt={`${t("referenceImage")} ${index + 1}`} fill sizes="176px" className="object-cover" /></div>)}
            </div>
            <p className="mt-2 flex items-center gap-2 text-[10px] leading-4 text-[var(--muted)]"><ImageIcon size={13} />{t("copilotDoesNotSeeImages")}</p>
          </section>

          <section className="mt-6 rounded-3xl border border-black/[.07] bg-white/80 p-5">
            <h2 className="text-sm font-extrabold">{t("briefTitle")}</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><dt className="text-[9px] font-black uppercase tracking-wide text-[var(--muted)]">{t("detailConcept")}</dt><dd className="mt-1 text-sm leading-6">{request.concept}</dd></div>
              <div><dt className="text-[9px] font-black uppercase tracking-wide text-[var(--muted)]">{t("detailPlacement")}</dt><dd className="mt-1 text-sm font-bold">{request.placement}</dd></div>
              <div><dt className="text-[9px] font-black uppercase tracking-wide text-[var(--muted)]">{t("detailSize")}</dt><dd className="mt-1 text-sm font-bold">{request.approximateSize}</dd></div>
              <div><dt className="text-[9px] font-black uppercase tracking-wide text-[var(--muted)]">{t("detailStyle")}</dt><dd className="mt-1 text-sm font-bold">{request.style}</dd></div>
              <div><dt className="text-[9px] font-black uppercase tracking-wide text-[var(--muted)]">{t("artistPrice")}</dt><dd className="mt-1 text-sm font-bold">{request.artistEstimate ?? t("notQuoted")}</dd></div>
            </dl>
          </section>

          <section className="mt-5 rounded-3xl bg-[var(--violet)] p-5 text-white md:p-6">
            <div className="flex items-center justify-between gap-3"><h2 className="flex items-center gap-2 text-sm font-extrabold"><Sparkles size={16} className="text-[var(--acid)]" />{t("copilotAnalysis")}</h2>{request.fitScore && <span className="rounded-full bg-[var(--acid)] px-3 py-1.5 text-xs font-black text-black">{request.fitScore}% {t("fit")}</span>}</div>
            <p className="mt-4 text-sm leading-6 text-white/80">{request.copilot.summary}</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div><p className="text-[9px] font-black uppercase tracking-wide text-white/45">{t("fitReasons")}</p><ul className="mt-2 space-y-2">{request.copilot.fitReasons.map((reason) => <li key={reason} className="flex gap-2 text-xs leading-5"><Check size={13} className="mt-1 shrink-0 text-[var(--acid)]" />{reason}</li>)}</ul></div>
              <div><p className="text-[9px] font-black uppercase tracking-wide text-white/45">{t("missingInformation")}</p>{request.copilot.missingFields.length ? <ul className="mt-2 space-y-2">{request.copilot.missingFields.map((field) => <li key={field} className="flex gap-2 text-xs leading-5"><MessageCircleQuestion size={13} className="mt-1 shrink-0 text-[#ffd972]" />{field}</li>)}</ul> : <p className="mt-2 text-xs text-white/75">{t("noMissingInformation")}</p>}</div>
            </div>
          </section>

          {request.status === "new" && <ActionPanel t={t} onAsk={() => setMode("question")} onQuote={() => setMode("quote")} onDecline={declineRequest} />}
          {request.status === "needs_information" && <section className="mt-5 rounded-3xl border border-[#e5ba4f] bg-[#fff2c9] p-5"><h2 className="font-extrabold">{t("waitingForClient")}</h2><p className="mt-2 text-xs leading-5 text-black/60">{request.clientRepliedAt ? t("clientHasReplied") : t("waitingForClientBody")}</p><div className="mt-4 flex flex-wrap gap-2"><Button size="sm" onClick={() => setMode("quote")}>{t("prepareQuote")}</Button>{!request.clientRepliedAt && <Button size="sm" variant="outline" onClick={simulateReply}>{t("simulateReply")}</Button>}</div></section>}
          {request.status === "quoted" && request.quote && <QuoteSummary request={request} locale={locale} t={t} action={<Button className="w-full sm:w-auto" onClick={acceptQuote}><Check size={16} />{t("simulateAcceptance")}</Button>} />}
          {request.status === "awaiting_deposit" && request.quote && <><QuoteSummary request={request} locale={locale} t={t} /><section className="mt-5 rounded-3xl border border-[#e5ba4f] bg-[#fff2c9] p-5"><div className="flex items-center justify-between"><div><p className="text-[9px] font-black uppercase tracking-wide text-black/50">{t("depositExpected")}</p><p className="mt-1 text-3xl font-extrabold">${request.deposit?.expectedAmount ?? request.quote.depositAmount}</p></div><CircleDollarSign size={28} className="text-[#79601e]" /></div><p className="mt-3 text-xs leading-5 text-black/60">{t("tentativeHoldBody")}</p><Button onClick={() => onConfirmDeposit(request)} className="mt-5 w-full" variant="primary"><Check size={16} />{t("markPaid")}</Button></section></>}
          {request.status === "booked" && <section className="mt-5 rounded-3xl bg-[var(--acid)] p-5"><p className="flex items-center gap-2 font-extrabold"><Check size={18} />{t("appointmentConfirmed")}</p><p className="mt-2 text-xs leading-5 text-black/60">{request.quote?.selectedSlot ? formatDate(request.quote.selectedSlot, locale) : t("depositPaid")}</p></section>}
          {request.status === "declined" && <section className="mt-5 rounded-3xl bg-[#f1ddd8] p-5"><p className="flex items-center gap-2 font-extrabold"><XCircle size={18} />{t("requestDeclined")}</p></section>}

          <ActivityTimeline request={request} locale={locale} t={t} />
        </>
      ) : mode === "question" ? (
        <ComposerHeader title={t("questionTitle")} body={t("questionComposerBody")} backLabel={t("backToRequest")} onBack={() => setMode("overview")}>
          <label className="text-xs font-extrabold">{t("emailSubject")}<input value={questionSubject} onChange={(event) => setQuestionSubject(event.target.value)} className={inputClass} /></label>
          <label className="mt-5 block text-xs font-extrabold">{t("emailMessage")}<textarea value={questionBody} onChange={(event) => setQuestionBody(event.target.value)} className="focus-ring mt-2 min-h-56 w-full resize-y rounded-2xl border border-[var(--line)] bg-white p-4 text-sm leading-6 outline-none" /></label>
          <p className="mt-3 text-[10px] text-[var(--muted)]">{t("emailRecipient", { email: request.clientEmail })}</p>
          <Button disabled={sending || !questionSubject.trim() || !questionBody.trim()} onClick={() => sendMessage("question", questionSubject, questionBody)} className="mt-5 w-full"><Send size={16} />{sending ? t("sendingEmail") : t("sendQuestion")}</Button>
        </ComposerHeader>
      ) : (
        <ComposerHeader title={t("quoteTitle")} body={t("quoteComposerBody")} backLabel={t("backToRequest")} onBack={() => setMode("overview")}>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="text-xs font-extrabold">{t("quotePrice")}<input min="1" type="number" value={estimate} onChange={(event) => setEstimate(Number(event.target.value))} className={inputClass} /></label>
            <label className="text-xs font-extrabold">{t("quoteDeposit")}<input min="0" type="number" value={deposit} onChange={(event) => setDeposit(Number(event.target.value))} className={inputClass} /></label>
            <label className="text-xs font-extrabold">{t("duration")}<select value={duration} onChange={(event) => setDuration(Number(event.target.value))} className={inputClass}>{[60, 90, 120, 180, 240, 360].map((minutes) => <option key={minutes} value={minutes}>{minutes} {t("minutes")}</option>)}</select></label>
          </div>
          <fieldset className="mt-6"><legend className="text-xs font-extrabold">{t("quoteSlots")}</legend><AvailabilityCalendarPicker value={selectedSlots} onChange={setSelectedSlots}/></fieldset>
          <label className="mt-6 block text-xs font-extrabold">{t("emailMessage")}<textarea value={quoteBody} onChange={(event) => setQuoteBody(event.target.value)} className="focus-ring mt-2 min-h-44 w-full resize-y rounded-2xl border border-[var(--line)] bg-white p-4 text-sm leading-6 outline-none" /></label>
          <p className="mt-3 text-[10px] text-[var(--muted)]">{t("emailRecipient", { email: request.clientEmail })}</p>
          <Button disabled={sending || selectedSlots.length === 0 || estimate <= 0 || deposit < 0 || !quoteBody.trim()} onClick={() => sendMessage("quote", request.clientLocale === "es-US" ? "Tu cotización y fechas disponibles" : "Your quote and available times", quoteBody)} className="mt-5 w-full"><Send size={16} />{sending ? t("sendingEmail") : t("sendQuote")}</Button>
        </ComposerHeader>
      )}
    </div>
  );
}

function ActionPanel({ t, onAsk, onQuote, onDecline }: { t: ReturnType<typeof useTranslations<"Dashboard">>; onAsk: () => void; onQuote: () => void; onDecline: () => void }) {
  return <section className="mt-5 rounded-3xl border border-black/[.07] bg-white p-5"><h2 className="font-extrabold">{t("chooseNextAction")}</h2><p className="mt-2 text-xs leading-5 text-[var(--muted)]">{t("chooseNextActionBody")}</p><div className="mt-5 grid gap-2 sm:grid-cols-2"><Button onClick={onAsk} variant="outline"><MessageCircleQuestion size={16} />{t("askMoreInfo")}</Button><Button onClick={onQuote}><CircleDollarSign size={16} />{t("prepareQuote")}</Button><Button onClick={onDecline} variant="ghost" className="text-[#a04437] sm:col-span-2"><XCircle size={16} />{t("declineRequest")}</Button></div></section>;
}

function ComposerHeader({ title, body, backLabel, onBack, children }: { title: string; body: string; backLabel: string; onBack: () => void; children: React.ReactNode }) {
  return <section className="mt-8"><button type="button" onClick={onBack} className="focus-ring inline-flex items-center gap-2 rounded-full text-xs font-extrabold text-[var(--violet)]"><ArrowLeft size={15} />{backLabel}</button><h2 className="mt-6 text-2xl font-extrabold tracking-[-.03em]">{title}</h2><p className="mt-2 text-sm leading-6 text-[var(--muted)]">{body}</p><div className="mt-7 rounded-3xl border border-black/[.07] bg-white/70 p-5 md:p-6">{children}</div></section>;
}

function QuoteSummary({ request, locale, t, action }: { request: TattooRequest; locale: string; t: ReturnType<typeof useTranslations<"Dashboard">>; action?: React.ReactNode }) {
  if (!request.quote) return null;
  return <section className="mt-5 rounded-3xl border border-black/[.07] bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-[9px] font-black uppercase tracking-wide text-[var(--muted)]">{t("quoteSummary")}</p><p className="mt-2 text-3xl font-extrabold">${request.quote.estimateAmount.toLocaleString("en-US")}</p><p className="mt-1 text-xs text-[var(--muted)]">${request.quote.depositAmount} {t("quoteDeposit")} · {request.quote.durationMinutes} {t("minutes")}</p></div><CalendarClock className="text-[var(--violet)]" /></div><div className="mt-5 space-y-2">{request.quote.proposedSlots.map((slot) => <div key={slot} className={cn("flex items-center gap-2 rounded-xl p-3 text-xs font-bold", request.quote?.selectedSlot === slot ? "bg-[#fff2c9]" : "bg-[#f3f2ed]")}><Clock3 size={14} />{formatDate(slot, locale)}{request.quote?.selectedSlot === slot && <span className="ml-auto text-[9px] font-black uppercase">{t("selectedByClient")}</span>}</div>)}</div>{action && <div className="mt-5 flex justify-end">{action}</div>}</section>;
}

function ActivityTimeline({ request, locale, t }: { request: TattooRequest; locale: string; t: ReturnType<typeof useTranslations<"Dashboard">> }) {
  return <section className="mt-7"><h2 className="text-sm font-extrabold">{t("activityTitle")}</h2><ol className="mt-4 space-y-0">{[...request.activity].reverse().map((item, index) => <li key={item.id} className="grid grid-cols-[24px_1fr] gap-3"><span className="relative flex justify-center"><span className="mt-1.5 size-2 rounded-full bg-[var(--violet)]" />{index < request.activity.length - 1 && <span className="absolute bottom-0 top-4 w-px bg-[var(--line)]" />}</span><div className="pb-5"><p className="text-xs font-bold leading-5">{item.message}</p><p className="mt-1 text-[10px] text-[var(--muted)]">{new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(item.createdAt))}</p></div></li>)}</ol></section>;
}
