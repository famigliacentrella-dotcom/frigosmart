-- FrigoSmart: policy RLS ad accesso aperto (anon key), uso personale.
-- RLS resta attivo; queste policy consentono tutte le operazioni ad anon e authenticated.

drop policy if exists "Public full access" on public.inventory;
create policy "Public full access" on public.inventory
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "Public full access" on public.shopping_list;
create policy "Public full access" on public.shopping_list
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "Public full access" on public.barcodes;
create policy "Public full access" on public.barcodes
  for all to anon, authenticated using (true) with check (true);
