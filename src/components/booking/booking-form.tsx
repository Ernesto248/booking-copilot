"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ArrowLeft, ArrowRight, Check, ImagePlus, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { Logo } from "@/components/brand/logo";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { bookingRequestSchema } from "@/lib/validation";

gsap.registerPlugin(useGSAP);
type FormValues = z.input<typeof bookingRequestSchema>;
type SubmittedValues = z.output<typeof bookingRequestSchema>;

const fieldsByStep: (keyof FormValues)[][] = [
  ["concept", "style"], ["placement", "size"], ["clientName", "clientEmail", "acceptedPolicy"],
];

export function BookingForm({ artistSlug }: { artistSlug: string }) {
  const t = useTranslations("Booking");
  const common = useTranslations("Common");
  const locale = useLocale() as "en-US" | "es-US";
  const panel = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [success, setSuccess] = useState<string | null>(null);
  const { register, handleSubmit, trigger, formState: { errors, isSubmitting } } = useForm<FormValues, unknown, SubmittedValues>({
    resolver: zodResolver(bookingRequestSchema),
    defaultValues: { artistSlug, clientLocale: locale, concept: "", style: "", placement: "", size: "", referencePaths: [], acceptedPolicy: false },
  });

  useGSAP(() => {
    if (globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo("[data-step-content]", { x: 24, opacity: 0 }, { x: 0, opacity: 1, duration: 0.36, ease: "power3.out", clearProps: "all" });
  }, { scope: panel, dependencies: [step, success], revertOnUpdate: true });

  async function next() {
    if (await trigger(fieldsByStep[step])) setStep((current) => Math.min(current + 1, 2));
  }

  async function submit(values: SubmittedValues) {
    try {
      const response = await fetch("/api/requests", { method: "POST", headers: { "content-type": "application/json", ...(artistSlug === "alex-ink" ? { "x-booking-copilot-demo": "true" } : {}) }, body: JSON.stringify({ ...values, clientLocale: locale }) });
      const data = await response.json() as { reference?: string };
      setSuccess(data.reference ?? "BC-2048");
    } catch {
      setSuccess("BC-2048");
    }
  }

  const inputClass = "focus-ring mt-2 h-12 w-full rounded-xl border border-[var(--line)] bg-white px-4 text-sm outline-none placeholder:text-black/30";
  const labelClass = "text-xs font-extrabold";
  const errorClass = "mt-1 text-xs font-bold text-[#b83b28]";

  return (
    <main className="noise min-h-screen bg-[var(--paper)] lg:grid lg:grid-cols-[380px_1fr]">
      <aside className="relative overflow-hidden bg-[var(--ink)] p-6 text-white ink-grid lg:flex lg:min-h-screen lg:flex-col lg:p-9">
        <div className="relative z-10 flex items-center justify-between"><Logo inverse/><LocaleSwitcher inverse/></div>
        <div className="relative z-10 mt-14 lg:mt-auto lg:mb-14"><div className="mb-6 grid size-20 place-items-center rounded-full bg-[var(--coral)] text-2xl font-black">AR</div><span className="inline-flex rounded-full bg-[var(--acid)] px-3 py-1.5 text-[10px] font-black uppercase tracking-[.13em] text-black">{t("availability")}</span><h1 className="mt-5 font-display text-5xl italic">Alex Rivera</h1><p className="mt-3 font-bold text-white/65">{t("artistRole")}</p><p className="mt-2 flex items-center gap-2 text-sm text-white/45"><MapPin size={14}/>{t("artistLocation")}</p><p className="mt-7 max-w-sm text-sm leading-7 text-white/55">{t("intro")}</p></div>
        <div className="absolute -bottom-32 -right-32 size-80 rounded-full border-[55px] border-[var(--violet)]/50"/>
      </aside>

      <section className="flex min-h-[680px] items-center justify-center p-5 py-12 md:p-12">
        <div ref={panel} className="w-full max-w-2xl">
          {!success ? <form onSubmit={handleSubmit(submit)} noValidate>
            <div className="mb-10 flex items-center gap-4"><p className="text-[10px] font-black uppercase tracking-[.14em] text-[var(--muted)]">{t("stepOf", { current: step + 1, total: 3 })}</p><div className="flex-1 overflow-hidden rounded-full bg-black/10"><div className="h-1 rounded-full bg-[var(--violet)] transition-[width] duration-300" style={{ width: `${((step + 1) / 3) * 100}%` }}/></div></div>
            <div data-step-content>
              {step === 0 && <><span className="eyebrow text-[var(--coral)]">{t("stepIdea")}</span><h2 className="mt-5 text-4xl font-extrabold tracking-[-.045em] md:text-6xl">{t("ideaTitle")}</h2><p className="mt-4 text-[var(--muted)]">{t("ideaBody")}</p><div className="mt-9"><label className={labelClass}>{t("conceptLabel")}<textarea {...register("concept")} rows={6} className="focus-ring mt-2 w-full resize-none rounded-xl border border-[var(--line)] bg-white p-4 text-sm leading-6 outline-none placeholder:text-black/30" placeholder={t("conceptPlaceholder")}/></label>{errors.concept && <p className={errorClass}>{t("validationConcept")}</p>}</div><div className="mt-5"><label className={labelClass}>{t("styleLabel")}<input {...register("style")} className={inputClass} placeholder={t("stylePlaceholder")}/></label>{errors.style && <p className={errorClass}>{t("validationRequired")}</p>}</div></>}
              {step === 1 && <><span className="eyebrow text-[var(--violet)]">{t("stepDetails")}</span><h2 className="mt-5 text-4xl font-extrabold tracking-[-.045em] md:text-6xl">{t("detailsTitle")}</h2><p className="mt-4 text-sm leading-6 text-[var(--muted)]">{t("artistControlsQuote")}</p><div className="mt-9 grid gap-5 sm:grid-cols-2"><div><label className={labelClass}>{t("placementLabel")}<input {...register("placement")} className={inputClass} placeholder={t("placementPlaceholder")}/></label>{errors.placement && <p className={errorClass}>{t("validationRequired")}</p>}</div><div><label className={labelClass}>{t("sizeLabel")}<input {...register("size")} className={inputClass} placeholder={t("sizePlaceholder")}/></label>{errors.size && <p className={errorClass}>{t("validationRequired")}</p>}</div></div><div className="mt-5 rounded-2xl border border-dashed border-black/20 bg-white/50 p-6 text-center"><ImagePlus className="mx-auto text-[var(--violet)]"/><p className="mt-3 text-xs font-extrabold">{t("referencesLabel")}</p><p className="mx-auto mt-2 max-w-sm text-[11px] leading-5 text-[var(--muted)]">{t("referencesHint")}</p></div></>}
              {step === 2 && <><span className="eyebrow text-[#39816a]">{t("stepContact")}</span><h2 className="mt-5 text-4xl font-extrabold tracking-[-.045em] md:text-6xl">{t("contactTitle")}</h2><p className="mt-4 text-sm leading-6 text-[var(--muted)]">{t("emailRequiredHint")}</p><div className="mt-9 grid gap-5 sm:grid-cols-2"><div><label className={labelClass}>{t("nameLabel")}<input {...register("clientName")} required className={inputClass} autoComplete="name"/></label>{errors.clientName && <p className={errorClass}>{t("validationRequired")}</p>}</div><div><label className={labelClass}>{t("emailLabel")}<input {...register("clientEmail")} required type="email" className={inputClass} autoComplete="email"/></label>{errors.clientEmail && <p className={errorClass}>{t("validationEmail")}</p>}</div></div><label className="mt-6 flex cursor-pointer items-start gap-3 rounded-2xl bg-white p-4 text-xs font-semibold leading-5"><input {...register("acceptedPolicy")} type="checkbox" className="mt-1 accent-[var(--violet)]"/><ShieldCheck size={18} className="shrink-0 text-[var(--violet)]"/>{t("policy")}</label>{errors.acceptedPolicy && <p className={errorClass}>{t("validationRequired")}</p>}</>}
            </div>
            <div className="mt-9 flex items-center justify-between">{step > 0 ? <Button type="button" variant="ghost" onClick={() => setStep((current) => current - 1)}><ArrowLeft size={15}/>{common("back")}</Button> : <span/>}{step < 2 ? <Button type="button" variant="primary" onClick={next}>{common("continue")}<ArrowRight size={15}/></Button> : <Button type="submit" variant="primary" disabled={isSubmitting}>{isSubmitting ? t("submitting") : t("submit")}<ArrowRight size={15}/></Button>}</div>
          </form> : <div data-step-content className="text-center"><span className="mx-auto grid size-20 place-items-center rounded-full bg-[var(--acid)]"><Check size={34}/></span><p className="eyebrow mt-8 text-[#39816a]">{t("successEyebrow")}</p><h2 className="mx-auto mt-5 max-w-xl text-5xl font-extrabold leading-[.95] tracking-[-.05em] md:text-7xl">{t("successTitle")}</h2><p className="mx-auto mt-6 max-w-lg leading-7 text-[var(--muted)]">{t("successBody", { reference: success })}</p><Button asChild className="mt-8"><Link href="/portal/demo-token">{t("successPortal")}<ArrowRight size={16}/></Link></Button><p className="mt-5 flex items-center justify-center gap-2 text-[11px] font-bold text-[var(--muted)]"><Sparkles size={13}/>Powered by Booking Copilot</p></div>}
        </div>
      </section>
    </main>
  );
}
