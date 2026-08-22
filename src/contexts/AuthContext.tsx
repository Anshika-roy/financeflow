import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { hydrateDownstream } from '@/services/syncService';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isAuthEnabled: boolean;
  signInDemo: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const DEMO_AUTH_KEY = 'moneyai:demo-auth';

const buildDemoUser = (email: string): User => ({
  id: 'demo-user',
  email,
  app_metadata: { provider: 'demo' },
  user_metadata: { email },
  aud: 'authenticated',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  role: 'authenticated',
  confirmed_at: new Date().toISOString(),
  last_sign_in_at: new Date().toISOString(),
  email_confirmed_at: new Date().toISOString(),
  phone: '',
  phone_confirmed_at: null,
  confirmation_sent_at: null,
  invited_at: null,
  recovery_sent_at: null,
  email_change_sent_at: null,
  new_email: null,
  new_phone: null,
  is_anonymous: false,
  factors: [],
  identities: [],
} as unknown as User);

const buildDemoSession = (email: string): Session => ({
  access_token: 'demo-access-token',
  refresh_token: 'demo-refresh-token',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  token_type: 'bearer',
  user: buildDemoUser(email),
} as Session);

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  isAuthEnabled: false,
  signInDemo: async () => {},
  signOut: async () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const isAuthEnabled = isSupabaseConfigured();

  useEffect(() => {
    if (!isAuthEnabled) {
      const storedDemoAuth = localStorage.getItem(DEMO_AUTH_KEY);
      if (storedDemoAuth) {
        try {
          const parsed = JSON.parse(storedDemoAuth) as { email: string; password: string };
          const demoSession = buildDemoSession(parsed.email);
          setSession(demoSession);
          setUser(demoSession.user ?? null);
        } catch {
          localStorage.removeItem(DEMO_AUTH_KEY);
        }
      }
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
      if (session?.user) hydrateDownstream();
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
      if (session?.user) hydrateDownstream();
    });

    return () => subscription.unsubscribe();
  }, [isAuthEnabled]);

  const signInDemo = async (email: string, password: string) => {
    const normalizedEmail = email.trim();
    if (!normalizedEmail || !password.trim()) {
      throw new Error('Email and password are required');
    }

    localStorage.setItem(DEMO_AUTH_KEY, JSON.stringify({ email: normalizedEmail, password }));
    const demoSession = buildDemoSession(normalizedEmail);
    setSession(demoSession);
    setUser(demoSession.user ?? null);
  };

  const signOut = async () => {
    if (!isAuthEnabled) {
      localStorage.removeItem(DEMO_AUTH_KEY);
      setSession(null);
      setUser(null);
      return;
    }

    await supabase.auth.signOut();
  };

  const value = {
    user,
    session,
    loading,
    isAuthEnabled,
    signInDemo,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
