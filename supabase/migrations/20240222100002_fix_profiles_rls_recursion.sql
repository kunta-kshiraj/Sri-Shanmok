-- Fix: "infinite recursion detected in policy for relation profiles"
-- The policy "Admins can read all profiles" reads from profiles to check role, causing recursion.
-- Dropping it is safe: users already read their own profile via "Users can read own profile".
-- If you need admins to list all profiles later, use a SECURITY DEFINER function or service role.

DROP POLICY IF EXISTS "Admins can read all profiles" ON public.profiles;
