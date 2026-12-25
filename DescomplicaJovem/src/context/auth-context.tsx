import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  getMeRequest,
  loginRequest,
  registerRequest,
  type User,
} from '@/services/api';
import { deleteToken, getToken, saveToken } from '@/services/storage';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string, keepSignedIn?: boolean) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string,
    confirmPassword: string
  ) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Ao abrir a app, verifica se existe um token guardado e restaura a sessão
  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const storedToken = await getToken();
        if (!storedToken) return;

        const { user: currentUser } = await getMeRequest(storedToken);
        if (active) {
          setToken(storedToken);
          setUser(currentUser);
        }
      } catch {
        // Token inválido, expirado ou servidor inacessível: limpa a sessão local
        await deleteToken();
        if (active) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  const login = async (email: string, password: string, keepSignedIn = true) => {
    const response = await loginRequest({ email, password });
    if (keepSignedIn) {
      await saveToken(response.token);
    } else {
      await deleteToken();
    }
    setToken(response.token);
    setUser(response.user);
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    confirmPassword: string
  ) => {
    const response = await registerRequest({ name, email, password, confirmPassword });
    await saveToken(response.token);
    setToken(response.token);
    setUser(response.user);
  };

  const logout = async () => {
    await deleteToken();
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de um AuthProvider.');
  }
  return context;
}
