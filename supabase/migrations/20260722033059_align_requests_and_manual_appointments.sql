alter table public.tattoo_requests
  drop column if exists budget_text,
  drop column if exists requested_date;

alter table public.appointments
  add column client_id uuid references public.clients(id) on delete cascade,
  add column title text,
  add column notes text,
  add column source text not null default 'project'
    check (source in ('project', 'manual'));

update public.appointments as appointment
set
  client_id = project.client_id,
  title = project.title
from public.projects as project
where appointment.project_id = project.id;

alter table public.appointments
  alter column client_id set not null,
  alter column title set default 'Tattoo appointment',
  alter column title set not null,
  alter column project_id drop not null;

create index appointments_client_idx on public.appointments (client_id);
