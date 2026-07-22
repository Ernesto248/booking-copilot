create policy webhook_events_service_only
on public.webhook_events
for all
to authenticated
using (false)
with check (false);
