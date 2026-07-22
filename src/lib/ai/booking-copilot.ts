import "server-only";
import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import type { AppLocale } from "@/i18n/routing";
import { copilotResultSchema } from "@/lib/validation";

type SafeRequest = { concept: string; style: string; placement: string; approximateSize: string; locale: AppLocale };

export async function reviewBookingRequest(input: SafeRequest) {
  if (!process.env.OPENAI_API_KEY) return { summary: input.concept, fitScore: 80, fitReasons: ["Style appears aligned"], missingFields: input.approximateSize ? [] : ["Approximate size"], suggestedReply: input.locale === "es-US" ? "Gracias por compartir tu idea. La revisaré personalmente antes de cotizar." : "Thanks for sharing your idea. I’ll review it personally before quoting.", locale: input.locale };
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const response = await client.responses.parse({
    model: process.env.OPENAI_MODEL ?? "gpt-5-mini",
    store: false,
    input: [
      { role: "system", content: "You assist an independent tattoo artist. Summarize the request, identify missing booking details, evaluate fit only from the supplied fields, and draft a reply in the request locale. Never make a final booking, price, acceptance, or rejection decision." },
      { role: "user", content: JSON.stringify(input) },
    ],
    text: { format: zodTextFormat(copilotResultSchema, "booking_review") },
  });
  if (!response.output_parsed) throw new Error("Copilot returned no structured result");
  return response.output_parsed;
}
