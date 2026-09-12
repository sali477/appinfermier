import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('iafpp_admin_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const savedToken = localStorage.getItem('iafpp_admin_token');
      if (savedToken) {
        try {
          const res = await api.get('/auth/me');
          if (res.data.success) {
            setAdmin(res.data.admin);
          }
        } catch (err) {
          console.error('Session expired or invalid token');
          localStorage.removeItem('iafpp_admin_token');
          localStorage.removeItem('iafpp_admin_user');
          setAdmin(null);
          setToken(null);
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (identifier, password) => {
    try {
      const res = await api.post('/auth/login', {
        email: identifier,
        username: identifier,
        identifier: identifier,
        password: password,
        code: password
      });
      if (res.data.success) {
        localStorage.setItem('iafpp_admin_token', res.data.token);
        localStorage.setItem('iafpp_admin_user', JSON.stringify(res.data.admin));
        setToken(res.data.token);
        setAdmin(res.data.admin);
        return { success: true };
      }
      return { success: false, message: res.data.message || "Identifiants incorrects" };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Identifiants incorrects ou compte non autorisé"
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('iafpp_admin_token');
    localStorage.removeItem('iafpp_admin_user');
    setToken(null);
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ admin, token, loading, isAuthenticated: !!admin, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
