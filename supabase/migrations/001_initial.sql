-- 001_initial.sql — RAGC Dining Pre-Order Portal

-- ===== Tables =====
create table menu_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price numeric(10,2) not null,
  category text not null check (category in ('starter','main','dessert','drink')),
  available boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz default now()
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  member_name text not null,
  tee_time text not null,
  special_requests text,
  status text not null default 'pending' check (status in ('pending','preparing','served')),
  created_at timestamptz default now()
);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  menu_item_id uuid not null references menu_items(id),
  menu_item_name text not null,
  menu_item_price numeric(10,2) not null,
  quantity integer not null default 1
);

-- ===== Indexes (FKs are not auto-indexed) =====
create index order_items_order_id_idx on order_items (order_id);
create index orders_created_at_idx on orders (created_at desc);

-- ===== RLS: enabled, no policies. service_role bypasses; anon key is locked out. =====
alter table menu_items enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

-- ===== Atomic order creation (supabase-js can't do multi-table txns) =====
create or replace function create_order_with_items(
  p_member_name text,
  p_tee_time text,
  p_special_requests text,
  p_items jsonb
) returns uuid
language plpgsql
security invoker
as $$
declare
  v_order_id uuid;
  v_item jsonb;
begin
  insert into orders (member_name, tee_time, special_requests)
  values (p_member_name, p_tee_time, p_special_requests)
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    insert into order_items (order_id, menu_item_id, menu_item_name, menu_item_price, quantity)
    values (
      v_order_id,
      (v_item->>'menu_item_id')::uuid,
      v_item->>'menu_item_name',
      (v_item->>'menu_item_price')::numeric,
      (v_item->>'quantity')::integer
    );
  end loop;

  return v_order_id;
end;
$$;

revoke all on function create_order_with_items(text, text, text, jsonb) from public;
grant execute on function create_order_with_items(text, text, text, jsonb) to service_role;

-- ===== Seed (preserve â / é exactly) =====
insert into menu_items (name, description, price, category, sort_order) values
('Scottish smoked salmon','Capers, lemon cream, brown bread',9.50,'starter',1),
('Cullen skink','Smoked haddock, potato, cream',7.50,'starter',2),
('Chicken liver pâté','Toasted sourdough, onion marmalade',8.00,'starter',3),
('Balgownie beef burger','Scottish beef, brioche, fries',16.50,'main',1),
('Grilled Scottish salmon','New potatoes, seasonal greens',18.50,'main',2),
('Chicken caesar salad','Romaine, parmesan, anchovy dressing',14.00,'main',3),
('Club sandwich','Chicken, bacon, avocado, fries',13.50,'main',4),
('Sticky toffee pudding','Vanilla ice cream, butterscotch',7.00,'dessert',1),
('Scottish cheese board','Three cheeses, oatcakes, chutney',9.00,'dessert',2),
('Vanilla ice cream','Three scoops, seasonal fruit',5.50,'dessert',3),
('Fresh orange juice','Freshly squeezed',3.50,'drink',1),
('Sparkling water','750ml bottle',2.50,'drink',2),
('House wine','Red, white, or rosé (glass)',6.50,'drink',3),
('Soft drink','Coke, Lemonade, J2O',3.00,'drink',4);
