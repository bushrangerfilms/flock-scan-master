-- Copy any existing dispatch_docket_serial data to dispatch_number if dispatch_number is null
UPDATE public.auction_lots 
SET dispatch_number = dispatch_docket_serial 
WHERE dispatch_number IS NULL AND dispatch_docket_serial IS NOT NULL;

-- Drop the dispatch_docket_serial column as it's redundant
ALTER TABLE public.auction_lots 
DROP COLUMN IF EXISTS dispatch_docket_serial;