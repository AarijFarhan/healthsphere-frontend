import { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from 'react';
import { authApi } from '../api/endpoints';
import { connectSocket, disconnectSocket } from '../lib/socket';

interface User {
  id: string;
  email: string;
  role: 'patient' | 'clinician' | 'admin';
  patient?: { id: string; fullName: string; [key: string]: any } | null;
  clinician?: {
    id: string;
    fullName: string;
    specialty?: string;
    facilityName?: string;
    licenseNo?: string;
    [key: string]: any;
  } | null;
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

function restoreUser(): User | null {
  try {
    const token = localStorage.getItem('hs_token');
    const saved = localStorage.getItem('hs_user');
    if (!token || token === 'demo-jwt-token' || !saved) return null;

    const parsed = JSON.parse(saved) as User;
    const savedProfile = localStorage.getItem('hs_profile');
    if (savedProfile) {
      const profile = JSON.parse(savedProfile);
      if (parsed.role === 'patient') parsed.patient = profile;
      else if (parsed.role === 'clinician') parsed.clinician = profile;
    }
    return parsed;
  } catch {
    clearSession();
    return null;
  }
}

function clearSession() {
  localStorage.removeItem('hs_token');
  localStorage.removeItem('hs_user');
  localStorage.removeItem('hs_profile');
  localStorage.removeItem('hs_refresh_token');
}

function persistSession(u: User, token: string) {
  localStorage.setItem('hs_token', token);
  const { patient, clinician, ...core } = u;
  localStorage.setItem('hs_user', JSON.stringify(core));
  if (patient) localStorage.setItem('hs_profile', JSON.stringify(patient));
  else if (clinician) localStorage.setItem('hs_profile', JSON.stringify(clinician));
  else localStorage.removeItem('hs_profile');
}

function toUser(data: any): User {
  return {
    id: data.id,
    email: data.email,
    role: data.role,
    patient: data.patient || null,
    clinician: data.clinician || null,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(restoreUser);
  const [loading, setLoading] = useState(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  useEffect(() => {
    if (!localStorage.getItem('hs_token')) return;
    authApi.me()
      .then((res) => {
        const verified = toUser(res.data);
        if (mountedRef.current) {
          persistSession(verified, localStorage.getItem('hs_token') as string);
          setUser(verified);
          connectSocket();
        }
      })
      .catch((err) => {
        // Keep the session on rate limits and network errors
        if (err?.response?.status !== 401) {
          connectSocket();
          return;
        }
        disconnectSocket();
        clearSession();
        if (mountedRef.current) setUser(null);
      });
  }, []);

  const setUserAndPersist = useCallback((u: User | null, token?: string) => {
    if (!mountedRef.current) return;
    if (u) {
      persistSession(u, token || localStorage.getItem('hs_token') || '');
      setUser(u);
    } else {
      clearSession();
      setUser(null);
    }
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<User> => {
    setLoading(true);
    try {
      const auth = await authApi.login(email, password);
      const token = auth.data.accessToken;
      localStorage.setItem('hs_token', token);
      if (auth.data.refreshToken) localStorage.setItem('hs_refresh_token', auth.data.refreshToken);
      else localStorage.removeItem('hs_refresh_token');

      let verified: User;
      try {
        verified = toUser((await authApi.me()).data);
      } catch {
        verified = toUser(auth.data.user);
      }

      // Read from storage: the token may have been refreshed while loading the profile
      setUserAndPersist(verified);
      // Reconnect so the socket never keeps a previous user's identity
      disconnectSocket();
      connectSocket();
      return verified;
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [setUserAndPersist]);

  const loginDemo = useCallback(async (email: string): Promise<User> =>
    login(email, 'demo123'), [login]);

  const logout = useCallback(() => {
    // Best effort: the local session is cleared even if this request fails
    const refreshToken = localStorage.getItem('hs_refresh_token');
    if (refreshToken) authApi.logout(refreshToken).catch(() => {});
    disconnectSocket();
    clearSession();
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
