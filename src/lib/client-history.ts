import type { AppLocale } from "@/i18n/routing";
import type { Appointment, TattooRequest } from "@/lib/domain";

export type DemoClientHistory = {
  id: string;
  name: string;
  email: string;
  locale: AppLocale;
  requests: TattooRequest[];
  appointments: Appointment[];
};

export function buildDemoClientHistories(requests: TattooRequest[], appointments: Appointment[]): DemoClientHistory[] {
  const clients = new Map<string, DemoClientHistory>();

  for (const request of requests) {
    const email = request.clientEmail.toLowerCase();
    const current = clients.get(email);
    if (current) {
      current.requests.push(request);
      continue;
    }

    clients.set(email, {
      id: request.id,
      name: request.clientName,
      email: request.clientEmail,
      locale: request.clientLocale,
      requests: [request],
      appointments: [],
    });
  }

  for (const appointment of appointments) {
    if (!appointment.clientEmail) continue;
    const email = appointment.clientEmail.toLowerCase();
    const current = clients.get(email);
    if (current) {
      current.appointments.push(appointment);
      continue;
    }

    clients.set(email, {
      id: appointment.id,
      name: appointment.clientName,
      email: appointment.clientEmail,
      locale: "en-US",
      requests: [],
      appointments: [appointment],
    });
  }

  return Array.from(clients.values()).sort((a, b) => a.name.localeCompare(b.name));
}

export function findDemoClientHistory(clientId: string, requests: TattooRequest[], appointments: Appointment[]) {
  return buildDemoClientHistories(requests, appointments).find((client) => client.id === clientId);
}
