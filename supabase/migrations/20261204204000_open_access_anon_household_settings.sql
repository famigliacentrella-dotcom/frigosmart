-- Accesso aperto: il ruolo anon può leggere/scrivere le impostazioni
-- condivise della casa (inclusa la chiave Gemini), così tutti i
-- dispositivi senza login usano la stessa chiave.
-- NB: con l'accesso aperto la chiave diventa leggibile da chi ha il link.
grant select, insert, update on public.household_settings to anon;

drop policy if exists "anon open settings" on public.household_settings;
create policy "anon open settings" on public.household_settings for all to anon
  using (household_id = '3a1aa70d-91fc-4b16-910a-24fde25f36e4')
  with check (household_id = '3a1aa70d-91fc-4b16-910a-24fde25f36e4');
