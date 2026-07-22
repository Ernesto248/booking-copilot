alter table public.tattoo_requests
  add column if not exists seen_at timestamptz;

alter table public.quotes
  add column if not exists duration_minutes integer,
  add column if not exists proposed_slots timestamptz[] not null default '{}'::timestamptz[],
  add column if not exists selected_slot timestamptz,
  add column if not exists expires_at timestamptz,
  add column if not exists accepted_at timestamptz;

alter table public.quotes
  drop constraint if exists quotes_duration_minutes_positive,
  add constraint quotes_duration_minutes_positive
    check (duration_minutes is null or duration_minutes > 0),
  drop constraint if exists quotes_selected_slot_was_proposed,
  add constraint quotes_selected_slot_was_proposed
    check (selected_slot is null or selected_slot = any(proposed_slots));

comment on column public.tattoo_requests.seen_at is
  'When the artist first opened the request. Reading does not change workflow status.';

comment on column public.quotes.proposed_slots is
  'Artist-selected appointment options included in the immutable quote snapshot.';

comment on column public.quotes.selected_slot is
  'Tentative appointment slot chosen by the client before manual deposit confirmation.';
