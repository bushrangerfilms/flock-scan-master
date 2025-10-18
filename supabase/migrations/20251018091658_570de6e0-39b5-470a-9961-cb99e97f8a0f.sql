-- Drop the old unique constraint on lot_number alone
ALTER TABLE public.auction_lots 
DROP CONSTRAINT IF EXISTS auction_lots_lot_number_key;

-- Add a new unique constraint on auction_id + lot_number combination
-- This allows the same lot number across different auctions, but not within the same auction
ALTER TABLE public.auction_lots 
ADD CONSTRAINT auction_lots_auction_lot_unique UNIQUE (auction_id, lot_number);