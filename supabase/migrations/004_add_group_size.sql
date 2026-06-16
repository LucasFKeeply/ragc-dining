-- 004_add_group_size.sql — add max_group_size to menu_items
--
-- Lets a dish be restricted to small groups: a dish with max_group_size = N is
-- only offered when the member's group size is <= N. NULL means no restriction.

alter table menu_items add column max_group_size integer default null;

comment on column menu_items.max_group_size is
  'NULL = always available regardless of group size. Set to N = only shown when group size is <= N.';
