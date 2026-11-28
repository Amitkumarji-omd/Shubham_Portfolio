-- supabase/tests/rls_security_checks.sql
-- Non-destructive RLS verification suite (runs inside a rolled-back transaction).
-- Prerequisite: Migrations 001..005 applied and at least one owner row exists in public.owner_profile.

BEGIN;

DO $$
DECLARE
  v_owner_id uuid;
  v_non_owner_id uuid := gen_random_uuid();
  v_settings_id uuid;
  v_count integer;
  v_blocked boolean;
BEGIN
  SELECT id INTO v_owner_id FROM public.owner_profile LIMIT 1;
  IF v_owner_id IS NULL THEN
    RAISE EXCEPTION 'Precondition failed: seed owner_profile via supabase/owner-bootstrap.sql first.';
  END IF;

  SELECT id INTO v_settings_id FROM public.site_settings LIMIT 1;

  -- =====================================================================
  -- 1. PUBLIC VISITOR (anon) TESTS
  -- =====================================================================
  PERFORM set_config('role', 'anon', true);
  PERFORM set_config('request.jwt.claims', '{}', true);

  -- Public can read published site settings
  SELECT count(*) INTO v_count FROM public.site_settings WHERE published = true;
  IF v_count < 1 THEN
    RAISE EXCEPTION 'FAIL: anon cannot read published site_settings';
  END IF;

  -- Public cannot read booking_inquiries
  v_blocked := false;
  BEGIN
    PERFORM count(*) FROM public.booking_inquiries;
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'FAIL: anon was not blocked from SELECT on booking_inquiries';
  END IF;

  -- Public cannot update site_settings
  v_blocked := false;
  BEGIN
    UPDATE public.site_settings SET hero_heading = 'Hacked' WHERE id = v_settings_id;
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'FAIL: anon was allowed to UPDATE site_settings';
  END IF;

  -- Public cannot delete achievements
  v_blocked := false;
  BEGIN
    DELETE FROM public.achievements;
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'FAIL: anon was allowed to DELETE achievements';
  END IF;

  -- Public cannot upload to storage.objects
  v_blocked := false;
  BEGIN
    INSERT INTO storage.objects (bucket_id, name, owner)
    VALUES ('portfolio-media', 'hero/unauthorized.webp', NULL);
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'FAIL: anon was allowed to upload to storage.objects';
  END IF;

  -- =====================================================================
  -- 2. AUTHENTICATED NON-OWNER TESTS
  -- =====================================================================
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config(
    'request.jwt.claims',
    json_build_object('sub', v_non_owner_id::text, 'role', 'authenticated')::text,
    true
  );

  -- Non-owner cannot promote themselves into owner_profile
  v_blocked := false;
  BEGIN
    INSERT INTO public.owner_profile (id, email, full_name, role)
    VALUES (v_non_owner_id, 'attacker@example.com', 'Attacker', 'owner');
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'FAIL: non-owner was allowed to INSERT into owner_profile';
  END IF;

  -- Non-owner UPDATE on site_settings affects 0 rows or raises error
  UPDATE public.site_settings SET hero_heading = 'Hijacked' WHERE id = v_settings_id;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'FAIL: non-owner updated % row(s) in site_settings', v_count;
  END IF;

  -- Non-owner cannot upload into portfolio-media bucket
  v_blocked := false;
  BEGIN
    INSERT INTO storage.objects (bucket_id, name, owner)
    VALUES ('portfolio-media', 'hero/non-owner.webp', v_non_owner_id);
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'FAIL: non-owner was allowed to upload to storage.objects';
  END IF;

  -- =====================================================================
  -- 3. AUTHENTICATED OWNER TESTS
  -- =====================================================================
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config(
    'request.jwt.claims',
    json_build_object('sub', v_owner_id::text, 'role', 'authenticated')::text,
    true
  );

  UPDATE public.site_settings
  SET hero_subtitle = hero_subtitle
  WHERE id = v_settings_id;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'FAIL: owner could not update site_settings (affected %)', v_count;
  END IF;

  RAISE NOTICE 'ALL PHASE 7 RLS SECURITY CHECKS PASSED';
END;
$$;

ROLLBACK;
