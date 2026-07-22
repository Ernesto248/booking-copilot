import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { sendRequestMessage } from "@/lib/email";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requestMessageSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const parsed = requestMessageSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_message" }, { status: 400 });

  // Interactive demo requests must never deliver real email.
  if (id.startsWith("req_")) return NextResponse.json({ id: "demo-email", demo: true }, { status: 202 });

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "service_not_configured" }, { status: 503 });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { data: tattooRequest } = await supabase.from("tattoo_requests").select("artist_id,client_id,client_locale,public_reference").eq("id", id).eq("artist_id", user.id).maybeSingle();
  if (!tattooRequest) return NextResponse.json({ error: "request_not_found" }, { status: 404 });
  const { data: client } = await supabase.from("clients").select("name,email").eq("id", tattooRequest.client_id).eq("artist_id", user.id).maybeSingle();
  if (!client) return NextResponse.json({ error: "client_not_found" }, { status: 404 });

  const digest = createHash("sha256").update(`${id}:${parsed.data.kind}:${parsed.data.subject}:${parsed.data.body}`).digest("hex").slice(0, 32);
  const email = await sendRequestMessage({
    to: client.email,
    clientName: client.name,
    locale: tattooRequest.client_locale,
    subject: parsed.data.subject,
    body: parsed.data.body,
    reference: tattooRequest.public_reference,
    idempotencyKey: `request-${id}-${digest}`,
  });

  const nextStatus = parsed.data.kind === "question" ? "needs_information" : "quoted";
  await supabase.from("tattoo_requests").update({ status: nextStatus }).eq("id", id).eq("artist_id", user.id);
  await supabase.from("email_events").insert({ artist_id: user.id, client_locale: tattooRequest.client_locale, kind: parsed.data.kind, provider_id: email?.id ?? null, status: "sent" });
  return NextResponse.json({ id: email?.id });
}
