-- Run in Supabase: SQL Editor -> New query -> paste -> Run.
create table products (
  id bigint generated always as identity primary key,
  name text not null, category text not null, price numeric(10,2) not null
);
create table customers (
  id bigint generated always as identity primary key,
  name text not null, email text not null, city text not null, joined_at date not null
);
create table orders (
  id bigint generated always as identity primary key,
  customer_id bigint not null references customers(id),
  product_id bigint not null references products(id),
  qty int not null check (qty > 0),
  total numeric(10,2) not null,
  created_at timestamptz not null default now()
);
create index orders_created_at_idx on orders (created_at);

-- Row Level Security: signed-in users can read, nobody can write from the browser.
alter table products enable row level security;
alter table customers enable row level security;
alter table orders enable row level security;
create policy "read products" on products for select to authenticated using (true);
create policy "read customers" on customers for select to authenticated using (true);
create policy "read orders" on orders for select to authenticated using (true);
