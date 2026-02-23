-- Add quantity label for display (e.g. "500g", "1 kg")
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS quantity_label text;

COMMENT ON COLUMN public.products.quantity_label IS 'Display unit e.g. 500g, 1 kg; shown as ₹X / quantity_label';
