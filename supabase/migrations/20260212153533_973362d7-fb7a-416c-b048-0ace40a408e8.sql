
-- Allow admin_master to view all profiles
CREATE POLICY "Admin master can view all profiles"
ON public.profiles
FOR SELECT
USING (public.has_role(auth.uid(), 'admin_master'));

-- Allow admin_master to view all user_roles (already has ALL policy, but let's ensure SELECT works for listing)
-- The existing "Admin master can manage roles" policy with ALL command already covers this.
