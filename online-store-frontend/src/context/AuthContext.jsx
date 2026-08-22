import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const API_BASE_URL = 'http://localhost:5265/api';

// Set up base axios instance
export const api = axios.create({
  baseURL: API_BASE_URL,
});

// Interceptor to attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchCurrentUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchCurrentUser = async () => {
    try {
      // Decode user roles and info from token or call me endpoint
      const response = await api.get('/Auth/me');
      const claims = response.data;
      
      const emailClaim = claims.find(c => c.type === 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress' || c.type === 'email');
      const idClaim = claims.find(c => c.type === 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier' || c.type === 'sub');
      const roleClaims = claims.filter(c => c.type === 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role' || c.type === 'role').map(c => c.value);
      const nameClaim = claims.find(c => c.type === 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name' || c.type === 'unique_name');

      const userProfile = {
        id: idClaim ? parseInt(idClaim.value) : null,
        email: emailClaim ? emailClaim.value : '',
        fullName: nameClaim ? nameClaim.value : 'User',
        roles: roleClaims,
        isAdmin: roleClaims.includes('Admin'),
      };

      setUser(userProfile);
    } catch (error) {
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const response = await api.post('/Auth/login', { email, password });
    const { accessToken, refreshToken } = response.data;
    
    localStorage.setItem('token', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    setToken(accessToken);
    return response.data;
  };

  const register = async (fullName, email, password, phoneNumber) => {
    const response = await api.post('/Auth/register', { fullName, email, password, phoneNumber });
    return response.data;
  };

  const logout = () => {
    const rfToken = localStorage.getItem('refreshToken');
    if (rfToken) {
      api.post('/Auth/logout', { refreshToken: rfToken }).catch(() => {});
    }
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, fetchCurrentUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
