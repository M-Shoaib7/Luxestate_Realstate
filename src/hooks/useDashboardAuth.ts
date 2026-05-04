'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

const STORAGE_KEY = 'luxestate_auth';
const DEMO_EMAIL = 'admin@luxestate.pk';
const DEMO_PASSWORD = 'admin123';
const SESSION_TTL = 24 * 60 * 60 * 1000;

interface AuthSession {
  email: string;
  name: string;
  loginAt: number;
}

export function useDashboardAuth() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: AuthSession = JSON.parse(stored);
        if (Date.now() - parsed.loginAt < SESSION_TTL) {
          setSession(parsed);
        } else {
          localStorage.removeItem(STORAGE_KEY);
        }
      }
    } catch {}
    setLoading(false);
  }, []);

  const login = useCallback((email: string, password: string): boolean => {
    if (email === DEMO_EMAIL && password === DEMO_PASSWORD) {
      const sess: AuthSession = { email, name: 'Admin', loginAt: Date.now() };
      setSession(sess);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sess));
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setSession(null);
    localStorage.removeItem(STORAGE_KEY);
    router.push('/dashboard/login');
  }, [router]);

  const isAuthenticated = session !== null;

  return { session, loading, login, logout, isAuthenticated };
}
