import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { inngest } from "@/lib/inngest/client";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { bookingRequestSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const parsed = bookingRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_request", fields: parsed.error.flatten().fieldErrors }, { status: 400 });

  const reference = `BC-${Math.floor(1000 + Math.random() * 9000)}`;
  if (request.headers.get("x-booking-copilot-demo") === "true" && parsed.data.artistSlug === "alex-ink") {
    return NextResponse.json({ reference, demo: true }, { status: 201 });
  }
  const supabase = createSupabaseAdminClient();
  if (supabase) {
    const { data: artist } = await supabase.from("artists").select("id").eq("slug", parsed.data.artistSlug).maybeSingle();
    if (artist) {
      const requestId = randomUUID();
      const { data: client, error: clientError } = await supabase.from("clients").upsert({ artist_id: artist.id, name: parsed.data.clientName, email: parsed.data.clientEmail, preferred_locale: parsed.data.clientLocale }, { onConflict: "artist_id,email" }).select("id").single();
      if (clientError || !client) return NextResponse.json({ error: "storage_failed" }, { status: 500 });
      const { error } = await supabase.from("tattoo_requests").insert({ id: requestId, artist_id: artist.id, client_id: client.id, public_reference: reference, client_locale: parsed.data.clientLocale, concept: parsed.data.concept, style: parsed.data.style, placement: parsed.data.placement, approximate_size: parsed.data.size, status: "new" });
      if (error) return NextResponse.json({ error: "storage_failed" }, { status: 500 });
      if (process.env.INNGEST_EVENT_KEY) await inngest.send({ name: "booking/request.created", data: { requestId } });
    }
  }
  return NextResponse.json({ reference }, { status: 201 });
}
