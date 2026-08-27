import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize auth state from localStorage and verify with backend
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('academiapro_token');
      const storedUser = localStorage.getItem('academiapro_user');

      if (storedToken && storedUser) {
        try {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));

          // Verify token validity with backend
          const res = await authService.getMe();
          if (res.success && res.data.user) {
            setUser(res.data.user);
            localStorage.setItem('academiapro_user', JSON.stringify(res.data.user));
          }
        } catch (error) {
          console.warn('Stored token is invalid or expired:', error?.message);
          localStorage.removeItem('academiapro_token');
          localStorage.removeItem('academiapro_user');
          setUser(null);
          setToken(null);
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await authService.login({ email, password });
      if (res.success && res.data) {
        const { token: jwtToken, user: userData } = res.data;
        setToken(jwtToken);
        setUser(userData);
        localStorage.setItem('academiapro_token', jwtToken);
        localStorage.setItem('academiapro_user', JSON.stringify(userData));
        return { success: true, user: userData, message: res.message };
      }
      return { success: false, message: res.message || 'Login failed' };
    } catch (error) {
      const message =
        error.response?.data?.message || 'Invalid credentials or server unreachable';
      return { success: false, message };
    }
  };

  const register = async (name, email, password, role = 'student') => {
    try {
      const res = await authService.register({ name, email, password, role });
      if (res.success && res.data) {
        const { token: jwtToken, user: userData } = res.data;
        setToken(jwtToken);
        setUser(userData);
        localStorage.setItem('academiapro_token', jwtToken);
        localStorage.setItem('academiapro_user', JSON.stringify(userData));
        return { success: true, user: userData, message: res.message };
      }
      return { success: false, message: res.message || 'Registration failed' };
    } catch (error) {
      const message =
        error.response?.data?.message || 'Registration failed. Please check your details.';
      return { success: false, message };
    }
  };

  const logout = () => {
    localStorage.removeItem('academiapro_token');
    localStorage.removeItem('academiapro_user');
    setUser(null);
    setToken(null);
  };

  const updateProfile = (updatedUserData) => {
    setUser((prev) => {
      const merged = { ...prev, ...updatedUserData };
      localStorage.setItem('academiapro_user', JSON.stringify(merged));
      return merged;
    });
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token && !!user,
    isAdmin: user?.role === 'admin',
    isInstructor: user?.role === 'instructor',
    isStudent: user?.role === 'student',
    login,
    register,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
