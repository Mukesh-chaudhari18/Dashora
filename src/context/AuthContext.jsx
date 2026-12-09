import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [status, setStatus] = useState('loading');
  const [user, setUser] = useState(null);
  const [serviceError, setServiceError] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/api/auth/me')
      .then(({ user: currentUser }) => {
        if (!active) return;
        setUser(currentUser);
        setStatus('ready');
      })
      .catch((error) => {
        if (!active) return;
        setServiceError(error.message || 'Account service is unavailable.');
        setStatus('error');
      });
    return () => { active = false; };
  }, []);

  const value = useMemo(() => ({
    user,
    status,
    serviceError,
    register: async (details) => {
      const response = await apiRequest('/api/auth/register', { method: 'POST', body: details });
      setUser(response.user);
      setServiceError('');
      setStatus('ready');
      return response.user;
    },
    signIn: async (credentials) => {
      const response = await apiRequest('/api/auth/login', { method: 'POST', body: credentials });
      setUser(response.user);
      setServiceError('');
      setStatus('ready');
      return response.user;
    },
    signOut: async () => {
      await apiRequest('/api/auth/logout', { method: 'POST' });
      setUser(null);
    },
    updateProfile: async (details) => {
      const response = await apiRequest('/api/auth/profile', { method: 'PUT', body: details });
      setUser(response.user);
      return response.user;
    },
  }), [serviceError, status, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
