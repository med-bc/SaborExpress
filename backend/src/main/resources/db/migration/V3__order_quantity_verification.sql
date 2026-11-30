ALTER TABLE order_items
    ADD COLUMN IF NOT EXISTS prepared_quantity INTEGER,
    ADD COLUMN IF NOT EXISTS received_quantity INTEGER;
