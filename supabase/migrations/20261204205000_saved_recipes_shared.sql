-- Ricette salvate condivise a livello di casa (sincronizzate tra tutti).
create table if not exists public.saved_recipes (
  id text primary key,
  household_id uuid not null references public.households(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
create index if not exists saved_recipes_household_idx on public.saved_recipes(household_id);

alter table public.saved_recipes enable row level security;
grant select, insert, update, delete on public.saved_recipes to anon, authenticated;

-- Accesso aperto (anon) per la casa condivisa
drop policy if exists "anon open saved" on public.saved_recipes;
create policy "anon open saved" on public.saved_recipes for all to anon
  using (household_id = '3a1aa70d-91fc-4b16-910a-24fde25f36e4')
  with check (household_id = '3a1aa70d-91fc-4b16-910a-24fde25f36e4');

-- Membri autenticati (per un eventuale ripristino del login)
drop policy if exists "members saved" on public.saved_recipes;
create policy "members saved" on public.saved_recipes for all to authenticated
  using (public.is_household_member(household_id))
  with check (public.is_household_member(household_id));
