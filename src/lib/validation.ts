import { z } from "zod";
import { depositStatuses, requestStatuses } from "./domain";

export const bookingRequestSchema = z.object({
  artistSlug: z.string().min(2).max(80),
  clientName: z.string().trim().min(2).max(100),
  clientEmail: z.string().email(),
  clientLocale: z.enum(["en-US", "es-US"]),
  concept: z.string().trim().min(20).max(3000),
  placement: z.string().trim().min(2).max(120),
  style: z.string().trim().min(2).max(120),
  size: z.string().trim().min(1).max(80),
  referencePaths: z.array(z.string()).max(6).default([]),
  acceptedPolicy: z.boolean().refine((value) => value, "policy_required"),
});

export const depositUpdateSchema = z.object({
  status: z.enum(depositStatuses),
  receivedAmount: z.number().nonnegative(),
  method: z
    .enum(["venmo", "zelle", "cash_app", "cash", "external_card", "other"])
    .optional(),
  reference: z.string().max(120).optional(),
  note: z.string().max(500).optional(),
});

export const copilotInputSchema = z.object({
  requestId: z.string().uuid(),
  locale: z.enum(["en-US", "es-US"]),
});

export const copilotResultSchema = z.object({
  summary: z.string(),
  fitScore: z.number().min(0).max(100),
  fitReasons: z.array(z.string()).max(5),
  missingFields: z.array(z.string()).max(8),
  suggestedReply: z.string(),
  locale: z.enum(["en-US", "es-US"]),
});

export const requestStatusSchema = z.enum(requestStatuses);

export const requestMessageSchema = z.object({
  kind: z.enum(["question", "quote"]),
  subject: z.string().trim().min(3).max(160),
  body: z.string().trim().min(10).max(5000),
});
