import { createContext, useContext, useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { Usuario, LoginPayload, RegisterPayload, LoginResponse, CreateUserResponse } from '../../models/user';
import { useCartHybrid } from '../hooks/useCartHybrid';

interface AuthContextProps {
  user: Usuario | null;
  loading: boolean;
  error: string | null;
  setError: (err: string | null) => void;
  login: (payload: LoginPayload) => Promise<{ success: boolean; message?: string; user?: Usuario }>;
  register: (payload: RegisterPayload) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  refresh: () => Promise<Usuario | null>;
  setUser: (u: Usuario | null) => void;
  updateUser: (u: Usuario) => void;
}

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

// ─── Helper global — inyecta JWT en TODAS las peticiones autenticadas ────────
export const authFetch = (url: string, options: RequestInit = {}) => {
  const token = localStorage.getItem('aurem_token');
  const isFormData = options.body instanceof FormData;
  return fetch(url, {
    ...options,
    headers: {
      // No poner Content-Type si es FormData (el browser lo pone con boundary)
      ...(!isFormData ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { syncLocalToBackend, clearCart } = useCartHybrid(!!user);

  const fetchMe = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/usuarios/me');
      if (!res.ok) { setUser(null); setLoading(false); return null; }
      const data = await res.json();
      setUser(data || null);
      setLoading(false);
      return data;
    } catch {
      setUser(null);
      setLoading(false);
      return null;
    }
  }, []);

  useEffect(() => { void fetchMe(); }, [fetchMe]);

  const login = useCallback(
    async (payload: LoginPayload): Promise<{ success: boolean; message?: string; user?: Usuario }> => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/usuarios/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data: LoginResponse = await res.json();

        if (!res.ok || !data.usuario) {
          setError(data.message || 'Error al iniciar sesión');
          setLoading(false);
          setUser(null);
          return { success: false, message: data.message };
        }

        // Guardar token JWT en localStorage
        if (data.token) localStorage.setItem('aurem_token', data.token);

        await syncLocalToBackend();
        setUser(data.usuario);
        setLoading(false);
        return { success: true, user: data.usuario };
      } catch {
        setError('Error de red');
        setLoading(false);
        setUser(null);
        return { success: false, message: 'Error de red' };
      }
    },
    [syncLocalToBackend]
  );

  const register = useCallback(async (payload: RegisterPayload): Promise<{ success: boolean; message?: string }> => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/usuarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data: CreateUserResponse | { message?: string } = await res.json();
      if (!res.ok || !('id' in data)) {
        setError((data as any).message || 'Error al registrarse');
        setLoading(false);
        return { success: false, message: (data as any).message };
      }
      setLoading(false);
      return { success: true };
    } catch {
      setError('Error de red');
      setLoading(false);
      return { success: false, message: 'Error de red' };
    }
  }, []);

  const logout = useCallback(async () => {
    setLoading(true);
    setError(null);
    try { await authFetch('/api/usuarios/logout', { method: 'POST' }); } catch { }
    localStorage.removeItem('aurem_token');
    setUser(null);
    await clearCart();
    setLoading(false);
  }, [clearCart]);

  const updateUser = useCallback((updatedUser: Usuario) => { setUser(updatedUser); }, []);

  return (
    <AuthContext.Provider value={{ user, loading, error, setError, login, register, logout, refresh: fetchMe, setUser, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
