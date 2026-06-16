-- 003_replace_menu_1780_bar.sql — replace seed menu with The 1780 Bar Menu
--
-- Widens menu_items.category beyond the original starter/main/dessert/drink so the
-- real menu sections (Mains, Sandwiches, Sourdough Baguettes, Sides) can be stored,
-- then wipes and re-seeds menu_items. Soup of the Day is kept under 'starter'.
--
-- NOTE on the DELETE: order_items.menu_item_id references menu_items(id) with NO
-- cascade. order_items already snapshots menu_item_name + menu_item_price, so order
-- history survives this delete *as data* — but the FK will block the delete if any
-- order_items still point at the old rows. In this foundation phase the orders table
-- holds seed/test data only, so that's expected to be empty. If you have real orders,
-- mark the old items unavailable instead of deleting (see bottom of file).

-- ===== 1. Clear the old seed FIRST =====
-- Must run before the new constraint: the 001 rows include dessert/drink
-- categories, and ADD CONSTRAINT validates every existing row — leaving them in
-- place makes the new check fail with "violated by some row" (error 23514).
delete from menu_items;

-- ===== 2. Widen the category check constraint =====
-- (the inline check from 001 was auto-named menu_items_category_check; `if exists`
--  guards against a prior failed run that already dropped it)
alter table menu_items drop constraint if exists menu_items_category_check;
alter table menu_items add constraint menu_items_category_check
  check (category in ('starter','main','sandwich','baguette','side'));

-- ===== 3. Seed The 1780 Bar Menu (price in £, sort_order is per-category) =====
insert into menu_items (name, description, price, category, sort_order) values
-- Mains
('Hot & Spicy King Prawns','King prawns in natural breadcrumbs; tartare, BBQ or sweet chilli dips available',8.50,'main',1),
('Freshly Breaded Haddock','Haddock fillet in panko breadcrumbs, tartare sauce, peas & chips',15.50,'main',2),
('Katsu Chicken Curry','Chicken in panko breadcrumbs, boiled rice & a fruity curry sauce',13.50,'main',3),
('Breaded Scampi','Whole tail scampi in breadcrumbs, tartar sauce, peas & chips',14.95,'main',4),
('Royal Aberdeen Burger','6oz beef burger, crispy bacon & cheese, brioche bun, served with chips',14.50,'main',5),
('Spicy Beanburger (V)','Crispy spicy beanburger on a bed of salad, brioche bun, served with chips',13.50,'main',6),
('Baker''s Steak Pie','Served with baked beans & chips',9.50,'main',7),
('Caesar Salad','Cos lettuce, Caesar dressing, parmesan, croutons (add chicken £1.50)',12.95,'main',8),
-- Sandwiches (white, brown or gluten-free bread; served with ready salted crisps)
('Ham & Cheese','White, brown or gluten-free; served with ready salted crisps',6.50,'sandwich',1),
('Cheese & Pickle or Coleslaw','White, brown or gluten-free; served with ready salted crisps',5.50,'sandwich',2),
('Tuna Mayonnaise','White, brown or gluten-free; served with ready salted crisps',6.00,'sandwich',3),
('Chicken & Mayonnaise with Bacon','White, brown or gluten-free; served with ready salted crisps',7.00,'sandwich',4),
('Brie & Cranberry','White, brown or gluten-free; served with ready salted crisps',7.00,'sandwich',5),
-- Sourdough baguettes (all served with chips)
('B.L.T. Baguette','Bacon, lettuce, tomato & mayonnaise; served with chips (add chicken £1.50)',11.00,'baguette',1),
('Breaded BBQ Chicken Baguette','Lettuce, tomato & BBQ sauce; served with chips',11.50,'baguette',2),
-- Soup (kept under the starter category)
('Soup of the Day','Chef''s soup served with traditional oatcakes or a bread roll',6.00,'starter',1),
-- Sides
('Bowl of Chips',null,4.00,'side',1),
('Bowl of Cajun Spiced Chips',null,4.50,'side',2),
('Bowl of Onion Rings',null,4.50,'side',3),
('Garlic Bread',null,4.00,'side',4),
('Side Salad',null,4.00,'side',5);

-- ----------------------------------------------------------------------------
-- If the DELETE in step 1 fails with a foreign-key violation, existing orders
-- reference the old menu items. In this foundation phase those are test orders —
-- clear them first, then re-run this file from the top:
--   delete from order_items;
--   delete from orders;
-- (order_items snapshots name + price, so no order data is silently lost. If you
--  have REAL orders to keep, don't delete — instead leave 'dessert','drink' in the
--  step-2 constraint's allowed list so the old rows can remain.)
-- ----------------------------------------------------------------------------
