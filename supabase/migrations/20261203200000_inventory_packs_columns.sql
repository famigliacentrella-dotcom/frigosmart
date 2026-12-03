-- Modello quantità combinato: confezioni/pezzi + formato per confezione.
-- Il totale (qty) resta la quantità complessiva nell'unità del formato.
ALTER TABLE public.inventory
    ADD COLUMN IF NOT EXISTS packs integer,
    ADD COLUMN IF NOT EXISTS pack_size numeric,
    ADD COLUMN IF NOT EXISTS pack_unit text;
