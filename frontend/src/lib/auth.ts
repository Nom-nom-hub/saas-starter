// Authentication utilities for managing JWT tokens and user session

export interface User {
  id: string;
  email: string;
  role: string;
  isEmailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  user: User;
}

// Storage keys
const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_KEY = 'user';

// Token management functions
export const tokenStorage = {
  // Store tokens
  setTokens: (tokens: AuthTokens): void => {
    localStorage.setItem(ACCESS_TOKEN_KEY, tokens.access_token);
    localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refresh_token);
  },

  // Get access token
  getAccessToken: (): string | null => {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  },

  // Get refresh token
  getRefreshToken: (): string | null => {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  },

  // Remove all tokens
  clearTokens: (): void => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    const token = tokenStorage.getAccessToken();
    return !!token && !tokenStorage.isTokenExpired(token);
  },

  // Check if token is expired
  isTokenExpired: (token: string): boolean => {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      return payload.exp < currentTime;
    } catch {
      return true;
    }
  },

  // Get token expiration time
  getTokenExpiration: (token: string): number | null => {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp;
    } catch {
      return null;
    }
  },
};

// User management functions
export const userStorage = {
  // Store user data
  setUser: (user: User): void => {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  // Get user data
  getUser: (): User | null => {
    const userJson = localStorage.getItem(USER_KEY);
    if (!userJson) return null;

    try {
      return JSON.parse(userJson);
    } catch {
      return null;
    }
  },

  // Update user data
  updateUser: (user: Partial<User>): void => {
    const currentUser = userStorage.getUser();
    if (currentUser) {
      const updatedUser = { ...currentUser, ...user };
      userStorage.setUser(updatedUser);
    }
  },

  // Clear user data
  clearUser: (): void => {
    localStorage.removeItem(USER_KEY);
  },
};

// Authentication state management
export const authState = {
  // Get complete auth state
  getAuthState: () => {
    const token = tokenStorage.getAccessToken();
    const user = userStorage.getUser();

    return {
      isAuthenticated: tokenStorage.isAuthenticated(),
      user,
      token,
    };
  },

  // Check if user has specific role
  hasRole: (role: string): boolean => {
    const user = userStorage.getUser();
    return user?.role === role;
  },

  // Check if user has any of the specified roles
  hasAnyRole: (roles: string[]): boolean => {
    const user = userStorage.getUser();
    return user ? roles.includes(user.role) : false;
  },

  // Check if user has all of the specified roles
  hasAllRoles: (roles: string[]): boolean => {
    const user = userStorage.getUser();
    return user ? roles.every(role => user.role === role) : false;
  },

  // Logout user (clear all auth data)
  logout: (): void => {
    tokenStorage.clearTokens();
    userStorage.clearUser();
  },
};

// Utility functions for authentication
export const authUtils = {
  // Parse JWT token payload
  parseJwtToken: (token: string) => {
    try {
      const payload = token.split('.')[1];
      const decodedPayload = atob(payload);
      return JSON.parse(decodedPayload);
    } catch (error) {
      console.error('Error parsing JWT token:', error);
      return null;
    }
  },

  // Check if token will expire soon (within specified minutes)
  willExpireSoon: (token: string, minutesAhead: number = 5): boolean => {
    const expiration = tokenStorage.getTokenExpiration(token);
    if (!expiration) return true;

    const currentTime = Date.now() / 1000;
    const minutesAheadInSeconds = minutesAhead * 60;
    return expiration - currentTime < minutesAheadInSeconds;
  },

  // Get time until token expires (in minutes)
  getTimeUntilExpiration: (token: string): number | null => {
    const expiration = tokenStorage.getTokenExpiration(token);
    if (!expiration) return null;

    const currentTime = Date.now() / 1000;
    const timeUntilExpiration = expiration - currentTime;
    return Math.max(0, timeUntilExpiration / 60); // Convert to minutes
  },
};