
import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import * as authService from '../services/authService';
import { supabase, isSupabaseConfigured } from '../supabaseClient';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<User>;
  logout: () => void;
  signup: (name: string, email: string, pass: string) => Promise<User>;
  updateUser: (user: User) => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initial fetch
    const fetchSession = async () => {
      try {
        const currentUser = await authService.getCurrentUser();
        setUser(currentUser);
      } catch (error) {
        console.error("Error fetching session", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSession();

    // Listen for changes only if Supabase is configured
    if (isSupabaseConfigured) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (session?.user) {
          // Refresh user data including profile
          const currentUser = await authService.getCurrentUser();
          setUser(currentUser);
        } else {
          // CRITICAL FIX: Do not clear the user if we are in "Mock/Demo Mode"
          // This prevents the app from redirecting to login when the Supabase session is null
          // but the local demo user is active.
          if (!authService.isMockUserActive()) {
            setUser(null);
          }
        }
        setLoading(false);
      });

      return () => {
        subscription.unsubscribe();
      };
    }
  }, []);

  const login = async (email: string, pass: string) => {
    const loggedInUser = await authService.login(email, pass);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const signup = async (name: string, email: string, pass: string) => {
    const newUser = await authService.signup(name, email, pass);
    setUser(newUser);
    return newUser;
  };

  const updateUser = async (updatedUser: User) => {
    await authService.updateUser(updatedUser);
    setUser(updatedUser);
  };

  const value = { user, loading, login, logout, signup, updateUser };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
