-- Update the auction_lots update policy to include clerk role
DROP POLICY IF EXISTS "Admin and intake operators can update auction lots" ON public.auction_lots;

CREATE POLICY "Admin, clerks, and intake operators can update auction lots"
  ON public.auction_lots
  FOR UPDATE
  USING (
    has_role(auth.uid(), 'admin'::app_role) OR 
    has_role(auth.uid(), 'clerk'::app_role) OR 
    has_role(auth.uid(), 'intake_operator'::app_role)
  );