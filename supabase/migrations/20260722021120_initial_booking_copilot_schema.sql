create extension if not exists pgcrypto;

create type public.app_locale as enum ('en-US', 'es-US');
create type public.request_status as enum ('new','needs_information','ready_for_review','quoted','awaiting_deposit','booked','completed','declined','canceled','archived');
create type public.deposit_status as enum ('pending','partial','paid','waived','refunded');
create type public.subscription_status as enum ('trialing','active','past_due','canceled');

create table public.artists (
  id uuid primary key references auth.users(id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,80}$'),
  display_name text not null,
  email text not null,
  bio text,
  location text,
  timezone text not null default 'America/New_York',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.artist_preferences (
  artist_id uuid primary key references public.artists(id) on delete cascade,
  preferred_locale public.app_locale not null default 'en-US',
  minimum_budget numeric(10,2), accepted_styles text[] not null default '{}', blocked_subjects text[] not null default '{}',
  google_calendar_id text, onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.artist_locale_settings (
  id uuid primary key default gen_random_uuid(), artist_id uuid not null references public.artists(id) on delete cascade,
  locale public.app_locale not null, payment_instructions text, payment_methods text[] not null default '{}', active boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique (artist_id, locale)
);

create table public.clients (
  id uuid primary key default gen_random_uuid(), artist_id uuid not null references public.artists(id) on delete cascade,
  name text not null, email text not null, phone text, preferred_locale public.app_locale not null default 'en-US',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique (artist_id, email)
);

create table public.tattoo_requests (
  id uuid primary key default gen_random_uuid(), artist_id uuid not null references public.artists(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade, public_reference text not null unique,
  client_locale public.app_locale not null, concept text not null, style text not null, placement text not null,
  approximate_size text not null, budget_text text not null, requested_date date, status public.request_status not null default 'new',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(), artist_id uuid not null references public.artists(id) on delete cascade,
  tattoo_request_id uuid not null unique references public.tattoo_requests(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade, status public.request_status not null default 'ready_for_review',
  title text not null, internal_notes text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.quotes (
  id uuid primary key default gen_random_uuid(), artist_id uuid not null references public.artists(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade, client_locale public.app_locale not null,
  estimate_amount numeric(10,2) not null check (estimate_amount >= 0), deposit_amount numeric(10,2) not null check (deposit_amount >= 0),
  currency text not null default 'USD' check (currency = 'USD'), payment_instructions_snapshot text not null,
  status text not null default 'draft' check (status in ('draft','sent','accepted','expired','void')),
  sent_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.deposit_records (
  id uuid primary key default gen_random_uuid(), artist_id uuid not null references public.artists(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade, quote_id uuid references public.quotes(id) on delete set null,
  expected_amount numeric(10,2) not null check (expected_amount >= 0), received_amount numeric(10,2) not null default 0 check (received_amount >= 0),
  currency text not null default 'USD' check (currency = 'USD'), status public.deposit_status not null default 'pending',
  method text check (method in ('venmo','zelle','cash_app','cash','external_card','other')), received_at timestamptz,
  reference text, note text, confirmed_by uuid references public.artists(id), confirmed_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(), artist_id uuid not null references public.artists(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade, starts_at timestamptz not null, ends_at timestamptz not null,
  timezone text not null, status text not null default 'pending' check (status in ('pending','confirmed','completed','canceled','no_show')),
  google_event_id text, sync_key text not null unique default gen_random_uuid()::text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), check (ends_at > starts_at)
);

create table public.consent_templates (
  id uuid primary key default gen_random_uuid(), artist_id uuid not null references public.artists(id) on delete cascade,
  name text not null, locale public.app_locale not null, body text not null, version integer not null default 1,
  approved_at timestamptz, active boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (artist_id, name, locale, version), check (not active or approved_at is not null)
);

create table public.consent_documents (
  id uuid primary key default gen_random_uuid(), artist_id uuid not null references public.artists(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade, template_id uuid not null references public.consent_templates(id),
  client_locale public.app_locale not null, template_version integer not null, content_snapshot text not null, signed_at timestamptz,
  signature_name text, created_at timestamptz not null default now()
);

create table public.localized_templates (
  id uuid primary key default gen_random_uuid(), artist_id uuid not null references public.artists(id) on delete cascade,
  template_key text not null, locale public.app_locale not null, subject text, body text not null, active boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique (artist_id, template_key, locale)
);

create table public.files (
  id uuid primary key default gen_random_uuid(), artist_id uuid not null references public.artists(id) on delete cascade,
  tattoo_request_id uuid references public.tattoo_requests(id) on delete cascade, project_id uuid references public.projects(id) on delete cascade,
  bucket text not null default 'private-files', storage_path text not null unique, kind text not null check (kind in ('reference','consent','quote','aftercare')),
  mime_type text not null, byte_size bigint not null check (byte_size >= 0), created_at timestamptz not null default now()
);

create table public.email_events (
  id uuid primary key default gen_random_uuid(), artist_id uuid not null references public.artists(id) on delete cascade,
  project_id uuid references public.projects(id) on delete cascade, client_locale public.app_locale not null,
  kind text not null, provider_id text, status text not null default 'queued', error_code text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.copilot_runs (
  id uuid primary key default gen_random_uuid(), tattoo_request_id uuid not null references public.tattoo_requests(id) on delete cascade,
  status text not null check (status in ('queued','running','completed','failed')), model text not null, client_locale public.app_locale not null,
  result jsonb, error_code text, created_at timestamptz not null default now(), completed_at timestamptz
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(), artist_id uuid not null unique references public.artists(id) on delete cascade,
  stripe_customer_id text unique, stripe_subscription_id text unique, status public.subscription_status not null default 'trialing',
  trial_ends_at timestamptz, current_period_end timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.audit_events (
  id bigint generated always as identity primary key, artist_id uuid not null references public.artists(id) on delete cascade,
  actor_id uuid references public.artists(id), entity_type text not null, entity_id uuid not null, action text not null,
  metadata jsonb not null default '{}', created_at timestamptz not null default now()
);

create table public.webhook_events (
  provider text not null, event_id text not null, event_type text not null, processed_at timestamptz not null default now(),
  primary key (provider, event_id)
);

create index tattoo_requests_artist_status_idx on public.tattoo_requests (artist_id, status, created_at desc);
create index projects_artist_status_idx on public.projects (artist_id, status);
create index appointments_artist_starts_idx on public.appointments (artist_id, starts_at);
create index audit_events_artist_created_idx on public.audit_events (artist_id, created_at desc);
create index copilot_runs_request_idx on public.copilot_runs (tattoo_request_id, created_at desc);

create or replace function public.set_updated_at() returns trigger language plpgsql set search_path = '' as $$ begin new.updated_at = now(); return new; end; $$;
do $$ declare table_name text; begin foreach table_name in array array['artists','artist_preferences','artist_locale_settings','clients','tattoo_requests','projects','quotes','deposit_records','appointments','consent_templates','localized_templates','email_events','subscriptions'] loop execute format('create trigger set_%I_updated_at before update on public.%I for each row execute function public.set_updated_at()', table_name, table_name); end loop; end $$;

create or replace function public.confirm_manual_deposit(p_deposit_id uuid, p_received_amount numeric, p_method text, p_reference text default null, p_note text default null)
returns public.deposit_records language plpgsql security invoker set search_path = '' as $$
declare d public.deposit_records; actor uuid := auth.uid();
begin
  update public.deposit_records set received_amount=p_received_amount, method=p_method, reference=p_reference, note=p_note,
    status=case when p_received_amount >= expected_amount then 'paid'::public.deposit_status else 'partial'::public.deposit_status end,
    received_at=now(), confirmed_by=actor, confirmed_at=now() where id=p_deposit_id and artist_id=actor returning * into d;
  if d.id is null then raise exception 'deposit_not_found'; end if;
  if d.status='paid' then
    update public.projects set status='booked' where id=d.project_id and artist_id=actor;
    update public.appointments set status='confirmed' where project_id=d.project_id and artist_id=actor;
  end if;
  insert into public.audit_events(artist_id,actor_id,entity_type,entity_id,action,metadata) values(actor,actor,'deposit_record',d.id,'manual_deposit_confirmed',jsonb_build_object('status',d.status,'received_amount',d.received_amount,'method',d.method));
  return d;
end $$;

alter table public.artists enable row level security;
alter table public.artist_preferences enable row level security;
alter table public.artist_locale_settings enable row level security;
alter table public.clients enable row level security;
alter table public.tattoo_requests enable row level security;
alter table public.projects enable row level security;
alter table public.quotes enable row level security;
alter table public.deposit_records enable row level security;
alter table public.appointments enable row level security;
alter table public.consent_templates enable row level security;
alter table public.consent_documents enable row level security;
alter table public.localized_templates enable row level security;
alter table public.files enable row level security;
alter table public.email_events enable row level security;
alter table public.copilot_runs enable row level security;
alter table public.subscriptions enable row level security;
alter table public.audit_events enable row level security;
alter table public.webhook_events enable row level security;

create policy artists_own_select on public.artists for select to authenticated using ((select auth.uid())=id);
create policy artists_own_insert on public.artists for insert to authenticated with check ((select auth.uid())=id);
create policy artists_own_update on public.artists for update to authenticated using ((select auth.uid())=id) with check ((select auth.uid())=id);

do $$ declare table_name text; begin foreach table_name in array array['artist_preferences','artist_locale_settings','clients','tattoo_requests','projects','quotes','deposit_records','appointments','consent_templates','consent_documents','localized_templates','files','email_events','subscriptions','audit_events'] loop
  execute format('create policy %I_own_select on public.%I for select to authenticated using ((select auth.uid())=artist_id)',table_name,table_name);
  execute format('create policy %I_own_insert on public.%I for insert to authenticated with check ((select auth.uid())=artist_id)',table_name,table_name);
  execute format('create policy %I_own_update on public.%I for update to authenticated using ((select auth.uid())=artist_id) with check ((select auth.uid())=artist_id)',table_name,table_name);
  execute format('create policy %I_own_delete on public.%I for delete to authenticated using ((select auth.uid())=artist_id)',table_name,table_name);
end loop; end $$;

create policy copilot_runs_own_select on public.copilot_runs for select to authenticated using (exists(select 1 from public.tattoo_requests r where r.id=tattoo_request_id and r.artist_id=(select auth.uid())));

-- New Supabase projects use opt-in Data API privileges. Grant only what each
-- role needs; RLS remains the row-level authorization boundary.
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;

grant select, insert, update on public.artists to authenticated;
grant select, insert, update, delete on
  public.artist_preferences,
  public.artist_locale_settings,
  public.clients,
  public.tattoo_requests,
  public.projects,
  public.quotes,
  public.deposit_records,
  public.appointments,
  public.consent_templates,
  public.consent_documents,
  public.localized_templates,
  public.files,
  public.email_events,
  public.subscriptions
to authenticated;
grant select on public.copilot_runs to authenticated;
grant select, insert on public.audit_events to authenticated;
grant usage, select on all sequences in schema public to authenticated;

grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types) values ('private-files','private-files',false,10485760,array['image/jpeg','image/png','image/webp','application/pdf']) on conflict (id) do update set public=false;
create policy private_files_select on storage.objects for select to authenticated using (bucket_id='private-files' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy private_files_insert on storage.objects for insert to authenticated with check (bucket_id='private-files' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy private_files_update on storage.objects for update to authenticated using (bucket_id='private-files' and (storage.foldername(name))[1]=(select auth.uid())::text) with check (bucket_id='private-files' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy private_files_delete on storage.objects for delete to authenticated using (bucket_id='private-files' and (storage.foldername(name))[1]=(select auth.uid())::text);

revoke all on function public.confirm_manual_deposit(uuid,numeric,text,text,text) from public, anon;
grant execute on function public.confirm_manual_deposit(uuid,numeric,text,text,text) to authenticated;


