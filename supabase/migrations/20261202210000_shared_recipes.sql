-- Ricette condivise: pool globale visibile a tutti gli utenti autenticati
create table if not exists public.shared_recipes (
  id              uuid primary key default gen_random_uuid(),
  recipe          jsonb not null,
  titolo          text,
  shared_by       uuid references auth.users(id) on delete set null,
  shared_by_email text,
  created_at      timestamptz not null default now()
);

alter table public.shared_recipes enable row level security;
grant select, insert, update, delete on public.shared_recipes to authenticated;

create policy "authenticated read shared" on public.shared_recipes
  for select to authenticated using (true);
create policy "insert own shared" on public.shared_recipes
  for insert to authenticated with check (shared_by = auth.uid());
create policy "update own shared" on public.shared_recipes
  for update to authenticated using (shared_by = auth.uid()) with check (shared_by = auth.uid());
create policy "delete own shared" on public.shared_recipes
  for delete to authenticated using (shared_by = auth.uid());

create index if not exists shared_recipes_created_idx on public.shared_recipes(created_at desc);
