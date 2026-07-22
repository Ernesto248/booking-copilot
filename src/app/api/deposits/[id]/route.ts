import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { depositUpdateSchema } from "@/lib/validation";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = depositUpdateSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "invalid_deposit" }, { status: 400 });
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "service_not_configured" }, { status: 503 });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  if (body.data.status === "paid" || body.data.status === "partial") {
    const { data, error } = await supabase.rpc("confirm_manual_deposit", { p_deposit_id: id, p_received_amount: body.data.receivedAmount, p_method: body.data.method ?? "other", p_reference: body.data.reference, p_note: body.data.note });
    if (error) return NextResponse.json({ error: "deposit_update_failed" }, { status: 400 });
    return NextResponse.json({ deposit: data });
  }

  const { data, error } = await supabase.from("deposit_records").update({ status: body.data.status, received_amount: body.data.receivedAmount, method: body.data.method, reference: body.data.reference, note: body.data.note, confirmed_by: user.id, confirmed_at: new Date().toISOString() }).eq("id", id).select().single();
  if (error) return NextResponse.json({ error: "deposit_update_failed" }, { status: 400 });
  return NextResponse.json({ deposit: data });
}
