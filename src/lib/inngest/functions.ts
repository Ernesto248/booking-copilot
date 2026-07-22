import { inngest } from "./client";
import { reviewBookingRequest } from "@/lib/ai/booking-copilot";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const reviewRequest = inngest.createFunction({ id: "review-tattoo-request", retries: 3, triggers: [{ event: "booking/request.created" }] }, async ({ event, step }) => {
  const requestId = String(event.data.requestId);
  const safeRequest = await step.run("load-safe-fields", async () => {
    const supabase = createSupabaseAdminClient();
    if (!supabase) throw new Error("Supabase is not configured");
    const { data, error } = await supabase.from("tattoo_requests").select("concept,style,placement,approximate_size,client_locale").eq("id", requestId).single();
    if (error) throw error;
    return { concept: data.concept, style: data.style, placement: data.placement, approximateSize: data.approximate_size, locale: data.client_locale };
  });
  const result = await step.run("structured-copilot-review", () => reviewBookingRequest(safeRequest));
  await step.run("save-review", async () => {
    const supabase = createSupabaseAdminClient();
    if (!supabase) throw new Error("Supabase is not configured");
    const { error } = await supabase.from("copilot_runs").insert({ tattoo_request_id: requestId, status: "completed", model: process.env.OPENAI_MODEL ?? "gpt-5-mini", result, client_locale: result.locale });
    if (error) throw error;
  });
  return { requestId, status: "completed" };
});

export const inngestFunctions = [reviewRequest];
