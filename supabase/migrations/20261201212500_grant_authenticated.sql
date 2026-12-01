-- Le tabelle create via migrazione non ricevono i GRANT di default di Supabase,
-- perciò il ruolo authenticated non poteva leggere/scrivere nulla (household "—").
-- Qui si concedono i permessi DML; l'RLS resta il vero filtro di accesso.
grant usage on schema public to authenticated, anon;

grant select, insert, update, delete on all tables in schema public to authenticated;

alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;
