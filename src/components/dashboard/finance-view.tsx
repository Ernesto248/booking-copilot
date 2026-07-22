"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ArrowDownRight, ArrowUpRight, CircleDollarSign, Plus, ReceiptText, Trash2, TrendingUp, WalletCards, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useDemoWorkspace } from "@/components/dashboard/demo-workspace-provider";
import { Button } from "@/components/ui/button";
import type { Expense } from "@/lib/domain";
import { cn } from "@/lib/utils";

type DatePreset = "this_month" | "last_month" | "all" | "custom";
type IncomeEvent = { id: string; date: Date; amount: number; kind: "deposit" | "session"; client: string };

const DEMO_NOW = new Date(2026, 6, 22, 12);
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

function presetRange(preset: DatePreset, customStart: string, customEnd: string) {
  if (preset === "last_month") return { start: new Date(2026, 5, 1), end: new Date(2026, 5, 30, 23, 59, 59) };
  if (preset === "all") return { start: new Date(2026, 0, 1), end: new Date(2026, 11, 31, 23, 59, 59) };
  if (preset === "custom") return { start: new Date(`${customStart}T00:00:00`), end: new Date(`${customEnd}T23:59:59`) };
  return { start: new Date(DEMO_NOW.getFullYear(), DEMO_NOW.getMonth(), 1), end: new Date(DEMO_NOW.getFullYear(), DEMO_NOW.getMonth() + 1, 0, 23, 59, 59) };
}

function ExpenseDialog({ open, onOpenChange, onCreate }: { open: boolean; onOpenChange: (open: boolean) => void; onCreate: (expense: Expense) => void }) {
  const t = useTranslations("Dashboard");
  const inputClass = "focus-ring mt-2 h-11 w-full rounded-xl border border-[var(--line)] bg-white px-4 text-sm outline-none";
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onCreate({ id: globalThis.crypto.randomUUID(), date: String(form.get("date")), category: String(form.get("category")) as Expense["category"], description: String(form.get("description")), amount: Number(form.get("amount")) });
  }
  return <Dialog.Root open={open} onOpenChange={onOpenChange}><Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-[70] bg-black/45 backdrop-blur-sm"/><Dialog.Content className="fixed left-1/2 top-1/2 z-[71] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-[2rem] bg-[var(--paper)] p-6 shadow-2xl focus:outline-none md:p-8"><div className="flex items-start justify-between"><div><p className="eyebrow text-[var(--violet)]">{t("expenseEyebrow")}</p><Dialog.Title className="mt-3 text-3xl font-extrabold tracking-[-.04em]">{t("addExpenseTitle")}</Dialog.Title></div><Dialog.Close aria-label={t("cancel")} className="grid size-10 place-items-center rounded-full border border-[var(--line)]"><X size={16}/></Dialog.Close></div><form onSubmit={submit} className="mt-7 grid gap-5 sm:grid-cols-2"><label className="text-xs font-extrabold">{t("expenseDate")}<input required name="date" type="date" defaultValue="2026-07-22" className={inputClass}/></label><label className="text-xs font-extrabold">{t("expenseCategory")}<select name="category" className={inputClass}><option value="supplies">{t("supplies")}</option><option value="rent">{t("rent")}</option><option value="marketing">{t("marketing")}</option><option value="travel">{t("travel")}</option><option value="other">{t("other")}</option></select></label><label className="text-xs font-extrabold sm:col-span-2">{t("expenseDescription")}<input required name="description" className={inputClass}/></label><label className="text-xs font-extrabold sm:col-span-2">{t("expenseAmount")}<input required name="amount" type="number" min="0.01" step="0.01" className={inputClass}/></label><div className="flex justify-end gap-2 sm:col-span-2"><Dialog.Close asChild><Button type="button" variant="ghost">{t("cancel")}</Button></Dialog.Close><Button type="submit"><Plus size={15}/>{t("addExpense")}</Button></div></form></Dialog.Content></Dialog.Portal></Dialog.Root>;
}

export function FinanceView() {
  const t = useTranslations("Dashboard");
  const locale = useLocale();
  const root = useRef<HTMLDivElement>(null);
  const { appointments, expenses, addExpense, removeExpense } = useDemoWorkspace();
  const [preset, setPreset] = useState<DatePreset>("this_month");
  const [customStart, setCustomStart] = useState("2026-07-01");
  const [customEnd, setCustomEnd] = useState("2026-07-31");
  const [expenseOpen, setExpenseOpen] = useState(false);
  const range = presetRange(preset, customStart, customEnd);

  const allIncome = useMemo<IncomeEvent[]>(() => appointments.flatMap((appointment) => {
    const events: IncomeEvent[] = [];
    const deposit = appointment.depositAmount ?? 0;
    if (appointment.depositPaidAt && deposit > 0) events.push({ id: `${appointment.id}-deposit`, date: new Date(appointment.depositPaidAt), amount: deposit, kind: "deposit", client: appointment.clientName });
    if (appointment.status === "completed" && appointment.completedAt) {
      const finalAmount = appointment.finalAmount ?? appointment.baseAmount ?? 0;
      const balance = Math.max(0, finalAmount - (appointment.depositPaidAt ? deposit : 0)) + (appointment.tipAmount ?? 0);
      if (balance > 0) events.push({ id: `${appointment.id}-session`, date: new Date(appointment.completedAt), amount: balance, kind: "session", client: appointment.clientName });
    }
    return events;
  }), [appointments]);
  const income = allIncome.filter((event) => event.date >= range.start && event.date <= range.end);
  const filteredExpenses = expenses.filter((expense) => { const date = new Date(`${expense.date}T12:00:00`); return date >= range.start && date <= range.end; });
  const gross = income.reduce((sum, event) => sum + event.amount, 0);
  const deposits = income.filter((event) => event.kind === "deposit").reduce((sum, event) => sum + event.amount, 0);
  const sessionIncome = income.filter((event) => event.kind === "session").reduce((sum, event) => sum + event.amount, 0);
  const expenseTotal = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const net = gross - expenseTotal;
  const completedCount = appointments.filter((appointment) => appointment.status === "completed" && appointment.completedAt && new Date(appointment.completedAt) >= range.start && new Date(appointment.completedAt) <= range.end).length;
  const averageSession = completedCount ? sessionIncome / completedCount : 0;
  const weekly = [0, 1, 2, 3, 4].map((week) => income.filter((event) => Math.floor((event.date.getDate() - 1) / 7) === week).reduce((sum, event) => sum + event.amount, 0));
  const maxWeek = Math.max(...weekly, 1);
  const categoryTotals = (["supplies", "rent", "marketing", "travel", "other"] as const).map((category) => ({ category, amount: filteredExpenses.filter((expense) => expense.category === category).reduce((sum, expense) => sum + expense.amount, 0) })).filter((item) => item.amount > 0);

  useGSAP(() => {
    if (globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo("[data-finance-kpi]", { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, stagger: 0.05, ease: "power3.out", clearProps: "transform,opacity" });
    gsap.fromTo("[data-finance-bar]:not(.h-full)", { scaleY: 0 }, { scaleY: 1, duration: 0.65, stagger: 0.08, ease: "power3.out", transformOrigin: "bottom" });
    gsap.fromTo("[data-finance-bar].h-full", { scaleX: 0 }, { scaleX: 1, duration: 0.65, stagger: 0.045, ease: "power3.out", transformOrigin: "left center" });
    gsap.fromTo("[data-finance-donut]", { scale: 0.72, rotate: -35, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.6, ease: "back.out(1.4)" });
  }, { scope: root, dependencies: [preset, customStart, customEnd, appointments, expenses], revertOnUpdate: true });

  function createExpense(expense: Expense) {
    addExpense(expense);
    setExpenseOpen(false);
    toast.success(t("expenseAdded"));
  }

  return <div ref={root} data-finance-root><div data-section-header className="flex flex-wrap items-end justify-between gap-5"><div className="max-w-2xl"><p className="eyebrow text-[var(--violet)]">{t("financesEyebrow")}</p><h1 className="mt-3 text-4xl font-extrabold tracking-[-.05em] md:text-5xl">{t("financesTitle")}</h1><p className="mt-2 leading-7 text-[var(--muted)]">{t("financesBody")}</p></div><Button onClick={() => setExpenseOpen(true)}><Plus size={16}/>{t("addExpense")}</Button></div>
    <div className="mt-7 flex flex-wrap items-center gap-2">{(["this_month","last_month","all","custom"] as DatePreset[]).map((value) => <button key={value} type="button" onClick={() => setPreset(value)} aria-pressed={preset === value} className={cn("rounded-full border px-4 py-2 text-xs font-extrabold", preset === value ? "border-[var(--ink)] bg-[var(--ink)] text-white" : "border-[var(--line)] bg-white/70")}>{t(value === "this_month" ? "thisMonth" : value === "last_month" ? "lastMonth" : value === "all" ? "allTime" : "customRange")}</button>)}{preset === "custom" && <div className="flex flex-wrap items-center gap-2"><input aria-label={t("dateFrom")} type="date" value={customStart} onChange={(event) => setCustomStart(event.target.value)} className="h-10 rounded-full border border-[var(--line)] bg-white px-4 text-xs font-bold"/><span className="text-xs text-[var(--muted)]">—</span><input aria-label={t("dateTo")} type="date" value={customEnd} onChange={(event) => setCustomEnd(event.target.value)} className="h-10 rounded-full border border-[var(--line)] bg-white px-4 text-xs font-bold"/></div>}</div>
    <div data-finance-kpis className="mt-5 grid grid-cols-2 gap-3 xl:grid-cols-4">{[["grossIncome",gross,ArrowUpRight,"bg-[var(--acid)]"],["expensesKpi",expenseTotal,ArrowDownRight,"bg-[var(--coral)]"],["netIncome",net,TrendingUp,"bg-[var(--violet)] text-white"],["averageSession",averageSession,CircleDollarSign,"bg-[#a9c9ff]"]].map(([label,value,Icon,color]) => { const KpiIcon = Icon as typeof TrendingUp; return <article data-finance-kpi key={label as string} className="min-w-0 rounded-2xl border border-black/[.07] bg-white/80 p-4 sm:rounded-3xl sm:p-5"><div className="flex items-start justify-between gap-2"><p className="min-w-0 text-[11px] font-extrabold text-[var(--muted)] sm:text-xs">{t(label as string)}</p><span className={cn("grid size-8 shrink-0 place-items-center rounded-full sm:size-9", color as string)}><KpiIcon size={16}/></span></div><p className="mt-5 text-3xl font-extrabold tracking-[-.05em] sm:mt-6 sm:text-4xl">{money.format(value as number)}</p><p className="mt-2 text-[9px] font-bold leading-4 text-[var(--muted)] sm:text-[10px]">{label === "grossIncome" ? t("incomeBreakdown", { deposits: money.format(deposits), sessions: money.format(sessionIncome) }) : t("selectedPeriod")}</p></article>; })}</div>
    <div className="mt-4 grid gap-4 xl:grid-cols-[1.5fr_1fr]"><section className="rounded-3xl border border-black/[.07] bg-white/80 p-5 md:p-6"><div className="flex items-center justify-between"><div><h2 className="font-extrabold">{t("revenueTrend")}</h2><p className="mt-1 text-xs text-[var(--muted)]">{t("revenueTrendBody")}</p></div><TrendingUp size={18} className="text-[var(--violet)]"/></div><div className="mt-8 flex h-64 items-end gap-3 border-b border-[var(--line)] px-2">{weekly.map((amount,index) => <div key={`week-${index}`} className="flex h-full flex-1 flex-col justify-end"><p className="mb-2 text-center text-[9px] font-black">{amount ? money.format(amount) : "—"}</p><div data-finance-bar className="min-h-1 rounded-t-xl bg-gradient-to-t from-[var(--violet)] to-[#a9c9ff]" style={{height:`${Math.max(3,(amount/maxWeek)*88)}%`}}/><p className="py-3 text-center text-[9px] font-black uppercase text-[var(--muted)]">{t("weekShort",{number:index+1})}</p></div>)}</div></section>
      <section className="rounded-3xl bg-[var(--ink)] p-5 text-white md:p-6"><h2 className="font-extrabold">{t("incomeMix")}</h2><p className="mt-1 text-xs text-white/45">{t("incomeMixBody")}</p><div className="mt-7 flex items-center justify-center"><div data-finance-donut className="grid size-52 place-items-center rounded-full" style={{background:`conic-gradient(var(--acid) 0 ${gross ? (deposits/gross)*100 : 0}%, var(--coral) ${gross ? (deposits/gross)*100 : 0}% 100%)`}}><div className="grid size-32 place-items-center rounded-full bg-[var(--ink)] text-center"><div><p className="text-3xl font-extrabold">{money.format(gross)}</p><p className="mt-1 text-[9px] font-black uppercase text-white/40">{t("totalIncome")}</p></div></div></div></div><div className="mt-7 grid grid-cols-2 gap-3"><div className="rounded-2xl bg-white/[.06] p-3"><span className="size-2 rounded-full bg-[var(--acid)]"/><p className="mt-2 text-[10px] text-white/45">{t("depositsIncome")}</p><p className="mt-1 font-extrabold">{money.format(deposits)}</p></div><div className="rounded-2xl bg-white/[.06] p-3"><span className="size-2 rounded-full bg-[var(--coral)]"/><p className="mt-2 text-[10px] text-white/45">{t("sessionIncome")}</p><p className="mt-1 font-extrabold">{money.format(sessionIncome)}</p></div></div></section></div>
    <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_1.4fr]"><section className="rounded-3xl border border-black/[.07] bg-white/80 p-5 md:p-6"><h2 className="font-extrabold">{t("expenseCategories")}</h2><div className="mt-6 space-y-5">{categoryTotals.length ? categoryTotals.map(({category,amount}) => <div key={category}><div className="flex justify-between text-xs font-bold"><span>{t(category)}</span><span>{money.format(amount)}</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-black/[.06]"><div data-finance-bar className="h-full rounded-full bg-[var(--coral)]" style={{width:`${expenseTotal ? (amount/expenseTotal)*100 : 0}%`,transformOrigin:"left"}}/></div></div>) : <p className="text-sm text-[var(--muted)]">{t("noExpenses")}</p>}</div></section>
      <section className="rounded-3xl border border-black/[.07] bg-white/80 p-5 md:p-6"><div className="flex items-center justify-between"><div><h2 className="font-extrabold">{t("expenseList")}</h2><p className="mt-1 text-xs text-[var(--muted)]">{t("expenseListBody")}</p></div><ReceiptText size={18} className="text-[var(--violet)]"/></div><div className="mt-5 divide-y divide-[var(--line)]">{filteredExpenses.map((expense) => <div key={expense.id} className="flex items-center gap-3 py-4"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f3f2ed]"><WalletCards size={15}/></span><div className="min-w-0"><p className="truncate text-xs font-extrabold">{expense.description}</p><p className="mt-1 text-[10px] text-[var(--muted)]">{new Intl.DateTimeFormat(locale,{month:"short",day:"numeric"}).format(new Date(`${expense.date}T12:00:00`))} · {t(expense.category)}</p></div><p className="ml-auto text-sm font-extrabold">{money.format(expense.amount)}</p><button type="button" onClick={() => removeExpense(expense.id)} aria-label={t("deleteExpense")} className="grid size-9 place-items-center rounded-full text-[#a04437] hover:bg-[#f1ddd8]"><Trash2 size={14}/></button></div>)}</div></section></div>
    <ExpenseDialog open={expenseOpen} onOpenChange={setExpenseOpen} onCreate={createExpense}/>
  </div>;
}
