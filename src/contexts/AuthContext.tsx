import { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from 'react';

interface User {
  id: string;
  email: string;
  role: 'patient' | 'clinician' | 'admin';
  patient?: { id: string; fullName: string } | null;
  clinician?: { id: string; fullName: string } | null;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  loginDemo: (email: string) => Promise<User>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: async () => ({} as User),
  loginDemo: async () => ({} as User),
  logout: () => {},
  isAuthenticated: false,
});

// ── Demo user data (matches seed) ──
const DEMO_USERS: Record<string, User> = {
  'patient@demo.com': {
    id: 'patient-demo-id',
    email: 'patient@demo.com',
    role: 'patient',
    patient: { id: 'patient-1-id', fullName: 'Ahmed Khan' },
    clinician: null,
  },
  'clinician@demo.com': {
    id: 'clinician-demo-id',
    email: 'clinician@demo.com',
    role: 'clinician',
    patient: null,
    clinician: { id: 'clinician-1-id', fullName: 'Dr. Sarah Williams' },
  },
  'admin@demo.com': {
    id: 'admin-demo-id',
    email: 'admin@demo.com',
    role: 'admin',
    patient: null,
    clinician: null,
  },
};

// ── Helper: restore user from localStorage (synchronous) ──
function restoreUser(): User | null {
  try {
    const token = localStorage.getItem('hs_token');
    const saved = localStorage.getItem('hs_user');
    if (!token || !saved) return null;

    const parsed = JSON.parse(saved) as User;
    const savedProfile = localStorage.getItem('hs_profile');
    if (savedProfile) {
      const profile = JSON.parse(savedProfile);
      if (parsed.role === 'patient') parsed.patient = profile;
      else if (parsed.role === 'clinician') parsed.clinician = profile;
    }
    return parsed;
  } catch {
    localStorage.removeItem('hs_token');
    localStorage.removeItem('hs_user');
    localStorage.removeItem('hs_profile');
    return null;
  }
}

function persistSession(u: User) {
  localStorage.setItem('hs_token', 'demo-jwt-token');
  const { patient, clinician, ...core } = u;
  localStorage.setItem('hs_user', JSON.stringify(core));
  if (patient) localStorage.setItem('hs_profile', JSON.stringify(patient));
  else if (clinician) localStorage.setItem('hs_profile', JSON.stringify(clinician));
  else localStorage.removeItem('hs_profile');
}

export function AuthProvider({ children }: { children: ReactNode }) {
  // Initialize from localStorage synchronously via lazy initializer — NO loading flash
  const [user, setUser] = useState<User | null>(restoreUser);
  const [loading, setLoading] = useState(false); // starts false since init is sync
  const mountedRef = useRef(true);

  // Cleanup on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const setUserAndPersist = useCallback((u: User | null) => {
    if (!mountedRef.current) return;
    if (u) {
      persistSession(u);
      setUser(u);
    } else {
      localStorage.removeItem('hs_token');
      localStorage.removeItem('hs_user');
      localStorage.removeItem('hs_profile');
      setUser(null);
    }
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<User> => {
    setLoading(true);
    // Small delay so loading state is visible in LoginPage
    await new Promise((r) => setTimeout(r, 300));

    const demoUser = DEMO_USERS[email];
    const finalUser = demoUser || {
      id: 'fallback-id',
      email,
      role: (email.includes('clinician') ? 'clinician' : email.includes('admin') ? 'admin' : 'patient') as User['role'],
      patient: email.includes('clinician') || email.includes('admin') ? null : { id: 'patient-1-id', fullName: 'Demo User' },
      clinician: email.includes('clinician') ? { id: 'clinician-1-id', fullName: 'Dr. Demo' } : null,
    };

    if (mountedRef.current) {
      persistSession(finalUser);
      setUser(finalUser);
      setLoading(false);
    }
    return finalUser;
  }, []);

  const loginDemo = useCallback(async (email: string): Promise<User> => {
    const demoUser = DEMO_USERS[email];
    if (demoUser) {
      setLoading(true);
      await new Promise((r) => setTimeout(r, 200));
      if (mountedRef.current) {
        persistSession(demoUser);
        setUser(demoUser);
        setLoading(false);
      }
      return demoUser;
    }
    return login(email, 'demo123');
  }, [login]);

  const logout = useCallback(() => {
    localStorage.removeItem('hs_token');
    localStorage.removeItem('hs_user');
    localStorage.removeItem('hs_profile');
    if (mountedRef.current) setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      login,
      loginDemo,
      logout,
      isAuthenticated: !!user,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
