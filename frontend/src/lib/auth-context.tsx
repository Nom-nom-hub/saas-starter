'use client';

import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { User } from './auth';

// Authentication state interface
export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
}

// Authentication actions
type AuthAction =
  | { type: 'AUTH_START' }
  | { type: 'AUTH_SUCCESS'; payload: { user: User } }
  | { type: 'AUTH_FAILURE'; payload: { error: string } }
  | { type: 'AUTH_LOGOUT' }
  | { type: 'AUTH_INITIALIZED' }
  | { type: 'CLEAR_ERROR' };

// Initial state
const initialState: AuthState = {
  isAuthenticated: false,
  user: null,
  isLoading: false,
  isInitialized: false,
  error: null,
};

// Auth reducer
function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'AUTH_START':
      return {
        ...state,
        isLoading: true,
        error: null,
      };
    case 'AUTH_SUCCESS':
      return {
        ...state,
        isAuthenticated: true,
        user: action.payload.user,
        isLoading: false,
        error: null,
      };
    case 'AUTH_FAILURE':
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        isLoading: false,
        error: action.payload.error,
      };
    case 'AUTH_LOGOUT':
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        isLoading: false,
        error: null,
      };
    case 'AUTH_INITIALIZED':
      return {
        ...state,
        isInitialized: true,
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };
    default:
      return state;
  }
}

// Authentication context interface
interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<AuthResponse>;
  register: (credentials: RegisterCredentials) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  clearError: () => void;
}

// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Auth provider props
interface AuthProviderProps {
  children: ReactNode;
}

// Mock user data
const mockUser: User = {
  id: 'user_123',
  email: 'user@example.com',
  role: 'USER',
  isEmailVerified: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

// Credentials interfaces
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  error?: string;
  message?: string;
}

// Auth provider component
export function AuthProvider({ children }: AuthProviderProps) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Initialize authentication state on app start
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Check if we have a user in localStorage (mock persistence)
        const storedUser = localStorage.getItem('mockUser');
        if (storedUser) {
          const user = JSON.parse(storedUser);
          dispatch({ type: 'AUTH_SUCCESS', payload: { user } });
        } else {
          dispatch({ type: 'AUTH_LOGOUT' });
        }
      } catch (error) {
        console.error('Auth initialization failed:', error);
        dispatch({ type: 'AUTH_LOGOUT' });
      } finally {
        dispatch({ type: 'AUTH_INITIALIZED' });
      }
    };

    initializeAuth();
  }, []);

  // Login function
  const login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
    dispatch({ type: 'AUTH_START' });

    try {
      // Mock login - in a real app, this would call an API
      if (credentials.email === 'user@example.com' && credentials.password === 'password') {
        localStorage.setItem('mockUser', JSON.stringify(mockUser));
        dispatch({ type: 'AUTH_SUCCESS', payload: { user: mockUser } });
        return { success: true, user: mockUser };
      } else {
        dispatch({ type: 'AUTH_FAILURE', payload: { error: 'Invalid email or password' } });
        return { success: false, error: 'Invalid email or password' };
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      dispatch({ type: 'AUTH_FAILURE', payload: { error: errorMessage } });
      return { success: false, error: errorMessage };
    }
  };

  // Register function
  const register = async (credentials: RegisterCredentials): Promise<AuthResponse> => {
    dispatch({ type: 'AUTH_START' });

    try {
      // Mock registration - in a real app, this would call an API
      localStorage.setItem('mockUser', JSON.stringify(mockUser));
      dispatch({ type: 'AUTH_LOGOUT' });
      return { 
        success: true, 
        message: 'User registered successfully. Please check your email to verify your account.' 
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed';
      dispatch({ type: 'AUTH_FAILURE', payload: { error: errorMessage } });
      return { success: false, error: errorMessage };
    }
  };

  // Logout function
  const logout = async (): Promise<void> => {
    try {
      // Mock logout - in a real app, this would call an API
      localStorage.removeItem('mockUser');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      dispatch({ type: 'AUTH_LOGOUT' });
    }
  };

  // Clear error function
  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  // Context value
  const value: AuthContextType = {
    ...state,
    login,
    register,
    logout,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Custom hook to use auth context
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Hook for checking authentication status
export function useAuthStatus(): Pick<AuthState, 'isAuthenticated' | 'isLoading' | 'isInitialized'> {
  const { isAuthenticated, isLoading, isInitialized } = useAuth();
  return { isAuthenticated, isLoading, isInitialized };
}

// Hook for getting current user
export function useUser(): Pick<AuthState, 'user' | 'isLoading'> {
  const { user, isLoading } = useAuth();
  return { user, isLoading };
}

// Hook for authentication actions
export function useAuthActions() {
  const { login, register, logout, clearError } = useAuth();
  return { login, register, logout, clearError };
}