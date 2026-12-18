import { createContext, useContext, useState, type ReactNode } from 'react';
import { signin } from '../api/auth.api';
import type { SigninInput } from '../schemas/auth.schemas';
import type { User } from '../types/auth.types';
import { setAccessToken as setApiToken} from '../api/client';

interface AuthContextValue {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  login: (data: SigninInput) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  const login = async (data: SigninInput) => {
    const result = await signin(data);
    setApiToken(result.accessToken);
    setUser(result.user);
    setAccessToken(result.accessToken);
  };

  const logout = () => {
    setApiToken(null);
    setUser(null);
    setAccessToken(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, accessToken, isAuthenticated: !!accessToken, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}