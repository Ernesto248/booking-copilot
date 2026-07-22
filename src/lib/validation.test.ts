import { describe, expect, it } from "vitest";
import { bookingRequestSchema, depositUpdateSchema } from "./validation";

describe("booking request validation", () => {
  it("accepts a complete Spanish request and preserves its client locale", () => {
    const result = bookingRequestSchema.parse({ artistSlug: "alex-ink", clientName: "Ana Pérez", clientEmail: "ana@example.com", clientLocale: "es-US", concept: "Quiero unas peonías finas alrededor del brazo.", style: "Línea fina", placement: "Brazo", size: "7 pulgadas", referencePaths: [], acceptedPolicy: true });
    expect(result.clientLocale).toBe("es-US");
    expect(result.clientEmail).toBe("ana@example.com");
  });

  it("rejects an incomplete brief", () => {
    expect(bookingRequestSchema.safeParse({ concept: "small" }).success).toBe(false);
  });
});

describe("manual deposits", () => {
  it("supports an externally confirmed partial payment", () => {
    expect(depositUpdateSchema.parse({ status: "partial", receivedAmount: 60, method: "venmo" })).toMatchObject({ status: "partial", receivedAmount: 60 });
  });
});
