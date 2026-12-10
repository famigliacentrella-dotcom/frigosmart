-- ============================================================================
-- Modello multi-casa con accesso ANONIMO (niente email/password).
-- APPLICATA su Supabase il 2026-12-10, DOPO il deploy della v1.33.0.
-- Prerequisito: Authentication -> Providers -> "Anonymous Sign-ins" = ON.
--
-- Stato rilevato prima della migrazione:
--  * RLS già attivo su tutte le tabelle.
--  * inventory / shopping_list / saved_recipes / barcodes: già privati
--    (policy "members ..." per authenticated; nessun accesso al ruolo anon).
--  * household_settings: UNICO buco pubblico -> policy "anon open settings"
--    + grant SELECT/INSERT/UPDATE al ruolo anon (esponeva anche la chiave
--    Gemini della casa). Chiuso qui sotto.
-- Gli utenti anonimi autenticati hanno ruolo "authenticated": le policy
-- "members ..." già esistenti coprono quindi anche loro una volta entrati
-- in una casa (household_members) tramite codice.
-- ============================================================================

-- 1) Chiude l'unico accesso pubblico rimasto (ruolo anon su household_settings)
drop policy if exists "anon open settings" on public.household_settings;
revoke select, insert, update on public.household_settings from anon;

-- 2) Codice "bootstrap" MONOUSO per rientrare nella casa esistente
--    "Casa di Alberto" (contiene i 96 alimenti). redeem_invite marca i codici
--    come usati: Alberto lo usa una volta, poi dall'app genera altri codici
--    (pulsante "Genera") per la moglie e chiunque altro.
insert into public.household_invites (code, household_id, created_by, expires_at)
values ('CASAALBERTO', '3a1aa70d-91fc-4b16-910a-24fde25f36e4',
        'b0cb9a94-c189-42f1-8a8f-217adfc9722b', now() + interval '365 days')
on conflict (code) do nothing;
