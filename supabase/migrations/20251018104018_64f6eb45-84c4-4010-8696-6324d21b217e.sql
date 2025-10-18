-- Create a trigger to prevent admin role removal for specific users
CREATE OR REPLACE FUNCTION public.protect_admin_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Prevent deletion of admin role for user 5a8a14c5-117d-4be8-9d1c-af116a652a08
  IF OLD.role = 'admin' AND OLD.user_id = '5a8a14c5-117d-4be8-9d1c-af116a652a08'::uuid THEN
    RAISE EXCEPTION 'Cannot remove admin role from protected user';
  END IF;
  
  -- Prevent update that changes admin role for protected user
  IF TG_OP = 'UPDATE' AND OLD.role = 'admin' AND OLD.user_id = '5a8a14c5-117d-4be8-9d1c-af116a652a08'::uuid AND NEW.role != 'admin' THEN
    RAISE EXCEPTION 'Cannot change admin role for protected user';
  END IF;
  
  RETURN OLD;
END;
$$;

-- Create trigger for DELETE operations
CREATE TRIGGER prevent_admin_role_deletion
  BEFORE DELETE ON public.user_roles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_admin_role();

-- Create trigger for UPDATE operations
CREATE TRIGGER prevent_admin_role_update
  BEFORE UPDATE ON public.user_roles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_admin_role();