import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import { authApi } from '../api/endpoints';

const AuthContext = createContext(null);
const USER_KEY = 'bocra_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sync local state from the Supabase profile row whenever the session changes.
  const syncFromSession = async (session) => {
    if (!session) {
      setUser(null);
      setToken(null);
      localStorage.removeItem(USER_KEY);
      return;
    }
    try {
      const { data: profile } = await supabase
        .from('users')
        .select('id, name, email, role')
        .eq('id', session.user.id)
        .single();
      if (profile) {
        setUser(profile);
        setToken(session.access_token);
        localStorage.setItem(USER_KEY, JSON.stringify(profile));
      }
    } catch {
      // Profile row not yet created (possible race on sign-up).
      // Fall back to minimal user object from auth metadata.
      const minimal = {
        id: session.user.id,
        email: session.user.email,
        name: session.user.user_metadata?.name ?? session.user.email,
        role: session.user.user_metadata?.role ?? 'CITIZEN',
      };
      setUser(minimal);
      setToken(session.access_token);
      localStorage.setItem(USER_KEY, JSON.stringify(minimal));
    }
  };

  useEffect(() => {
    // Load existing session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      syncFromSession(session).finally(() => setLoading(false));
    });

    // Subscribe to future auth events (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        syncFromSession(session);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const login = async (payload) => {
    const { data } = await authApi.login(payload);
    setUser(data.user);
    setToken(data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await authApi.register(payload);
    // If email confirmation is disabled, session is returned immediately.
    // If confirmation is required, token will be null until user verifies email.
    if (data.token) {
      setUser(data.user);
      setToken(data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    }
    return data.user;
  };

  const logout = async () => {
    await authApi.logout();
    setUser(null);
    setToken(null);
    localStorage.removeItem(USER_KEY);
  };

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      loading,
      login,
      register,
      logout,
    }),
    [user, token, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
