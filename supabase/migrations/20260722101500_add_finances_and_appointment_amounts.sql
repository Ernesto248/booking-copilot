alter table public.appointments
  add column if not exists base_amount numeric(10,2),
  add column if not exists deposit_amount numeric(10,2),
  add column if not exists deposit_paid_at timestamptz,
  add column if not exists discount_amount numeric(10,2) not null default 0,
  add column if not exists tip_amount numeric(10,2) not null default 0,
  add column if not exists final_amount numeric(10,2),
  add column if not exists completed_at timestamptz;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'appointments_money_nonnegative' and conrelid = 'public.appointments'::regclass) then
    alter table public.appointments add constraint appointments_money_nonnegative check (
      (base_amount is null or base_amount >= 0) and
      (deposit_amount is null or deposit_amount >= 0) and
      discount_amount >= 0 and tip_amount >= 0 and
      (final_amount is null or final_amount >= 0)
    );
  end if;
  if not exists (select 1 from pg_constraint where conname = 'appointments_completed_at_required' and conrelid = 'public.appointments'::regclass) then
    alter table public.appointments add constraint appointments_completed_at_required check (status <> 'completed' or completed_at is not null);
  end if;
end $$;

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references public.artists(id) on delete cascade,
  expense_date date not null,
  category text not null check (category in ('supplies','rent','marketing','travel','other')),
  description text not null check (char_length(description) between 2 and 500),
  amount numeric(10,2) not null check (amount > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists expenses_artist_date_idx on public.expenses (artist_id, expense_date desc);

drop trigger if exists set_expenses_updated_at on public.expenses;
create trigger set_expenses_updated_at before update on public.expenses for each row execute function public.set_updated_at();

alter table public.expenses enable row level security;

create policy expenses_own_select on public.expenses for select to authenticated using ((select auth.uid()) = artist_id);
create policy expenses_own_insert on public.expenses for insert to authenticated with check ((select auth.uid()) = artist_id);
create policy expenses_own_update on public.expenses for update to authenticated using ((select auth.uid()) = artist_id) with check ((select auth.uid()) = artist_id);
create policy expenses_own_delete on public.expenses for delete to authenticated using ((select auth.uid()) = artist_id);

grant select, insert, update, delete on public.expenses to authenticated;
grant all privileges on public.expenses to service_role;
