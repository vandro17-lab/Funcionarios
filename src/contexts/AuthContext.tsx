import React, { createContext, useContext, useState } from 'react';
import type { Funcionario } from '../types';

interface AuthState {
  usuario: Funcionario | null;
  perfilAtivo: string | null;
}

interface AuthContextValue extends AuthState {
  login: (funcionario: Funcionario, perfil: string) => void;
  logout: () => void;
  setSenha: (funcionarioId: string, senha: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({ usuario: null, perfilAtivo: null });

  const login = (funcionario: Funcionario, perfil: string) => {
    setState({ usuario: funcionario, perfilAtivo: perfil });
  };

  const logout = () => {
    setState({ usuario: null, perfilAtivo: null });
  };

  const setSenha = (_funcionarioId: string, _senha: string) => {
    // Handled via DBContext in Login page
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout, setSenha }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
