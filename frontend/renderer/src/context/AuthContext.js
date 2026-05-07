/**
 * context/AuthContext.js
 * Global authentication state management
 * Provides user session across all components
 */

import React, { createContext, useContext, useState, useCallback } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Login: calls Electron IPC → main process mock auth
   * In production: main process forwards to FastAPI
   */
  const login = useCallback(async (email, password) => {
    setIsLoading(true);
    try {
      // Use Electron IPC if available, else fall back to mock
      let result;
      if (window.electronAPI) {
        result = await window.electronAPI.login({ email, password });
      } else {
        // Browser dev fallback
        await new Promise(r => setTimeout(r, 800));
        if (email === 'teacher@school.edu' && password === 'teacher123') {
          result = { success: true, user: { id: 'U001', name: 'Dr. Sarah Mitchell', email, role: 'Teacher' } };
        } else if (email === 'admin@school.edu' && password === 'admin123') {
          result = { success: true, user: { id: 'U002', name: 'Admin User', email, role: 'Admin' } };
        } else if (email === 'parv@school.edu' && password === 'parv123') {
          result = { success: true, user: { id: 'U003', name: 'Parv Verma', email, role: 'Student' } };
        } else {
          result = { success: false, error: 'Invalid email or password.' };
        }
      }

      if (result.success) {
        setUser(result.user);
        return { success: true };
      } else {
        return { success: false, error: result.error };
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
