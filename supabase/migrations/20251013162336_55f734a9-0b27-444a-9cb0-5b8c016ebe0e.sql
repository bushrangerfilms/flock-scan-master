-- Drop the constraint that prevents multiple roles per user
ALTER TABLE public.user_roles DROP CONSTRAINT IF EXISTS user_roles_user_id_key;

-- The table already has unique (user_id, role) which is correct
-- This allows the same user to have multiple different roles
-- but prevents duplicate role assignments