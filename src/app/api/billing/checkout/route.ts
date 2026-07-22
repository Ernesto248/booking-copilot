import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const stripe = getStripe();
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!stripe) return NextResponse.json({ error: "billing_not_configured" }, { status: 503 });
  const body = await request.json().catch(() => ({})) as { interval?: "month" | "year" };
  const price = body.interval === "year" ? process.env.STRIPE_ANNUAL_PRICE_ID : process.env.STRIPE_MONTHLY_PRICE_ID;
  if (!price) return NextResponse.json({ error: "price_not_configured" }, { status: 503 });
  const origin = process.env.NEXT_PUBLIC_APP_URL ?? new URL(request.url).origin;
  const session = await stripe.checkout.sessions.create({ mode: "subscription", customer_email: user.email, line_items: [{ price, quantity: 1 }], subscription_data: { trial_period_days: 30, metadata: { user_id: user.id } }, metadata: { user_id: user.id }, success_url: `${origin}/dashboard?billing=success`, cancel_url: `${origin}/dashboard?billing=canceled`, allow_promotion_codes: true });
  return NextResponse.json({ url: session.url });
}
