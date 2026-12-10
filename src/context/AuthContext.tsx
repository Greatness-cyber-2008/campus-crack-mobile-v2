import { Session } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState, AppStateStatus } from 'react-native';

import { isSupabaseConfigured, supabase } from '@/lib/supabase';

interface AuthContextValue {
  session: Session | null;
  isLoading: boolean;
  isRecoveryFlow: boolean;
  authNotice: string | null;
  clearAuthNotice: () => void;
  setRecoveryFlow: (active: boolean) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const SIGNED_OUT_NOTICE =
  'You were signed out on this device (your session expired or another device signed in). Please sign in again.';

function parseAuthParamsFromUrl(url: string): {
  code?: string;
  accessToken?: string;
  refreshToken?: string;
  type?: string;
} {
  const result: {
    code?: string;
    accessToken?: string;
    refreshToken?: string;
    type?: string;
  } = {};

  try {
    const [, queryAndHash] = url.split('?');
    const [queryPart, hashPart] = (queryAndHash ?? '').split('#');
    const fallbackHash = !queryAndHash && url.includes('#') ? url.split('#')[1] : '';

    const searchParams = new URLSearchParams(queryPart || '');
    const hashParams = new URLSearchParams(hashPart || fallbackHash || '');

    result.code = searchParams.get('code') ?? hashParams.get('code') ?? undefined;
    result.accessToken =
      hashParams.get('access_token') ?? searchParams.get('access_token') ?? undefined;
    result.refreshToken =
      hashParams.get('refresh_token') ?? searchParams.get('refresh_token') ?? undefined;
    result.type = hashParams.get('type') ?? searchParams.get('type') ?? undefined;
  } catch {
    // Ignore malformed URLs.
  }

  return result;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured);
  const [isRecoveryFlow, setIsRecoveryFlow] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const hadSessionRef = useRef(false);
  const manualSignOutRef = useRef(false);

  const clearAuthNotice = useCallback(() => {
    setAuthNotice(null);
  }, []);

  const handleForcedSignOut = useCallback(async () => {
    hadSessionRef.current = false;
    setSession(null);
    setIsRecoveryFlow(false);
    setAuthNotice(SIGNED_OUT_NOTICE);
    try {
      await supabase.auth.signOut({ scope: 'local' });
    } catch {
      // Ignore local cleanup errors.
    }
  }, []);

  const handleIncomingUrl = useCallback(async (url: string | null) => {
    if (!url || !isSupabaseConfigured) return;

    const { code, accessToken, refreshToken, type } = parseAuthParamsFromUrl(url);
    const isPasswordReset = url.includes('update-password') || type === 'recovery';

    if (isPasswordReset) {
      setIsRecoveryFlow(true);
    }

    try {
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
          setAuthNotice(error.message);
        }
      } else if (accessToken && refreshToken) {
        const { error } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
        if (error) {
          setAuthNotice(error.message);
        }
      }
    } catch {
      setAuthNotice('Could not verify the password reset link. Please request a new one.');
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      return;
    }

    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!mounted) return;
        if (error) {
          void handleForcedSignOut();
        } else {
          setSession(data.session);
          hadSessionRef.current = Boolean(data.session);
        }
      })
      .catch(() => {
        if (mounted) {
          void handleForcedSignOut();
        }
      })
      .finally(() => {
        if (mounted) {
          setIsLoading(false);
        }
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return;

      if (event === 'PASSWORD_RECOVERY') {
        setIsRecoveryFlow(true);
      }

      if (event === 'SIGNED_OUT') {
        const wasSignedIn = hadSessionRef.current;
        const wasManual = manualSignOutRef.current;
        hadSessionRef.current = false;
        manualSignOutRef.current = false;
        setSession(null);
        setIsRecoveryFlow(false);
        if (wasSignedIn && !wasManual) {
          setAuthNotice(SIGNED_OUT_NOTICE);
        }
        return;
      }

      if (event === 'TOKEN_REFRESHED' && !nextSession && hadSessionRef.current) {
        void handleForcedSignOut();
        return;
      }

      setSession(nextSession);
      if (nextSession) {
        hadSessionRef.current = true;
      }
    });

    if (AppState.currentState === 'active') {
      supabase.auth.startAutoRefresh();
    }

    const appStateSub = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        supabase.auth.startAutoRefresh();
        if (hadSessionRef.current) {
          supabase.auth
            .refreshSession()
            .then(({ data, error }) => {
              if (!mounted) return;
              if (error || !data.session) {
                void handleForcedSignOut();
              }
            })
            .catch(() => {
              if (mounted) {
                void handleForcedSignOut();
              }
            });
        }
      } else {
        supabase.auth.stopAutoRefresh();
      }
    });

    Linking.getInitialURL().then((url) => {
      if (mounted) {
        void handleIncomingUrl(url);
      }
    });
    const linkingSub = Linking.addEventListener('url', ({ url }) => {
      void handleIncomingUrl(url);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
      appStateSub.remove();
      linkingSub.remove();
    };
  }, [handleForcedSignOut, handleIncomingUrl]);

  const signOut = useCallback(async () => {
    manualSignOutRef.current = true;
    setIsRecoveryFlow(false);
    setAuthNotice(null);
    try {
      await supabase.auth.signOut();
    } finally {
      hadSessionRef.current = false;
      setSession(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isLoading,
      isRecoveryFlow,
      authNotice,
      clearAuthNotice,
      setRecoveryFlow: setIsRecoveryFlow,
      signOut,
    }),
    [session, isLoading, isRecoveryFlow, authNotice, clearAuthNotice, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
