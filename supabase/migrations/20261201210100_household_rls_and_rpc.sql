-- FrigoSmart: policy RLS per household + funzioni di supporto

-- Helper: l'utente corrente è membro dell'household? (security definer -> niente ricorsione RLS)
create or replace function public.is_household_member(h uuid)
returns boolean language sql security definer set search_path = public stable as $$
  select exists (
    select 1 from public.household_members m
    where m.household_id = h and m.user_id = auth.uid()
  );
$$;

-- Dati: accessibili solo ai membri dell'household
drop policy if exists "Public full access" on public.inventory;
create policy "members manage inventory" on public.inventory
  for all to authenticated
  using (public.is_household_member(household_id))
  with check (public.is_household_member(household_id));

drop policy if exists "Public full access" on public.shopping_list;
create policy "members manage shopping_list" on public.shopping_list
  for all to authenticated
  using (public.is_household_member(household_id))
  with check (public.is_household_member(household_id));

-- Barcodes: cache condivisa, qualsiasi utente autenticato
drop policy if exists "Public full access" on public.barcodes;
create policy "authenticated use barcodes" on public.barcodes
  for all to authenticated using (true) with check (true);

-- Households
create policy "members see household" on public.households
  for select to authenticated using (public.is_household_member(id));
create policy "authenticated create household" on public.households
  for insert to authenticated with check (true);
create policy "members update household" on public.households
  for update to authenticated
  using (public.is_household_member(id)) with check (public.is_household_member(id));

-- Household members
create policy "see own/shared memberships" on public.household_members
  for select to authenticated
  using (user_id = auth.uid() or public.is_household_member(household_id));
create policy "add self to household" on public.household_members
  for insert to authenticated with check (user_id = auth.uid());
create policy "leave household" on public.household_members
  for delete to authenticated using (user_id = auth.uid());

-- Invites
create policy "members manage invites" on public.household_invites
  for all to authenticated
  using (public.is_household_member(household_id))
  with check (public.is_household_member(household_id));

-- RPC: crea household e rende l'utente owner (atomico, primo accesso)
create or replace function public.create_household(p_name text)
returns uuid language plpgsql security definer set search_path = public as $$
declare h_id uuid;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  insert into public.households (name, created_by)
    values (coalesce(nullif(p_name, ''), 'Casa'), auth.uid()) returning id into h_id;
  insert into public.household_members (household_id, user_id, role)
    values (h_id, auth.uid(), 'owner');
  return h_id;
end $$;

-- RPC: genera un codice invito per un household di cui l'utente è membro
create or replace function public.create_invite(p_household uuid)
returns text language plpgsql security definer set search_path = public as $$
declare v_code text;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if not public.is_household_member(p_household) then
    raise exception 'non sei membro di questo household';
  end if;
  v_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
  insert into public.household_invites (code, household_id, created_by, expires_at)
    values (v_code, p_household, auth.uid(), now() + interval '14 days');
  return v_code;
end $$;

-- RPC: entra in un household tramite codice invito
create or replace function public.redeem_invite(p_code text)
returns uuid language plpgsql security definer set search_path = public as $$
declare inv public.household_invites;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  select * into inv from public.household_invites where code = upper(p_code);
  if not found then raise exception 'invito non valido'; end if;
  if inv.used_by is not null then raise exception 'invito gia usato'; end if;
  if inv.expires_at is not null and inv.expires_at < now() then raise exception 'invito scaduto'; end if;
  insert into public.household_members (household_id, user_id, role)
    values (inv.household_id, auth.uid(), 'member')
    on conflict (household_id, user_id) do nothing;
  update public.household_invites set used_by = auth.uid(), used_at = now() where code = inv.code;
  return inv.household_id;
end $$;

grant execute on function public.create_household(text) to authenticated;
grant execute on function public.create_invite(uuid)    to authenticated;
grant execute on function public.redeem_invite(text)    to authenticated;
