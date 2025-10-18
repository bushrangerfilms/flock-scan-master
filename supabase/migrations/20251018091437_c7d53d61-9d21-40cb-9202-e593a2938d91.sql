-- Close all but the most recent in_progress auction
UPDATE public.auctions 
SET status = 'completed'
WHERE status = 'in_progress'
  AND id NOT IN (
    SELECT id 
    FROM public.auctions 
    WHERE status = 'in_progress' 
    ORDER BY created_at DESC 
    LIMIT 1
  );