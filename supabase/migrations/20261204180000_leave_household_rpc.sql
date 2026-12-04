-- Permette all'utente autenticato di uscire da una casa (rimuove la propria membership).
create or replace function public.leave_household(p_household uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.household_members
  where user_id = auth.uid() and household_id = p_household;
end;
$$;

grant execute on function public.leave_household(uuid) to authenticated;
