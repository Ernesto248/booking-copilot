import type { AppLocale } from "@/i18n/routing";

export const requestStatuses = [
  "new",
  "needs_information",
  "ready_for_review",
  "quoted",
  "awaiting_deposit",
  "booked",
  "completed",
  "declined",
  "canceled",
  "archived",
] as const;

export type RequestStatus = (typeof requestStatuses)[number];

export const depositStatuses = [
  "pending",
  "partial",
  "paid",
  "waived",
  "refunded",
] as const;

export type DepositStatus = (typeof depositStatuses)[number];

export type TattooRequest = {
  id: string;
  clientName: string;
  clientEmail: string;
  clientLocale: AppLocale;
  concept: string;
  placement: string;
  style: string;
  approximateSize: string;
  artistEstimate?: string;
  status: RequestStatus;
  createdAt: string;
  seenAt?: string;
  clientRepliedAt?: string;
  fitScore?: number;
  referenceCount: number;
  referenceImages: string[];
  copilot: RequestCopilotInsight;
  quote?: RequestQuote;
  activity: RequestActivity[];
  deposit?: DepositRecord;
};

export type RequestCopilotInsight = {
  summary: string;
  fitReasons: string[];
  missingFields: string[];
  recommendedAction: "ask" | "quote" | "decline";
};

export type RequestQuote = {
  estimateAmount: number;
  depositAmount: number;
  durationMinutes: number;
  proposedSlots: string[];
  selectedSlot?: string;
  expiresAt: string;
  status: "sent" | "accepted" | "expired";
};

export type RequestActivity = {
  id: string;
  kind: "request" | "email" | "quote" | "client" | "deposit" | "booking";
  message: string;
  createdAt: string;
};

export type DepositRecord = {
  id: string;
  expectedAmount: number;
  receivedAmount: number;
  currency: "USD";
  status: DepositStatus;
  method?: "venmo" | "zelle" | "cash_app" | "cash" | "external_card" | "other";
  receivedAt?: string;
  reference?: string;
  note?: string;
  confirmedBy?: string;
  confirmedAt?: string;
};

export type CopilotResult = {
  summary: string;
  fitScore: number;
  fitReasons: string[];
  missingFields: string[];
  suggestedReply: string;
  locale: AppLocale;
};

export type Appointment = {
  id: string;
  clientName: string;
  clientEmail?: string;
  concept: string;
  startsAt: string;
  durationMinutes: number;
  status: "pending" | "confirmed" | "completed" | "canceled" | "no_show";
  source?: "project" | "manual";
  notes?: string;
  baseAmount?: number;
  depositAmount?: number;
  depositPaidAt?: string;
  finalAmount?: number;
  tipAmount?: number;
  discountAmount?: number;
  completedAt?: string;
};

export type Expense = {
  id: string;
  date: string;
  category: "supplies" | "rent" | "marketing" | "travel" | "other";
  description: string;
  amount: number;
};
