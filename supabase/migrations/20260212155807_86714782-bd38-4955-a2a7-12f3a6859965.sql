
-- Add trial_ends_at column to profiles, defaulting to 7 days after creation
ALTER TABLE public.profiles 
ADD COLUMN trial_ends_at timestamp with time zone NOT NULL DEFAULT (now() + interval '7 days');

-- Backfill existing users: set trial_ends_at = created_at + 7 days
UPDATE public.profiles SET trial_ends_at = created_at + interval '7 days';

-- Allow admin_master to update any profile's trial_ends_at
CREATE POLICY "Admin master can update all profiles"
ON public.profiles
FOR UPDATE
USING (has_role(auth.uid(), 'admin_master'::app_role));
