import "server-only";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export async function createQuotePdf(input: { locale: "en-US" | "es-US"; clientName: string; reference: string; estimate: number; deposit: number; paymentInstructions: string }) {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([612, 792]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  page.drawRectangle({ x: 0, y: 650, width: 612, height: 142, color: rgb(0.047, 0.051, 0.051) });
  page.drawText("BOOKING COPILOT", { x: 48, y: 740, font: bold, size: 11, color: rgb(0.847, 1, 0.322) });
  page.drawText(input.locale === "es-US" ? "Cotización de tatuaje" : "Tattoo quote", { x: 48, y: 688, font: bold, size: 30, color: rgb(1, 1, 1) });
  page.drawText(`${input.clientName} · ${input.reference}`, { x: 48, y: 620, font, size: 12 });
  page.drawText(`${input.locale === "es-US" ? "Estimado" : "Estimate"}: $${input.estimate}`, { x: 48, y: 560, font: bold, size: 20 });
  page.drawText(`${input.locale === "es-US" ? "Depósito" : "Deposit"}: $${input.deposit}`, { x: 48, y: 525, font: bold, size: 20 });
  page.drawText(input.paymentInstructions, { x: 48, y: 460, font, size: 11, maxWidth: 500, lineHeight: 16 });
  return pdf.save();
}
