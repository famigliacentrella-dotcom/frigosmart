-- ============================================================================
-- Data di inserimento + scadenza stimata per gli alimenti.
-- APPLICATA su Supabase il 2026-12-10. Modifica ADDITIVA e retrocompatibile:
-- le righe esistenti restano valide (added_at NULL, expiry_estimated false),
-- e il codice attualmente in produzione ignora le nuove colonne.
-- ============================================================================

-- Data in cui l'alimento è stato inserito (preimpostata a oggi nell'app).
alter table public.inventory add column if not exists added_at date;

-- true quando la scadenza è stata STIMATA automaticamente (categoria+posizione)
-- e non inserita dall'utente. L'app la mostra marcata come "stimata".
alter table public.inventory add column if not exists expiry_estimated boolean not null default false;
