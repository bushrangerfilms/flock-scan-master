-- Add herd_number column to auction_lots if it doesn't exist
ALTER TABLE public.auction_lots 
ADD COLUMN IF NOT EXISTS herd_number text;