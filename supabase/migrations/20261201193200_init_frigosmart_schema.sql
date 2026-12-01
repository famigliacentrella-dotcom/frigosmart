-- FrigoSmart: schema iniziale (da backup 2026-12-01, version 2)
create table if not exists public.inventory (
  id         text primary key,
  name       text not null,
  location   text,
  qty        numeric,
  unit       text,
  expiry     date,
  buy_qty    numeric,
  category   text,
  updated_at timestamptz not null default now()
);

create table if not exists public.shopping_list (
  id         text primary key,
  name       text not null,
  qty        numeric,
  unit       text,
  location   text,
  checked    boolean not null default false,
  category   text,
  auto       boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.barcodes (
  code       text primary key,
  name       text not null,
  qty        numeric,
  unit       text,
  updated_at timestamptz not null default now()
);
