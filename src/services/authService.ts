import type { Session, User } from '@supabase/supabase-js';
import { requireSupabaseClient, supabase } from '../lib/supabase';
import type { OwnerProfile } from '../types/portfolio';

export async function fetchOwnerProfile(
  userId: string
): Promise<OwnerProfile | null> {
  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('owner_profile')
    .select('id, email, full_name, role, created_at')
    .eq('id', userId)
    .eq('role', 'owner')
    .maybeSingle();

  if (error) {
    return null;
  }
  return (data as OwnerProfile | null) ?? null;
}

export async function getCurrentSessionAndOwner(): Promise<{
  session: Session | null;
  user: User | null;
  ownerProfile: OwnerProfile | null;
}> {
  if (!supabase) {
    return { session: null, user: null, ownerProfile: null };
  }

  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session) {
    return { session: null, user: null, ownerProfile: null };
  }

  const ownerProfile = await fetchOwnerProfile(data.session.user.id);
  return {
    session: data.session,
    user: data.session.user,
    ownerProfile,
  };
}

export async function signInWithEmailPassword(
  email: string,
  password: string
): Promise<{ user: User; ownerProfile: OwnerProfile | null }> {
  const client = requireSupabaseClient();
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error || !data.user) {
    throw new Error(error?.message || 'Invalid login credentials.');
  }

  const ownerProfile = await fetchOwnerProfile(data.user.id);
  return { user: data.user, ownerProfile };
}

export async function signOutOwner(): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error(`Failed to sign out: ${error.message}`);
  }
}

export async function requestPasswordReset(email: string): Promise<void> {
  const client = requireSupabaseClient();
  const redirectTo = `${window.location.origin}/admin/login`;
  const { error } = await client.auth.resetPasswordForEmail(email.trim(), {
    redirectTo,
  });

  if (error) {
    throw new Error(`Unable to send reset email: ${error.message}`);
  }
}

export async function updateOwnerPassword(newPassword: string): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client.auth.updateUser({
    password: newPassword,
  });

  if (error) {
    throw new Error(`Unable to update password: ${error.message}`);
  }
}
