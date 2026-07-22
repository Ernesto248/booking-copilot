import { setRequestLocale } from "next-intl/server";
import { LoginForm } from "@/components/auth/login-form";
import type { AppLocale } from "@/i18n/routing";

export default async function LoginPage({ params }: { params: Promise<{ locale: AppLocale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <LoginForm/>;
}
