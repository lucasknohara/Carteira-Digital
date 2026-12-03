import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { apiPaths, apiRequest } from '../lib/api';
import type { LoginResponse, Usuario } from '../types/api';

interface RegisterPayload {
  nome: string;
  email: string;
  senha: string;
}

interface AuthContextValue {
  user: Usuario | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, senha: string) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
}

interface AuthState {
  token: string | null;
  user: Usuario | null;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readStoredAuth(): AuthState {
  try {
    const token = sessionStorage.getItem('dw_token');
    const rawUser = sessionStorage.getItem('dw_user');

    if (!token || !rawUser) {
      sessionStorage.removeItem('dw_token');
      sessionStorage.removeItem('dw_user');

      return { token: null, user: null };
    }

    const parsedUser: unknown = JSON.parse(rawUser);

    if (
      typeof parsedUser !== 'object' ||
      parsedUser === null ||
      !('id' in parsedUser) ||
      !('nome' in parsedUser) ||
      !('email' in parsedUser) ||
      typeof parsedUser.id !== 'number' ||
      typeof parsedUser.nome !== 'string' ||
      typeof parsedUser.email !== 'string'
    ) {
      sessionStorage.removeItem('dw_token');
      sessionStorage.removeItem('dw_user');

      return { token: null, user: null };
    }

    return {
      token,
      user: parsedUser as Usuario,
    };
  } catch {
    sessionStorage.removeItem('dw_token');
    sessionStorage.removeItem('dw_user');

    return { token: null, user: null };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>(readStoredAuth);

  const { token, user } = authState;

  const login = useCallback(async (email: string, senha: string) => {
    const result = await apiRequest<LoginResponse>(apiPaths.login, {
      method: 'POST',
      auth: false,
      body: JSON.stringify({
        email,
        senha,
      }),
    });

    if (
      typeof result.token !== 'string' ||
      !result.token ||
      !result.usuario
    ) {
      throw new Error('Resposta de autenticação inválida.');
    }

    sessionStorage.setItem('dw_token', result.token);
    sessionStorage.setItem('dw_user', JSON.stringify(result.usuario));

    setAuthState({
      token: result.token,
      user: result.usuario,
    });
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    await apiRequest<unknown>(apiPaths.register, {
      method: 'POST',
      auth: false,
      body: JSON.stringify(payload),
    });

    await login(payload.email, payload.senha);

  }, [login]);

  const logout = useCallback(() => {
    sessionStorage.removeItem('dw_token');
    sessionStorage.removeItem('dw_user');

    setAuthState({
      token: null,
      user: null,
    });
  }, []);

  // Encerra a sessão quando uma requisição autenticada recebe HTTP 401.
  useEffect(() => {
    window.addEventListener('dw:unauthorized', logout);

    return () => {
      window.removeEventListener('dw:unauthorized', logout);
    };
  }, [logout]);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    token,
    isAuthenticated: Boolean(token),
    login,
    register,
    logout,
  }), [user, token, login, register, logout]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth precisa ser utilizado dentro de AuthProvider.'
    );
  }

  return context;
}
