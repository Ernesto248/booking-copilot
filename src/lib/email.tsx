import "server-only";
import { Resend } from "resend";
import { BookingConfirmedEmail } from "@/emails/booking-confirmed";
import { RequestMessageEmail } from "@/emails/request-message";

export async function sendBookingConfirmation(to: string, locale: "en-US" | "es-US") {
  if (!process.env.RESEND_API_KEY) return { id: "demo-email" };
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { data, error } = await resend.emails.send({ from: process.env.RESEND_FROM_EMAIL ?? "Booking Copilot <bookings@example.com>", to, subject: locale === "es-US" ? "Tu cita está confirmada" : "Your appointment is confirmed", react: <BookingConfirmedEmail locale={locale}/> });
  if (error) throw error;
  return data;
}

type SendRequestMessageInput = {
  to: string;
  clientName: string;
  locale: "en-US" | "es-US";
  subject: string;
  body: string;
  reference: string;
  idempotencyKey: string;
};

export async function sendRequestMessage(input: SendRequestMessageInput) {
  if (!process.env.RESEND_API_KEY) return { id: "demo-email" };
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { data, error } = await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL ?? "Booking Copilot <onboarding@resend.dev>",
    to: input.to,
    replyTo: process.env.RESEND_REPLY_TO,
    subject: input.subject,
    react: <RequestMessageEmail clientName={input.clientName} subject={input.subject} body={input.body} reference={input.reference} locale={input.locale} />,
  }, { idempotencyKey: input.idempotencyKey });
  if (error) throw error;
  return data;
}
