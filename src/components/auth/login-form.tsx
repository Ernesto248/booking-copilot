"use client";

import { ArrowRight, Check, Mail, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Logo } from "@/components/brand/logo";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export function LoginForm() {
  const t = useTranslations("Auth");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function signIn(event: React.FormEvent) {
    event.preventDefault();
    setSending(true);
    const supabase = createSupabaseBrowserClient();
    if (supabase) await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: `${globalThis.location.origin}/auth/callback?next=/dashboard` } });
    setSending(false);
    setSent(true);
  }

  return <main className="noise min-h-screen bg-[var(--ink)] p-4 text-white ink-grid"><div className="mx-auto flex min-h-[calc(100vh-2rem)] max-w-6xl flex-col"><header className="flex h-20 items-center justify-between px-2"><Logo inverse/><LocaleSwitcher inverse/></header><div className="grid flex-1 items-center gap-12 py-12 lg:grid-cols-2"><section className="max-w-xl px-3"><span className="eyebrow text-[var(--acid)]">{t("eyebrow")}</span><h1 className="mt-6 text-6xl font-extrabold leading-[.88] tracking-[-.065em] md:text-8xl">{t("title")}</h1><p className="mt-7 max-w-md text-lg leading-8 text-white/55">{t("body")}</p></section><section className="rounded-[2rem] bg-[var(--paper)] p-6 text-black md:p-10">{sent ? <div className="py-10 text-center"><span className="mx-auto grid size-16 place-items-center rounded-full bg-[var(--acid)]"><Check/></span><h2 className="mt-6 text-2xl font-extrabold">{t("sent")}</h2></div> : <form onSubmit={signIn}><span className="grid size-12 place-items-center rounded-full bg-[var(--violet)] text-white"><Mail size={20}/></span><label className="mt-8 block text-xs font-extrabold">{t("email")}<input required value={email} onChange={(event) => setEmail(event.target.value)} type="email" className="focus-ring mt-2 h-13 w-full rounded-xl border border-[var(--line)] bg-white px-4 outline-none" placeholder={t("placeholder")}/></label><Button disabled={sending} className="mt-5 w-full" size="lg">{sending ? t("sending") : t("submit")}<ArrowRight size={16}/></Button></form>}<div className="my-7 h-px bg-[var(--line)]"/><Button asChild variant="outline" className="w-full"><Link href="/dashboard"><Sparkles size={15}/>{t("demo")}</Link></Button><p className="mt-6 text-center text-[10px] leading-5 text-[var(--muted)]">{t("terms")}</p></section></div></div></main>;
}
