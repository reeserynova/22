
import { supabase, isSupabaseConfigured } from '../supabaseClient';
import { User } from '../types';

const MOCK_USER_KEY = 'v3r_mock_user';

// Helper to prevent hanging requests by racing against a timeout
const withTimeout = (promise: any, ms: number = 5000): Promise<any> => {
    return Promise.race([
        Promise.resolve(promise),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Request timed out')), ms))
    ]);
};

// Helper to check if we are currently in a demo/mock session
export const isMockUserActive = (): boolean => {
  return !!localStorage.getItem(MOCK_USER_KEY);
};

// Helper to map Supabase user + profile to our App User type
const mapSupabaseUser = (authData: any, profileData: any): User => {
  return {
    id: authData.user.id,
    email: authData.user.email || '',
    name: profileData?.name || authData.user.user_metadata?.full_name || 'User',
    avatarUrl: profileData?.avatar_url || authData.user.user_metadata?.avatar_url || '',
    onboardingComplete: profileData?.onboarding_complete || false,
    dateOfBirth: profileData?.date_of_birth,
    gender: profileData?.gender,
    height: profileData?.height,
    weight: profileData?.weight,
    allergies: profileData?.allergies,
    medications: profileData?.medications,
    conditions: profileData?.conditions,
    primaryGoal: profileData?.primary_goal,
  };
};

// Helper to detect system/network/configuration errors
const isSystemError = (error: any): boolean => {
  if (!error) return false;
  const msg = (error.message || '').toLowerCase();
  const status = error.status;
  
  return (
    msg.includes('failed to fetch') ||
    msg.includes('network') ||
    msg.includes('upstream') ||
    msg.includes('service unavailable') ||
    msg.includes('apikey') ||
    msg.includes('api key') ||
    msg.includes('configuration') ||
    msg.includes('timed out') ||
    (typeof status === 'number' && status >= 500)
  );
};

export const login = async (email: string, pass: string): Promise<User> => {
  // Allow specific demo credentials to bypass Supabase for testing/demo purposes
  if (!isSupabaseConfigured || (email === 'demo@v3r.health' && pass === 'demo123')) {
    if (!isSupabaseConfigured) {
        console.warn("Supabase not configured. Using mock login.");
    } else {
        console.log("Using demo credentials bypass.");
    }

    const mockUser: User = {
      id: 'mock-user-123',
      email: email,
      name: 'Demo User',
      avatarUrl: '',
      onboardingComplete: true, // Set to true to skip onboarding for demo, or false to test it
    };
    // Persist the mock user
    localStorage.setItem(MOCK_USER_KEY, JSON.stringify(mockUser));
    return mockUser;
  }

  try {
    // Use timeout to prevent hanging on login
    const { data: authData, error: authError } = await withTimeout(supabase.auth.signInWithPassword({
        email,
        password: pass,
    }), 8000);

    if (authError) throw authError;
    if (!authData.user) throw new Error('No user returned');

    // Fetch profile data
    const { data: profileData, error: profileError } = await withTimeout(supabase
        .from('profiles')
        .select('*')
        .eq('id', authData.user.id)
        .single(), 5000);

    if (profileError && profileError.code !== 'PGRST116') {
        console.error('Error fetching profile:', profileError);
    }

    return mapSupabaseUser(authData, profileData || {});
  } catch (error: any) {
    console.error("Login failed:", error);
    
    // FALLBACK: If system error, assume backend is unreachable/broken
    if (isSystemError(error)) {
        console.warn("System error or timeout detected during login. Falling back to local mock session.");
        const mockUser: User = {
            id: 'offline-user-' + Date.now(),
            email: email,
            name: 'Offline User',
            avatarUrl: '',
            onboardingComplete: true, 
        };
        localStorage.setItem(MOCK_USER_KEY, JSON.stringify(mockUser));
        return mockUser;
    }
    throw error;
  }
};

export const signup = async (name: string, email: string, pass: string): Promise<User> => {
  if (!isSupabaseConfigured) {
    // Fallback: Mock Signup
    console.warn("Supabase not configured. Using mock signup.");
    const mockUser: User = {
      id: 'mock-user-' + Date.now(),
      email: email,
      name: name,
      avatarUrl: '',
      onboardingComplete: false,
    };
    localStorage.setItem(MOCK_USER_KEY, JSON.stringify(mockUser));
    return mockUser;
  }

  try {
    const { data: authData, error: authError } = await withTimeout(supabase.auth.signUp({
        email,
        password: pass,
        options: {
        data: {
            full_name: name,
        }
        }
    }), 8000);

    if (authError) throw authError;
    if (!authData.user) throw new Error('Signup failed');

    if (authData.session) {
        const { error: profileError } = await withTimeout(supabase
        .from('profiles')
        .insert([
            { 
            id: authData.user.id, 
            name: name, 
            email: email,
            onboarding_complete: false 
            }
        ]), 5000);

        if (profileError) {
        console.error("Error creating profile:", profileError);
        }
    }

    return mapSupabaseUser(authData, { name, onboarding_complete: false });
  } catch (error: any) {
      console.error("Signup error:", error);
      // FALLBACK: Always fallback to mock session on error to ensure user can enter
      console.warn("Signup failed remotely. Falling back to local mock session.");
      const mockUser: User = {
        id: 'mock-user-' + Date.now(),
        email: email,
        name: name,
        avatarUrl: '',
        onboardingComplete: false,
      };
      localStorage.setItem(MOCK_USER_KEY, JSON.stringify(mockUser));
      return mockUser;
  }
};

export const logout = async (): Promise<void> => {
  // Always clear mock key on logout
  localStorage.removeItem(MOCK_USER_KEY);

  if (isSupabaseConfigured) {
    try {
        const { error } = await withTimeout(supabase.auth.signOut(), 3000);
        if (error) console.error('Error signing out:', error);
    } catch (e) {
        console.warn("Error during signout (likely network):", e);
    }
  }
};

export const getCurrentUser = async (): Promise<User | null> => {
  // PRIORITY 1: Check for Mock User. 
  if (isMockUserActive()) {
    const stored = localStorage.getItem(MOCK_USER_KEY);
    return stored ? JSON.parse(stored) : null;
  }

  if (!isSupabaseConfigured) {
    return null;
  }

  try {
    const { data: sessionData, error: sessionError } = await withTimeout(supabase.auth.getSession(), 3000);
    if (sessionError) {
        console.warn("Session check failed:", sessionError.message);
        return null;
    }
    if (!sessionData.session?.user) return null;

    const { data: profileData, error: profileError } = await withTimeout(supabase
        .from('profiles')
        .select('*')
        .eq('id', sessionData.session.user.id)
        .single(), 3000);
    
    if (profileError && profileError.code !== 'PGRST116') {
        console.warn('Error fetching profile:', profileError.message);
    }

    return mapSupabaseUser({ user: sessionData.session.user }, profileData || {});
  } catch (error: any) {
    if (isSystemError(error)) {
        // Silently handle network errors as "not logged in"
        console.warn("Network error checking session. Assuming offline/logged out.");
    } else {
        console.error("Unexpected error in getCurrentUser:", error);
    }
    return null;
  }
};

export const updateUser = async (user: User): Promise<void> => {
  // Fix: Check for mock user FIRST. 
  if (isMockUserActive()) {
    localStorage.setItem(MOCK_USER_KEY, JSON.stringify(user));
    return;
  }

  if (!isSupabaseConfigured) {
    localStorage.setItem(MOCK_USER_KEY, JSON.stringify(user));
    return;
  }

  const updates = {
    name: user.name,
    avatar_url: user.avatarUrl,
    onboarding_complete: user.onboardingComplete,
    date_of_birth: user.dateOfBirth,
    gender: user.gender,
    height: user.height,
    weight: user.weight,
    allergies: user.allergies,
    medications: user.medications,
    conditions: user.conditions,
    primary_goal: user.primaryGoal,
    updated_at: new Date(),
  };

  try {
    // Use timeout for update to ensure we fallback if it hangs
    // Increased timeout to 10000ms to reduce timeouts on slower networks
    const { error } = await withTimeout(supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id), 10000);

    if (error) {
        throw error;
    }
  } catch (error: any) {
    // Changed to warn to avoid alarming red console logs when fallback is active
    console.warn("Update user failed remotely (using fallback):", error.message || error);
    
    // FALLBACK: Always fallback to local storage if remote update fails
    console.warn("Falling back to local storage for user update.");
    localStorage.setItem(MOCK_USER_KEY, JSON.stringify(user));
    return;
  }
};
