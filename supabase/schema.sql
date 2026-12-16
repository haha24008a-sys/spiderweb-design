create table public.quotes (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  type text, does text, look text, liked text, site text, assets text, "when" text, budget text, plan text, addons text, estimate text,
  name text not null check (char_length(name) between 2 and 80),
  phone text not null check (char_length(phone) between 8 and 20),
  lead text
);
alter table public.quotes enable row level security;
create policy "anyone can send a quote" on public.quotes for insert to anon, authenticated with check (true);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  client_email text not null,
  name text not null,
  stage int not null default 0 check (stage between 0 and 3),
  progress int not null default 0 check (progress between 0 and 100),
  next_step text,
  preview_url text,
  live_url text,
  updated_at timestamptz not null default now()
);
alter table public.projects enable row level security;
create policy "clients see own projects" on public.projects for select to authenticated
  using (lower(client_email) = lower(auth.jwt() ->> 'email'));

create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects on delete cascade,
  label text not null,
  amount numeric(10,2) not null,
  status text not null default 'due' check (status in ('due','paid')),
  due_date date,
  created_at timestamptz not null default now()
);
alter table public.invoices enable row level security;
create policy "clients see own invoices" on public.invoices for select to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and lower(p.client_email) = lower(auth.jwt() ->> 'email')));

create table public.requests (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects on delete cascade,
  body text not null check (char_length(body) between 2 and 2000),
  created_by uuid not null default auth.uid(),
  created_at timestamptz not null default now()
);
alter table public.requests enable row level security;
create policy "clients see own requests" on public.requests for select to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and lower(p.client_email) = lower(auth.jwt() ->> 'email')));
create policy "clients add requests to own projects" on public.requests for insert to authenticated
  with check (created_by = auth.uid() and exists (select 1 from public.projects p where p.id = project_id and lower(p.client_email) = lower(auth.jwt() ->> 'email')));

-- Newer Supabase projects don't give the browser roles table access by default.
-- These grants open the doors; the row-level security policies above still decide which rows.
grant insert on public.quotes to anon, authenticated;
grant select on public.projects, public.invoices to authenticated;
grant select, insert on public.requests to authenticated;
