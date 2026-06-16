-- 002_add_tee_date.sql — add tee_date + member_email to orders

-- Add columns (nullable so existing rows are unaffected)
alter table orders add column tee_date date;
alter table orders add column member_email text;

create index orders_tee_date_idx on orders (tee_date);

-- Drop old RPC signature, replace with new one that includes tee_date + member_email
drop function if exists create_order_with_items(text, text, text, jsonb);

create or replace function create_order_with_items(
  p_member_name      text,
  p_tee_time         text,
  p_tee_date         date,
  p_member_email     text,
  p_special_requests text,
  p_items            jsonb
) returns uuid
language plpgsql
security invoker
as $$
declare
  v_order_id uuid;
  v_item     jsonb;
begin
  insert into orders (member_name, tee_time, tee_date, member_email, special_requests)
  values (p_member_name, p_tee_time, p_tee_date, p_member_email, p_special_requests)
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

revoke all on function create_order_with_items(text, text, date, text, text, jsonb) from public;
grant execute on function create_order_with_items(text, text, date, text, text, jsonb) to service_role;
