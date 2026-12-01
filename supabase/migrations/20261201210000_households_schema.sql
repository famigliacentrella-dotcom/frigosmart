-- FrigoSmart: modello multi-household

-- 1. Tabelle nuove
create table if not exists public.households (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.household_members (
  household_id uuid not null references public.households(id) on delete cascade,
  user_id      uuid not null references auth.users(id) on delete cascade,
  role         text not null default 'member' check (role in ('owner','member')),
  joined_at    timestamptz not null default now(),
  primary key (household_id, user_id)
);

create table if not exists public.household_invites (
  code         text primary key,
  household_id uuid not null references public.households(id) on delete cascade,
  created_by   uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  expires_at   timestamptz,
  used_by      uuid references auth.users(id) on delete set null,
  used_at      timestamptz
);

-- 2. Colonna household_id sui dati (nullable in questa fase)
alter table public.inventory     add column if not exists household_id uuid references public.households(id) on delete cascade;
alter table public.shopping_list add column if not exists household_id uuid references public.households(id) on delete cascade;

-- 3. Household di default per i dati attuali + assegnazione (created_by null: l'utente Auth non esiste ancora)
do $$
declare h_id uuid;
begin
  if exists (select 1 from public.inventory where household_id is null)
     or exists (select 1 from public.shopping_list where household_id is null) then
    insert into public.households (name) values ('Casa di Alberto') returning id into h_id;
    update public.inventory     set household_id = h_id where household_id is null;
    update public.shopping_list set household_id = h_id where household_id is null;
  end if;
end $$;

-- 4. Colonna obbligatoria + indici
alter table public.inventory     alter column household_id set not null;
alter table public.shopping_list alter column household_id set not null;
create index if not exists inventory_household_idx     on public.inventory(household_id);
create index if not exists shopping_list_household_idx on public.shopping_list(household_id);

-- 5. RLS sulle nuove tabelle
alter table public.households        enable row level security;
alter table public.household_members enable row level security;
alter table public.household_invites enable row level security;
