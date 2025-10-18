-- Ensure only one auction can be active at a time
CREATE OR REPLACE FUNCTION public.check_single_active_auction()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- If setting status to in_progress, check if another auction is already in_progress
  IF NEW.status = 'in_progress' THEN
    IF EXISTS (
      SELECT 1 FROM public.auctions 
      WHERE status = 'in_progress' 
      AND id != NEW.id
    ) THEN
      RAISE EXCEPTION 'Only one auction can be in progress at a time';
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger to enforce single active auction
DROP TRIGGER IF EXISTS ensure_single_active_auction ON public.auctions;
CREATE TRIGGER ensure_single_active_auction
  BEFORE INSERT OR UPDATE ON public.auctions
  FOR EACH ROW
  EXECUTE FUNCTION public.check_single_active_auction();

-- Remove delete policy for auctions (prevents deletion)
DROP POLICY IF EXISTS "Admins can delete auctions" ON public.auctions;