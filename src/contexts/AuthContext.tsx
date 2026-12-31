import React, { createContext, useContext, useState } from 'react';
import { UserRole, UserSession } from '../types';

interface AuthContextValue {
  user: UserSession;
  isAuthenticated: boolean;
  login: (role: UserRole, displayName?: string) => void;
  logout: () => void;
  isAdmin: boolean;
}

const DEFAULT_USER: UserSession = {
  role: 'admin',
  displayName: 'CWS Outreach Admin (Demo)',
  email: 'outreach-demo@cws.local',
};

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserSession>(() => {
    try {
      const saved = localStorage.getItem('cws_user');
      if (saved) return JSON.parse(saved) as UserSession;
    } catch {
      // ignore
    }
    return DEFAULT_USER;
  });
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);

  const login = (role: UserRole, displayName?: string) => {
    const next: UserSession = {
      role,
      displayName:
        displayName?.trim() ||
        (role === 'admin' ? 'CWS Outreach Admin (Demo)' : 'CWS Trustee Viewer (Demo)'),
      email: role === 'admin' ? 'admin-demo@cws.local' : 'viewer-demo@cws.local',
    };
    setUser(next);
    setIsAuthenticated(true);
    localStorage.setItem('cws_user', JSON.stringify(next));
  };

  const logout = () => {
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        login,
        logout,
        isAdmin: user.role === 'admin',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
