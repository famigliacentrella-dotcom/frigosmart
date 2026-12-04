-- Impostazioni condivise a livello di casa (es. chiave/modello Gemini),
-- così chi entra nella casa non deve reinserirle. Leggibili/scrivibili
-- solo dai membri della casa.
create table if not exists public.household_settings (
  household_id uuid primary key references public.households(id) on delete cascade,
  gemini_api_key text,
  gemini_model text,
  updated_at timestamptz not null default now()
);

alter table public.household_settings enable row level security;

drop policy if exists "hs members select" on public.household_settings;
drop policy if exists "hs members insert" on public.household_settings;
drop policy if exists "hs members update" on public.household_settings;

create policy "hs members select" on public.household_settings
  for select to authenticated using (public.is_household_member(household_id));
create policy "hs members insert" on public.household_settings
  for insert to authenticated with check (public.is_household_member(household_id));
create policy "hs members update" on public.household_settings
  for update to authenticated using (public.is_household_member(household_id)) with check (public.is_household_member(household_id));

grant select, insert, update on public.household_settings to authenticated;
