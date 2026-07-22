import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  let event: Stripe.Event;
  try { event = stripe.webhooks.constructEvent(await request.text(), request.headers.get("stripe-signature") ?? "", secret); }
  catch { return NextResponse.json({ error: "invalid_signature" }, { status: 400 }); }
  const supabase = createSupabaseAdminClient();
  if (supabase) {
    const { error: duplicate } = await supabase.from("webhook_events").insert({ provider: "stripe", event_id: event.id, event_type: event.type });
    if (duplicate?.code === "23505") return NextResponse.json({ received: true, duplicate: true });
    if (duplicate) return NextResponse.json({ error: "event_storage_failed" }, { status: 500 });
  }
  if (supabase && event.type.startsWith("customer.subscription.")) {
    const subscription = event.data.object as Stripe.Subscription;
    const userId = subscription.metadata.user_id;
    const status = subscription.status === "active" ? "active" : subscription.status === "trialing" ? "trialing" : subscription.status === "past_due" ? "past_due" : "canceled";
    if (userId) await supabase.from("subscriptions").upsert({ artist_id: userId, stripe_customer_id: String(subscription.customer), stripe_subscription_id: subscription.id, status, current_period_end: new Date(subscription.items.data[0]?.current_period_end * 1000).toISOString() }, { onConflict: "stripe_subscription_id" });
  }
  return NextResponse.json({ received: true });
}
