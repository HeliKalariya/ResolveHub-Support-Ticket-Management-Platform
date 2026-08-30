import { createContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { User } from '../types';
import * as auth from '../services/authService';
import { currentUser } from '../services/userService';

type ContextValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<string>;
  completeGoogleLogin: (token: string) => Promise<void>;
  logout: () => void;
};

export const AuthContext = createContext<ContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const raw = localStorage.getItem('resolvehub_user');
    if (raw) setUser(JSON.parse(raw));
    setLoading(false);
  }, []);

  const save = (session: { token: string; user: User }) => {
    localStorage.setItem('resolvehub_token', session.token);
    localStorage.setItem('resolvehub_user', JSON.stringify(session.user));
    setUser(session.user);
  };

  const logout = () => {
    localStorage.removeItem('resolvehub_token');
    localStorage.removeItem('resolvehub_user');
    setUser(null);
  };

  const completeGoogleLogin = async (token: string) => {
    localStorage.setItem('resolvehub_token', token);
    try {
      const googleUser = await currentUser();
      save({ token, user: googleUser });
    } catch (error) {
      logout();
      throw error;
    }
  };

  return <AuthContext.Provider value={{
    user,
    loading,
    login: async (email, password) => save(await auth.login(email, password)),
    register: async (name, email, password) => (await auth.register(name, email, password)).message,
    completeGoogleLogin,
    logout,
  }}>{children}</AuthContext.Provider>;
}

