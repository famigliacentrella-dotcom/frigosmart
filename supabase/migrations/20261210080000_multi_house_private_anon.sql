-- ============================================================================
-- Modello multi-casa con accesso ANONIMO (niente email/password).
-- ESEGUIRE **DOPO** il deploy del nuovo codice app (altrimenti l'app aperta
-- attuale smette di leggere i dati finché il nuovo codice non è online).
-- Prerequisito: Authentication -> Providers -> "Anonymous Sign-ins" = ON.
-- Effetto: le case tornano PRIVATE (solo i membri, anche anonimi, vedono i
-- dati della propria casa). Rimuove l'accesso pubblico (ruolo anon).
-- ============================================================================

-- 1) Rimuove l'accesso PUBBLICO (ruolo anon) introdotto con l'accesso aperto
drop policy if exists "anon open inventory"  on public.inventory;
drop policy if exists "anon open shopping"   on public.shopping_list;
drop policy if exists "anon open barcodes"   on public.barcodes;
drop policy if exists "anon open settings"   on public.household_settings;
drop policy if exists "anon open saved"      on public.saved_recipes;

revoke select, insert, update, delete on public.inventory         from anon;
revoke select, insert, update, delete on public.shopping_list      from anon;
revoke select, insert, update, delete on public.barcodes           from anon;
revoke select, insert, update          on public.household_settings from anon;
revoke select, insert, update, delete on public.saved_recipes      from anon;

-- 2) Policy per MEMBRI (gli utenti anonimi autenticati hanno ruolo "authenticated")
grant select, insert, update, delete on public.inventory, public.shopping_list, public.saved_recipes to authenticated;
grant select, insert, update          on public.household_settings to authenticated;
grant select, insert, update, delete on public.barcodes to authenticated;

drop policy if exists "members inventory" on public.inventory;
create policy "members inventory" on public.inventory for all to authenticated
  using (public.is_household_member(household_id))
  with check (public.is_household_member(household_id));

drop policy if exists "members shopping" on public.shopping_list;
create policy "members shopping" on public.shopping_list for all to authenticated
  using (public.is_household_member(household_id))
  with check (public.is_household_member(household_id));

-- saved_recipes: policy membri già presente ("members saved"); la ricreo per sicurezza
drop policy if exists "members saved" on public.saved_recipes;
create policy "members saved" on public.saved_recipes for all to authenticated
  using (public.is_household_member(household_id))
  with check (public.is_household_member(household_id));

-- household_settings: lettura/scrittura ai membri (chiave Gemini per-casa)
drop policy if exists "members settings" on public.household_settings;
create policy "members settings" on public.household_settings for all to authenticated
  using (public.is_household_member(household_id))
  with check (public.is_household_member(household_id));

-- barcodes: dizionario condiviso (codice -> prodotto), non è un dato privato:
-- consentito a qualunque utente autenticato
drop policy if exists "barcodes authenticated" on public.barcodes;
create policy "barcodes authenticated" on public.barcodes for all to authenticated
  using (true) with check (true);

-- 3) Codice "bootstrap" per rientrare nella casa esistente "Casa di Alberto"
--    (contiene i 96 alimenti). Alberto lo usa una volta nel nuovo accesso;
--    poi dall'app può generare altri codici per la moglie.
insert into public.household_invites (code, household_id, created_by, expires_at)
values ('CASAALBERTO', '3a1aa70d-91fc-4b16-910a-24fde25f36e4',
        'b0cb9a94-c189-42f1-8a8f-217adfc9722b', now() + interval '365 days')
on conflict (code) do nothing;
