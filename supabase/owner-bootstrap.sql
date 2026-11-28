-- owner-bootstrap.sql
-- Run ONCE in the Supabase SQL Editor AFTER creating Shubham's user account
-- under Authentication -> Users in the Supabase Dashboard.
-- Replace <AUTH_USER_UUID> with Shubham's actual auth.users UUID.

INSERT INTO public.owner_profile (id, email, full_name, role)
VALUES (
  '<AUTH_USER_UUID>'::uuid,
  'shubhampratapjnvbrl00@gmail.com',
  'Shubham Pratap Verma',
  'owner'
)
ON CONFLICT (id) DO UPDATE
SET
  email = EXCLUDED.email,
  full_name = EXCLUDED.full_name,
  role = 'owner';
