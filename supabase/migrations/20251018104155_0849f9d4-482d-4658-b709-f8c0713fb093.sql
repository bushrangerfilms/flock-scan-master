-- Drop existing triggers
DROP TRIGGER IF EXISTS prevent_admin_role_deletion ON public.user_roles;
DROP TRIGGER IF EXISTS prevent_admin_role_update ON public.user_roles;

-- Update the protection function to cover both admin users
CREATE OR REPLACE FUNCTION public.protect_admin_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  protected_users uuid[] := ARRAY[
    '5a8a14c5-117d-4be8-9d1c-af116a652a08'::uuid,  -- peter@streamlinedai.tech
    '340800f7-acde-4936-93da-37bf5b226d51'::uuid   -- bushrangerfilms@gmail.com
  ];
BEGIN
  -- Prevent deletion of admin role for protected users
  IF OLD.role = 'admin' AND OLD.user_id = ANY(protected_users) THEN
    RAISE EXCEPTION 'Cannot remove admin role from protected user';
  END IF;
  
  -- Prevent update that changes admin role for protected users
  IF TG_OP = 'UPDATE' AND OLD.role = 'admin' AND OLD.user_id = ANY(protected_users) AND NEW.role != 'admin' THEN
    RAISE EXCEPTION 'Cannot change admin role for protected user';
  END IF;
  
  RETURN OLD;
END;
$$;

-- Recreate triggers
CREATE TRIGGER prevent_admin_role_deletion
  BEFORE DELETE ON public.user_roles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_admin_role();

CREATE TRIGGER prevent_admin_role_update
  BEFORE UPDATE ON public.user_roles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_admin_role();