"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Check, CircleCheck, Languages, MessageCircle, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

gsap.registerPlugin(ScrollTrigger, useGSAP);

function TattooFlashBackdrop() {
  const strokeProps = {
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 2,
    vectorEffect: "non-scaling-stroke" as const,
  };

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div data-hero-glow className="h-[52rem] w-[52rem] rounded-full bg-[radial-gradient(circle,rgba(143,124,255,.22),rgba(216,255,82,.06)_38%,transparent_68%)] will-change-transform" />
      </div>
      <div className="absolute left-1/2 top-1/2 size-[min(78vw,52rem)] -translate-x-1/2 -translate-y-1/2">
        <div data-hero-ring className="relative size-full rounded-full border border-dashed border-white/10 will-change-transform">
          <span className="absolute left-1/2 top-0 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--acid)]" />
          <span className="absolute bottom-[12%] left-[11%] size-2 rounded-full bg-[var(--coral)]" />
        </div>
      </div>

      <svg data-tattoo-flash viewBox="0 0 180 220" className="absolute -left-10 top-[18%] w-48 -rotate-12 text-[var(--coral)] opacity-[.16] will-change-transform sm:left-[3%] sm:w-56">
        <path {...strokeProps} d="M90 42c-22-25-55 1-34 25-30 2-33 39-5 45-18 23 10 48 31 29 11 29 49 18 45-10 28 4 41-31 16-43 18-20-8-46-32-34 1-28-35-43-53-20Z" />
        <path {...strokeProps} d="M64 75c15-20 43-19 55 3 10 19-2 43-24 47-22 4-43-12-42-34 1-15 12-28 26-33 17-6 36 3 40 20 3 15-8 29-23 30-13 1-24-8-25-21" />
        <path {...strokeProps} d="M88 142c-2 28-13 43-30 58m35-57c10 25 24 37 43 47M70 172c-17-9-31-7-42 4 13 8 27 9 42-4Zm38-5c16-11 31-11 44-2-12 11-27 13-44 2Z" />
      </svg>

      <svg data-tattoo-flash viewBox="0 0 140 250" className="absolute -right-6 top-[13%] w-32 rotate-12 text-[var(--acid)] opacity-[.17] will-change-transform sm:right-[6%] sm:w-40">
        <path {...strokeProps} d="m70 10 22 56-22 112L48 66 70 10Z" />
        <path {...strokeProps} d="M42 68h56M35 77h70M58 178h24v19H58zM42 197h56l-10 17H52l-10-17Z" />
        <path {...strokeProps} d="M70 214v25m-10-13 10 13 10-13" />
      </svg>

      <svg data-tattoo-flash viewBox="0 0 220 180" className="absolute -bottom-8 -right-16 w-72 rotate-6 text-[var(--violet)] opacity-20 will-change-transform sm:bottom-[2%] sm:right-[2%] sm:w-80">
        <path {...strokeProps} d="M24 98c32-56 91-66 121-33 26 29-8 49-35 37-26-12-42 7-27 26 14 18 47 13 67-4 20-17 26-42 13-58" />
        <path {...strokeProps} d="M159 65c5-17 20-26 35-21-1 17-10 29-29 32m29-32 10-8m-44 41-12 11" />
        <path {...strokeProps} d="M37 80 20 64m23 8L35 52m30 2-2-24m17 22 11-21" />
        <circle {...strokeProps} cx="192" cy="54" r="2" />
      </svg>

      <svg data-tattoo-flash viewBox="0 0 180 180" className="absolute -bottom-6 -left-10 w-48 -rotate-6 text-white opacity-[.12] will-change-transform sm:bottom-[5%] sm:left-[7%] sm:w-56">
        <path {...strokeProps} d="M90 151S24 112 24 61c0-37 49-46 66-13 17-33 66-24 66 13 0 51-66 90-66 90Z" />
        <path {...strokeProps} d="m17 98 39-19 16 24 23-62 19 49 49-20" />
        <path {...strokeProps} d="M90 18v14M48 28l8 12m76-12-8 12M30 55l14 4m106-4-14 4" />
      </svg>
    </div>
  );
}

export function LandingExperience() {
  const t = useTranslations("Landing");
  const c = useTranslations("Common");
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        {
          desktop: "(min-width: 768px)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { reduce, desktop } = context.conditions as { reduce: boolean; desktop: boolean };
          if (reduce) {
            gsap.set("[data-reveal], [data-hero]", { opacity: 1, y: 0 });
            return;
          }

          gsap.timeline({ defaults: { ease: "power3.out" } })
            .from("[data-nav]", { y: -18, opacity: 0, duration: 0.45 })
            .from("[data-hero]", { y: 30, opacity: 0, duration: 0.62, stagger: 0.09 }, "-=0.15");

          gsap.utils.toArray<SVGElement>("[data-tattoo-flash]").forEach((flash, index) => {
            gsap.to(flash, {
              y: index % 2 === 0 ? -18 : 18,
              rotate: `+=${index % 2 === 0 ? 5 : -5}`,
              duration: 5.5 + index * 0.8,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
            });
          });
          gsap.to("[data-hero-ring]", { rotate: 360, duration: 48, repeat: -1, ease: "none" });
          gsap.to("[data-hero-glow]", { scale: 1.1, opacity: 0.72, duration: 5.2, repeat: -1, yoyo: true, ease: "sine.inOut" });

          gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((element) => {
            gsap.from(element, {
              scrollTrigger: { trigger: element, start: "top 86%", once: true },
              y: 34,
              opacity: 0,
              duration: 0.65,
              ease: "power3.out",
            });
          });

          if (desktop) {
            gsap.to("[data-chaos-card]", {
              y: (index) => [-24, 18, -12][index] ?? 0,
              rotate: (index) => [-5, 4, -2][index] ?? 0,
              ease: "none",
              scrollTrigger: { trigger: "[data-chaos]", start: "top bottom", end: "bottom top", scrub: 1 },
            });
          }
        },
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <main ref={root} className="noise overflow-hidden">
      <section data-hero-wrap className="relative min-h-[100svh] bg-[var(--ink)] text-[var(--paper)] ink-grid">
        <TattooFlashBackdrop />
        <nav data-nav className="page-shell relative z-10 flex h-16 items-center justify-between md:h-20">
          <Logo inverse />
          <div className="hidden items-center gap-8 text-sm font-bold md:flex">
            <a href="#product" className="focus-ring rounded-sm text-white/70 hover:text-white">{t("navProduct")}</a>
            <a href="#workflow" className="focus-ring rounded-sm text-white/70 hover:text-white">{t("navWorkflow")}</a>
            <a href="#pricing" className="focus-ring rounded-sm text-white/70 hover:text-white">{t("navPricing")}</a>
          </div>
          <div className="flex items-center gap-2">
            <LocaleSwitcher inverse />
            <Button asChild variant="acid" size="sm" className="hidden sm:inline-flex">
              <Link href="/login">{t("navLogin")}</Link>
            </Button>
          </div>
        </nav>

        <div className="page-shell relative z-[1] flex min-h-[calc(100svh-4rem)] items-center justify-center py-16 text-center md:min-h-[calc(100svh-5rem)] md:py-20">
          <div className="mx-auto max-w-5xl">
            <span data-hero className="eyebrow text-[var(--acid)]">{t("badge")}</span>
            <h1 className="mt-7 text-[clamp(3.4rem,14vw,6.5rem)] font-extrabold leading-[.84] tracking-[-.075em] md:text-[clamp(5rem,8.5vw,7.8rem)]">
              <span data-hero className="block">{t("heroTitle")}</span>
              <span data-hero className="font-display block font-normal italic text-[var(--acid)]">{t("heroAccent")}</span>
            </h1>
            <p data-hero className="mx-auto mt-7 max-w-2xl text-base leading-7 text-white/65 md:text-lg md:leading-8">{t("heroBody")}</p>
            <div data-hero className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button asChild variant="acid" size="lg"><Link data-cta="start-trial" href="/login">{c("startTrial")} <ArrowRight size={16} /></Link></Button>
              <Link data-cta="dashboard-demo" href="/dashboard" className="focus-ring inline-flex items-center gap-2 rounded-sm text-sm font-extrabold text-white/70 transition-colors hover:text-white">{c("viewDemo")}<ArrowRight size={14} /></Link>
            </div>
            <p data-hero className="mt-5 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-[.12em] text-white/45"><CircleCheck size={14} className="text-[var(--acid)]" />{c("noCreditCard")}</p>
          </div>
        </div>
      </section>

      <section id="product" className="border-b border-[var(--line)]">
        <div className="page-shell grid divide-y divide-[var(--line)] md:grid-cols-3 md:divide-x md:divide-y-0">
          {[["metricHours","metricHoursLabel"],["metricReplies","metricRepliesLabel"],["metricControl","metricControlLabel"]].map(([value,label]) => (
            <div data-reveal key={value} className="py-9 md:px-9 md:first:pl-0"><p className="font-display text-5xl">{t(value)}</p><p className="mt-2 text-xs font-extrabold uppercase tracking-[.13em] text-[var(--muted)]">{t(label)}</p></div>
          ))}
        </div>
      </section>

      <section data-chaos className="page-shell grid gap-12 py-28 lg:grid-cols-2 lg:items-center">
        <div data-reveal><span className="eyebrow text-[var(--coral)]">{t("problemEyebrow")}</span><h2 className="mt-6 max-w-xl text-5xl font-extrabold leading-[.94] tracking-[-.055em] md:text-7xl">{t("problemTitle")}</h2><p className="mt-7 max-w-lg text-lg leading-8 text-[var(--muted)]">{t("problemBody")}</p></div>
        <div className="relative min-h-[430px] rounded-[2rem] bg-[var(--paper-deep)] p-7">
          <div className="absolute inset-8 rounded-[1.5rem] border border-[var(--line)] bg-white/55" />
          {[t("chaosOne"),t("chaosTwo"),t("chaosThree")].map((message,index) => (
            <div data-chaos-card key={message} className={`absolute flex max-w-[270px] gap-3 rounded-2xl border border-black/10 p-4 shadow-xl ${index === 1 ? "right-7 top-36 bg-[var(--acid)]" : index === 2 ? "bottom-10 left-16 bg-[var(--violet)] text-white" : "left-6 top-12 bg-white"}`}>
              {index === 2 ? <Sparkles size={18} /> : <MessageCircle size={18} />}<p className="text-sm font-bold">{message}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="workflow" className="bg-[var(--ink)] py-28 text-[var(--paper)] ink-grid">
        <div className="page-shell"><div data-reveal className="max-w-3xl"><span className="eyebrow text-[var(--acid)]">{t("workflowEyebrow")}</span><h2 className="mt-6 text-5xl font-extrabold leading-[.95] tracking-[-.05em] md:text-7xl">{t("workflowTitle")}</h2></div>
          <div className="mt-16 grid gap-4 lg:grid-cols-3">
            {[1,2,3].map((number) => <article data-reveal key={number} className="group min-h-[360px] rounded-[1.7rem] border border-white/12 bg-white/[.055] p-7 transition-colors hover:bg-white/[.09]"><p className="text-xs font-black tracking-[.14em] text-[var(--acid)]">{t(`step${["One","Two","Three"][number-1]}`)}</p><div className="mt-16 grid size-14 place-items-center rounded-full border border-white/20 text-xl font-bold group-hover:bg-[var(--acid)] group-hover:text-black">{number}</div><h3 className="mt-7 text-2xl font-extrabold">{t(`step${["One","Two","Three"][number-1]}Title`)}</h3><p className="mt-3 leading-7 text-white/55">{t(`step${["One","Two","Three"][number-1]}Body`)}</p></article>)}
          </div>
        </div>
      </section>

      <section className="page-shell grid gap-14 py-28 lg:grid-cols-[.82fr_1.18fr] lg:items-center">
        <div data-reveal><span className="eyebrow text-[var(--violet)]">{t("copilotEyebrow")}</span><h2 className="mt-6 text-5xl font-extrabold leading-[.95] tracking-[-.055em] md:text-7xl">{t("copilotTitle")}</h2><p className="mt-7 text-lg leading-8 text-[var(--muted)]">{t("copilotBody")}</p></div>
        <div data-reveal className="rounded-[2rem] bg-white p-5 shadow-[0_25px_80px_rgba(12,13,13,.1)] md:p-8">
          <div className="flex items-center gap-3 border-b border-[var(--line)] pb-5"><span className="grid size-10 place-items-center rounded-full bg-[var(--violet)] text-white"><Sparkles size={17} /></span><div><p className="text-xs font-black uppercase tracking-[.13em]">Booking Copilot</p><p className="text-xs text-[var(--muted)]">Review only · No automatic actions</p></div></div>
          <div className="grid gap-4 pt-5 sm:grid-cols-2"><div className="rounded-2xl bg-[var(--paper)] p-5"><p className="text-xs font-black uppercase tracking-wider text-[var(--muted)]">{t("copilotSummary")}</p><p className="mt-3 text-sm leading-6">{t("copilotSummaryText")}</p></div><div className="rounded-2xl bg-[var(--acid)] p-5"><div className="flex justify-between"><p className="text-xs font-black uppercase tracking-wider">{t("copilotFit")}</p><p className="text-2xl font-black">94%</p></div>{["copilotReasonOne","copilotReasonTwo","copilotMissing"].map((key) => <p key={key} className="mt-3 flex gap-2 text-xs font-bold"><Check size={14} />{t(key)}</p>)}</div></div>
          <div className="mt-4 rounded-2xl border border-[var(--line)] p-5"><p className="text-xs font-black uppercase tracking-wider text-[var(--muted)]">{t("copilotDraft")}</p><p className="mt-3 font-display text-xl italic leading-7">“{t("copilotDraftText")}”</p></div>
        </div>
      </section>

      <section className="bg-[var(--violet)] py-24 text-white"><div className="page-shell grid gap-10 lg:grid-cols-2 lg:items-center"><div data-reveal><span className="eyebrow text-[var(--acid)]">{t("bilingualEyebrow")}</span><h2 className="mt-6 text-5xl font-extrabold leading-[.95] tracking-[-.05em] md:text-7xl">{t("bilingualTitle")}</h2><p className="mt-6 max-w-xl text-lg leading-8 text-white/70">{t("bilingualBody")}</p></div><div data-reveal className="relative min-h-72"><div className="absolute left-0 top-2 w-[82%] rotate-[-3deg] rounded-3xl bg-white p-6 text-black shadow-2xl"><p className="mb-8 text-xs font-black text-[var(--muted)]">EN — CLIENT PORTAL</p><p className="font-display text-3xl">{t("bilingualEnglish")}</p></div><div className="absolute bottom-0 right-0 w-[82%] rotate-[3deg] rounded-3xl bg-[var(--acid)] p-6 text-black shadow-2xl"><p className="mb-8 flex items-center gap-2 text-xs font-black"><Languages size={15} />ES — PORTAL DEL CLIENTE</p><p className="font-display text-3xl">{t("bilingualSpanish")}</p></div></div></div></section>

      <section id="pricing" className="page-shell py-28"><div data-reveal className="mx-auto max-w-2xl text-center"><span className="eyebrow text-[var(--coral)]">{t("pricingEyebrow")}</span><h2 className="mt-6 text-5xl font-extrabold tracking-[-.055em] md:text-7xl">{t("pricingTitle")}</h2></div><div data-reveal className="mx-auto mt-14 max-w-3xl rounded-[2rem] bg-white p-6 shadow-[0_25px_80px_rgba(12,13,13,.08)] md:p-10"><div className="flex flex-col gap-7 border-b border-[var(--line)] pb-8 sm:flex-row sm:items-end sm:justify-between"><div><span className="font-display text-7xl">{t("pricingMonthly")}</span><span className="text-[var(--muted)]">{t("pricingPeriod")}</span><p className="mt-2 text-sm font-bold text-[var(--muted)]">{t("pricingAnnual")}</p></div><Button asChild variant="primary" size="lg"><Link href="/login">{c("startTrial")}<ArrowRight size={16}/></Link></Button></div><div className="grid gap-4 pt-8 sm:grid-cols-2">{[1,2,3,4,5].map((i) => <p key={i} className="flex items-center gap-3 text-sm font-bold"><span className="grid size-6 place-items-center rounded-full bg-[var(--acid)]"><Check size={13}/></span>{t(`pricingFeature${["One","Two","Three","Four","Five"][i-1]}`)}</p>)}</div></div></section>

      <section className="px-4 pb-4"><div className="relative overflow-hidden rounded-[2.5rem] bg-[var(--coral)] px-6 py-24 text-center md:py-32"><div className="absolute left-[8%] top-8 size-36 rounded-full border-[24px] border-black/10"/><div className="absolute bottom-[-4rem] right-[8%] size-56 rotate-12 rounded-[3rem] bg-[var(--acid)]"/><div data-reveal className="relative mx-auto max-w-3xl"><h2 className="text-5xl font-extrabold leading-[.9] tracking-[-.06em] md:text-8xl">{t("finalTitle")}</h2><p className="mx-auto mt-6 max-w-xl text-lg font-semibold">{t("finalBody")}</p><Button asChild size="lg" className="mt-8"><Link href="/dashboard">{c("viewDemo")}<ArrowRight size={16}/></Link></Button></div></div></section>
      <footer className="page-shell flex flex-col gap-5 py-10 sm:flex-row sm:items-center sm:justify-between"><Logo/><p className="text-sm text-[var(--muted)]">{t("footerNote")}</p><LocaleSwitcher/></footer>
    </main>
  );
}
