-- Accesso aperto (senza login): il ruolo anon può leggere e scrivere i
-- dati della casa condivisa. NB: rende questi dati pubblici per chiunque
-- abbia il link dell'app. Reversibile rimuovendo queste policy e i grant.
grant select, insert, update, delete on public.inventory to anon;
grant select, insert, update, delete on public.shopping_list to anon;
grant select, insert, update, delete on public.barcodes to anon;

drop policy if exists "anon open inventory" on public.inventory;
create policy "anon open inventory" on public.inventory for all to anon
  using (household_id = '3a1aa70d-91fc-4b16-910a-24fde25f36e4')
  with check (household_id = '3a1aa70d-91fc-4b16-910a-24fde25f36e4');

drop policy if exists "anon open shopping" on public.shopping_list;
create policy "anon open shopping" on public.shopping_list for all to anon
  using (household_id = '3a1aa70d-91fc-4b16-910a-24fde25f36e4')
  with check (household_id = '3a1aa70d-91fc-4b16-910a-24fde25f36e4');

drop policy if exists "anon open barcodes" on public.barcodes;
create policy "anon open barcodes" on public.barcodes for all to anon
  using (true) with check (true);
