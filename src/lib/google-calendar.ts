import "server-only";

export async function createGoogleCalendarEvent(accessToken: string, input: { summary: string; description: string; startsAt: string; endsAt: string; timeZone: string; eventKey: string }) {
  const response = await fetch("https://www.googleapis.com/calendar/v3/calendars/primary/events", { method: "POST", headers: { authorization: `Bearer ${accessToken}`, "content-type": "application/json" }, body: JSON.stringify({ summary: input.summary, description: input.description, start: { dateTime: input.startsAt, timeZone: input.timeZone }, end: { dateTime: input.endsAt, timeZone: input.timeZone }, extendedProperties: { private: { bookingCopilotId: input.eventKey } } }) });
  if (!response.ok) throw new Error(`Google Calendar failed: ${response.status}`);
  return response.json() as Promise<{ id: string; htmlLink: string }>;
}
