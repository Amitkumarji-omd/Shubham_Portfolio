import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  fetchOwnerProfile,
  getCurrentSessionAndOwner,
  signOutOwner,
} from '../services/authService';
import type { OwnerProfile } from '../types/portfolio';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  ownerProfile: OwnerProfile | null;
  isOwner: boolean;
  loading: boolean;
  isPasswordRecovery: boolean;
  clearPasswordRecovery: () => void;
  refreshAuth: () => Promise<void>;
  signOut: () => Promise<void>;
  enterLocalDevMode: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [ownerProfile, setOwnerProfile] = useState<OwnerProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(false);
  const [localDevOwner, setLocalDevOwner] = useState<boolean>(() => {
    return sessionStorage.getItem('shubham_local_admin') === 'true';
  });

  const enterLocalDevMode = useCallback(() => {
    sessionStorage.setItem('shubham_local_admin', 'true');
    setLocalDevOwner(true);
  }, []);

  const refreshAuth = useCallback(async () => {
    if (!isSupabaseConfigured) {
      if (sessionStorage.getItem('shubham_local_admin') === 'true') {
        setLocalDevOwner(true);
      }
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const current = await getCurrentSessionAndOwner();
      setSession(current.session);
      setUser(current.user);
      setOwnerProfile(current.ownerProfile);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshAuth();

    if (!supabase) return;

    const { data: subscription } = supabase.auth.onAuthStateChange(
      (event, nextSession) => {
        if (event === 'PASSWORD_RECOVERY') {
          setIsPasswordRecovery(true);
        }

        setSession(nextSession);
        setUser(nextSession?.user ?? null);

        if (!nextSession?.user) {
          setOwnerProfile(null);
          setLoading(false);
          return;
        }

        // Verify owner membership from database (never trust user_metadata)
        void fetchOwnerProfile(nextSession.user.id).then((profile) => {
          setOwnerProfile(profile);
          setLoading(false);
        });
      }
    );

    return () => {
      subscription.subscription.unsubscribe();
    };
  }, [refreshAuth]);

  const signOut = useCallback(async () => {
    sessionStorage.removeItem('shubham_local_admin');
    setLocalDevOwner(false);
    if (isSupabaseConfigured) {
      await signOutOwner();
    }
    setSession(null);
    setUser(null);
    setOwnerProfile(null);
    setIsPasswordRecovery(false);
  }, []);

  const clearPasswordRecovery = useCallback(() => {
    setIsPasswordRecovery(false);
  }, []);

  const effectiveUser = user || (localDevOwner ? ({
    id: 'local-owner',
    email: 'iamak.182007@gmail.com',
  } as User) : null);

  const effectiveSession = session || (localDevOwner ? ({
    user: effectiveUser,
    access_token: 'local-token',
  } as Session) : null);

  const effectiveOwner = Boolean(
    (user && ownerProfile?.role === 'owner') || (!isSupabaseConfigured && localDevOwner)
  );

  return (
    <AuthContext.Provider
      value={{
        session: effectiveSession,
        user: effectiveUser,
        ownerProfile: ownerProfile || (localDevOwner ? {
          id: 'local-owner',
          email: 'iamak.182007@gmail.com',
          full_name: 'Portfolio Owner',
          role: 'owner',
          created_at: new Date().toISOString(),
        } : null),
        isOwner: effectiveOwner,
        loading,
        isPasswordRecovery,
        clearPasswordRecovery,
        refreshAuth,
        signOut,
        enterLocalDevMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>.');
  }
  return ctx;
}
