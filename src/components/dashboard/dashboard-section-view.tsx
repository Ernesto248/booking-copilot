"use client";

import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  FileText,
  Languages,
  Mail,
  Pencil,
  Save,
  Search,
  ShieldCheck,
  UserRound,
  WalletCards,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CalendarView } from "@/components/dashboard/calendar-view";
import { ClientHistoryView } from "@/components/dashboard/client-history-view";
import { useDemoWorkspace } from "@/components/dashboard/demo-workspace-provider";
import { FinanceView } from "@/components/dashboard/finance-view";
import { Link } from "@/i18n/navigation";
import { buildDemoClientHistories } from "@/lib/client-history";
import type { DashboardSection } from "@/lib/dashboard-sections";
import type { TattooRequest } from "@/lib/domain";
import { cn } from "@/lib/utils";

type SectionViewProps = {
  section: Exclude<DashboardSection, "overview">;
  requests: TattooRequest[];
  onSelectRequest: (request: TattooRequest) => void;
  clientId?: string;
};

const requestFilters = ["all", "new", "needs_information", "quoted", "awaiting_deposit", "booked"] as const;
type RequestFilter = (typeof requestFilters)[number];

const requestFilterLabels: Record<RequestFilter, string> = {
  all: "filterAll",
  new: "filterNew",
  needs_information: "filterNeedsInfo",
  quoted: "filterQuoted",
  awaiting_deposit: "filterDeposit",
  booked: "filterBooked",
};

function requestStatusLabel(status: TattooRequest["status"]) {
  if (status === "needs_information") return "needsInformation";
  if (status === "ready_for_review") return "readyForReview";
  if (status === "awaiting_deposit") return "awaitingDeposit";
  return status;
}

const templateCopy = {
  "en-US": {
    deposit: "Send the deposit using the instructions below and include your request reference in the note.",
    reply: "Thanks for sharing your idea. I reviewed the details and have one quick question before I prepare a quote.",
    consent: "I confirm that the information provided is accurate and that I have reviewed the studio policies.",
    aftercare: "Keep the tattoo clean, lightly moisturized and protected from direct sun while it heals.",
  },
  "es-US": {
    deposit: "Envía el depósito usando las instrucciones siguientes e incluye la referencia de tu solicitud en la nota.",
    reply: "Gracias por compartir tu idea. Revisé los detalles y tengo una pregunta antes de preparar la cotización.",
    consent: "Confirmo que la información proporcionada es correcta y que revisé las políticas del estudio.",
    aftercare: "Mantén el tatuaje limpio, ligeramente hidratado y protegido del sol directo mientras sana.",
  },
} as const;

function SectionHeader({ eyebrow, title, body, action }: { eyebrow: string; title: string; body: string; action?: React.ReactNode }) {
  return (
    <div data-section-header className="flex flex-wrap items-end justify-between gap-5">
      <div className="max-w-2xl">
        <p className="eyebrow text-[var(--violet)]">{eyebrow}</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-[-.05em] md:text-5xl">{title}</h1>
        <p className="mt-2 leading-7 text-[var(--muted)]">{body}</p>
      </div>
      {action}
    </div>
  );
}

function RequestsView({ requests, onSelectRequest }: Omit<SectionViewProps, "section">) {
  const t = useTranslations("Dashboard");
  const [filter, setFilter] = useState<RequestFilter>("all");
  const filtered = filter === "all" ? requests : requests.filter((request) => request.status === filter);

  return (
    <>
      <SectionHeader eyebrow={t("requestsEyebrow")} title={t("requestsTitle")} body={t("requestsBody")} />
      <div data-request-filters className="mt-7">
        <label className="relative block sm:hidden">
          <span className="sr-only">{t("filterRequests")}</span>
          <select
            aria-label={t("filterRequests")}
            value={filter}
            onChange={(event) => setFilter(event.target.value as RequestFilter)}
            className="focus-ring h-12 w-full appearance-none rounded-2xl border border-[var(--line)] bg-white/80 px-4 pr-11 text-sm font-extrabold outline-none"
          >
            {requestFilters.map((value) => <option key={value} value={value}>{t(requestFilterLabels[value])} ({value === "all" ? requests.length : requests.filter((request) => request.status === value).length})</option>)}
          </select>
          <ChevronDown aria-hidden="true" size={17} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
        </label>
        <div role="group" aria-label={t("filterRequests")} className="hidden flex-wrap gap-2 sm:flex">
          {requestFilters.map((value) => (
            <button
              key={value}
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className={cn("focus-ring rounded-full border px-4 py-2 text-xs font-extrabold", filter === value ? "border-[var(--ink)] bg-[var(--ink)] text-white" : "border-[var(--line)] bg-white/70")}
            >
              {t(requestFilterLabels[value])}
              <span className="ml-2 opacity-55">{value === "all" ? requests.length : requests.filter((request) => request.status === value).length}</span>
            </button>
          ))}
        </div>
      </div>
      <section data-section-panel className="mt-3 overflow-hidden rounded-3xl border border-black/[.07] bg-white/80">
        <div className="hidden grid-cols-[1.2fr_1fr_.7fr_.7fr_auto] gap-4 border-b border-[var(--line)] px-6 py-4 text-[10px] font-black uppercase tracking-[.12em] text-[var(--muted)] md:grid">
          <span>{t("navClients")}</span><span>{t("detailConcept")}</span><span>{t("artistPrice")}</span><span>{t("requestStatus")}</span><span />
        </div>
        <div className="divide-y divide-[var(--line)]">
          {filtered.map((request) => (
            <button key={request.id} onClick={() => onSelectRequest(request)} className="focus-ring grid w-full gap-3 px-4 py-5 text-left transition-colors hover:bg-black/[.025] md:grid-cols-[1.2fr_1fr_.7fr_.7fr_auto] md:items-center md:gap-4 md:px-6">
              <span className="flex items-center gap-3"><span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-[var(--acid)] text-xs font-black">{request.clientName.split(" ").map((part) => part[0]).join("")}{!request.seenAt && <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-white bg-[var(--coral)]" />}</span><span><span className="block text-sm font-extrabold">{request.clientName}</span><span className="mt-1 block text-[11px] text-[var(--muted)]">{request.clientEmail}</span></span></span>
              <span className="line-clamp-2 text-xs leading-5 text-[var(--muted)]">{request.concept}</span>
              <span className={cn("text-sm font-extrabold", !request.artistEstimate && "text-[var(--muted)]")}>{request.artistEstimate ?? t("notQuoted")}</span>
              <span className="w-fit rounded-full bg-[#f0eee7] px-3 py-1.5 text-[10px] font-black uppercase tracking-wide">{t(requestStatusLabel(request.status))}</span>
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[var(--violet)]">{t("openRequest")}<ChevronRight size={14} /></span>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

function ClientsView({ requests }: Pick<SectionViewProps, "requests">) {
  const t = useTranslations("Dashboard");
  const { appointments } = useDemoWorkspace();
  const [query, setQuery] = useState("");
  const clients = useMemo(() => buildDemoClientHistories(requests, appointments).filter((client) => `${client.name} ${client.email}`.toLowerCase().includes(query.toLowerCase())), [appointments, query, requests]);

  return (
    <>
      <SectionHeader eyebrow={t("clientsEyebrow")} title={t("clientsTitle")} body={t("clientsBody")} action={<label className="flex h-11 min-w-64 items-center gap-2 rounded-full border border-[var(--line)] bg-white px-4"><Search size={15} className="text-[var(--muted)]" /><span className="sr-only">{t("searchClients")}</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("searchClients")} className="min-w-0 flex-1 bg-transparent text-sm outline-none" /></label>} />
      <div data-section-panel className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {clients.map((client, index) => { const latestConcept = client.requests[0]?.concept ?? client.appointments[0]?.concept ?? t("noClientHistory"); return <article key={client.id} className="rounded-3xl border border-black/[.07] bg-white/80 p-5"><div className="flex items-start gap-3"><span className={cn("grid size-12 shrink-0 place-items-center rounded-full text-sm font-black", index % 2 ? "bg-[var(--violet)] text-white" : "bg-[var(--acid)]")}>{client.name.split(" ").map((part) => part[0]).join("")}</span><div className="min-w-0"><h2 className="truncate font-extrabold">{client.name}</h2><p className="mt-1 truncate text-xs text-[var(--muted)]">{client.email}</p></div><span className="ml-auto shrink-0 rounded-full bg-[#f0eee7] px-2 py-1 text-[9px] font-black uppercase">{client.locale === "es-US" ? "ES" : "EN"}</span></div><dl className="mt-6 grid grid-cols-2 gap-3"><div className="rounded-2xl bg-[#f3f2ed] p-3"><dt className="text-[9px] font-black uppercase text-[var(--muted)]">{t("requestsCount")}</dt><dd className="mt-2 text-xl font-extrabold">{client.requests.length}</dd></div><div className="rounded-2xl bg-[#f3f2ed] p-3"><dt className="text-[9px] font-black uppercase text-[var(--muted)]">{t("clientAppointments")}</dt><dd className="mt-2 text-xl font-extrabold">{client.appointments.length}</dd></div></dl><p className="mt-5 line-clamp-2 text-xs leading-5 text-[var(--muted)]">{latestConcept}</p><Button asChild variant="outline" size="sm" className="mt-5 w-full"><Link href={`/dashboard/clients/${client.id}`}><UserRound size={14} />{t("openClient")}</Link></Button></article>; })}
      </div>
    </>
  );
}

function TemplatesView() {
  const t = useTranslations("Dashboard");
  const [templateLocale, setTemplateLocale] = useState<"en-US" | "es-US">("en-US");
  const [editing, setEditing] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const templates = [
    ["deposit", "templateDeposit", WalletCards],
    ["reply", "templateReply", Mail],
    ["consent", "templateConsent", ShieldCheck],
    ["aftercare", "templateAftercare", FileText],
  ] as const;

  function saveTemplate(id: string) {
    setEditing(null);
    toast.success(t("templateSaved"), { id: `template-${id}` });
  }

  return (
    <>
      <SectionHeader eyebrow={t("templatesEyebrow")} title={t("templatesTitle")} body={t("templatesBody")} action={<div className="flex rounded-full border border-[var(--line)] bg-white p-1"><button onClick={() => setTemplateLocale("en-US")} className={cn("rounded-full px-4 py-2 text-xs font-extrabold", templateLocale === "en-US" && "bg-[var(--ink)] text-white")}>EN</button><button onClick={() => setTemplateLocale("es-US")} className={cn("rounded-full px-4 py-2 text-xs font-extrabold", templateLocale === "es-US" && "bg-[var(--ink)] text-white")}>ES</button></div>} />
      <div data-section-panel className="mt-8 grid gap-4 lg:grid-cols-2">
        {templates.map(([id, label, Icon]) => {
          const key = `${templateLocale}:${id}`;
          const value = drafts[key] ?? templateCopy[templateLocale][id];
          const needsReview = templateLocale === "es-US" && id === "consent";
          return <article key={id} className="rounded-3xl border border-black/[.07] bg-white/80 p-5 md:p-6"><div className="flex items-start gap-3"><span className="grid size-11 place-items-center rounded-full bg-[var(--acid)]"><Icon size={17} /></span><div><h2 className="font-extrabold">{t(label)}</h2><p className={cn("mt-1 text-[10px] font-black uppercase tracking-wide", needsReview ? "text-[#b86b20]" : "text-[#39816a]")}>{needsReview ? t("templateNeedsReview") : t("templateActive")}</p></div><Languages size={16} className="ml-auto text-[var(--muted)]" /></div>{editing === key ? <textarea value={value} onChange={(event) => setDrafts((current) => ({ ...current, [key]: event.target.value }))} className="focus-ring mt-5 min-h-32 w-full resize-none rounded-2xl border border-[var(--line)] bg-[#f8f7f2] p-4 text-sm leading-6 outline-none" /> : <p className="mt-5 min-h-24 rounded-2xl bg-[#f3f2ed] p-4 text-sm leading-6 text-[var(--muted)]">{value}</p>}<div className="mt-5 flex justify-end gap-2">{editing === key ? <><Button variant="ghost" size="sm" onClick={() => setEditing(null)}>{t("cancel")}</Button><Button size="sm" onClick={() => saveTemplate(id)}><Save size={14} />{t("saveTemplate")}</Button></> : <Button variant="outline" size="sm" onClick={() => setEditing(key)}><Pencil size={14} />{t("editTemplate")}</Button>}</div></article>;
        })}
      </div>
    </>
  );
}

function SettingsView() {
  const t = useTranslations("Dashboard");
  const [acceptCustom, setAcceptCustom] = useState(true);
  const [emailReminders, setEmailReminders] = useState(true);

  return (
    <>
      <SectionHeader eyebrow={t("settingsEyebrow")} title={t("settingsTitle")} body={t("settingsBody")} />
      <form data-section-panel onSubmit={(event) => { event.preventDefault(); toast.success(t("settingsSaved")); }} className="mt-8 grid gap-4 min-[1180px]:grid-cols-2">
        <section className="rounded-3xl border border-black/[.07] bg-white/80 p-5 md:p-6"><div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-full bg-[var(--violet)] text-white"><UserRound size={17} /></span><h2 className="font-extrabold">{t("profileTitle")}</h2></div><div className="mt-6 grid gap-5"><label className="text-xs font-extrabold">{t("displayName")}<input defaultValue="Alex Rivera" className="focus-ring mt-2 h-11 w-full rounded-xl border border-[var(--line)] bg-white px-4 text-sm outline-none" /></label><label className="text-xs font-extrabold">{t("studioLocation")}<input defaultValue="Brooklyn, New York" className="focus-ring mt-2 h-11 w-full rounded-xl border border-[var(--line)] bg-white px-4 text-sm outline-none" /></label></div></section>
        <section className="rounded-3xl border border-black/[.07] bg-white/80 p-5 md:p-6"><div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-full bg-[var(--acid)]"><CalendarDays size={17} /></span><h2 className="font-extrabold">{t("bookingRules")}</h2></div><label className="mt-6 block text-xs font-extrabold">{t("minimumBudget")}<input defaultValue="$300" className="focus-ring mt-2 h-11 w-full rounded-xl border border-[var(--line)] bg-white px-4 text-sm outline-none" /></label><div className="mt-5 space-y-3"><button type="button" aria-pressed={acceptCustom} onClick={() => setAcceptCustom((value) => !value)} className="flex w-full items-center gap-3 rounded-2xl bg-[#f3f2ed] p-4 text-left"><span className={cn("relative h-6 w-11 rounded-full transition-colors", acceptCustom ? "bg-[var(--violet)]" : "bg-black/15")}><span className={cn("absolute top-1 size-4 rounded-full bg-white transition-transform", acceptCustom ? "translate-x-6" : "translate-x-1")} /></span><span><span className="block text-xs font-extrabold">{t("acceptCustom")}</span><span className="mt-1 block text-[10px] text-[var(--muted)]">{t("acceptCustomHint")}</span></span></button><button type="button" aria-pressed={emailReminders} onClick={() => setEmailReminders((value) => !value)} className="flex w-full items-center gap-3 rounded-2xl bg-[#f3f2ed] p-4 text-left"><span className={cn("relative h-6 w-11 rounded-full transition-colors", emailReminders ? "bg-[var(--violet)]" : "bg-black/15")}><span className={cn("absolute top-1 size-4 rounded-full bg-white transition-transform", emailReminders ? "translate-x-6" : "translate-x-1")} /></span><span><span className="block text-xs font-extrabold">{t("emailReminders")}</span><span className="mt-1 block text-[10px] text-[var(--muted)]">{t("emailRemindersHint")}</span></span></button></div></section>
        <section className="rounded-3xl border border-black/[.07] bg-white/80 p-5 md:p-6 min-[1180px]:col-span-2"><div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-full bg-[#ffd972]"><WalletCards size={17} /></span><div><h2 className="font-extrabold">{t("paymentInstructions")}</h2><p className="mt-1 text-xs text-[var(--muted)]">{t("paymentInstructionsHint")}</p></div></div><textarea defaultValue={t("paymentInstructionsExample")} className="focus-ring mt-6 min-h-28 w-full resize-none rounded-2xl border border-[var(--line)] bg-white p-4 text-sm leading-6 outline-none" /></section>
        <div className="flex justify-end min-[1180px]:col-span-2"><Button type="submit" size="lg"><Check size={16} />{t("saveSettings")}</Button></div>
      </form>
    </>
  );
}

export function DashboardSectionView({ section, requests, onSelectRequest, clientId }: SectionViewProps) {
  if (section === "requests") return <RequestsView requests={requests} onSelectRequest={onSelectRequest} />;
  if (section === "calendar") return <CalendarView />;
  if (section === "finances") return <FinanceView />;
  if (section === "clients") return clientId ? <ClientHistoryView clientId={clientId} /> : <ClientsView requests={requests} />;
  if (section === "templates") return <TemplatesView />;
  return <SettingsView />;
}
