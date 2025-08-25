import { authApi } from './api';
import { tokenStorage, userStorage, authState, User, AuthTokens } from './auth';
import { toast } from 'sonner';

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
  tokens?: AuthTokens;
  error?: string;
  message?: string;
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordResetData {
  token: string;
  newPassword: string;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

// Authentication service class
class AuthService {
  // Login user
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await authApi.login(credentials.email, credentials.password);

      const { access_token, refresh_token, user } = response;

      // Store tokens and user data
      tokenStorage.setTokens({ access_token, refresh_token });
      userStorage.setUser(user);

      toast.success('Welcome back!', {
        description: 'You have been successfully logged in.',
      });

      return {
        success: true,
        user,
        tokens: { access_token, refresh_token },
      };
    } catch (error: any) {
      console.error('Login error:', error);
      const errorMessage = error.response?.data?.message || 'Login failed';
      toast.error('Login failed', {
        description: errorMessage,
      });
      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  // Register user
  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    try {
      const response = await authApi.register(credentials.email, credentials.password);

      // For registration, we typically don't auto-login
      // User needs to verify email first
      toast.success('Account created!', {
        description: 'Please check your email to verify your account.',
      });

      return {
        success: true,
        user: response.user,
        message: response.message || 'User registered successfully. Please check your email to verify your account.',
      };
    } catch (error: any) {
      console.error('Registration error:', error);
      const errorMessage = error.response?.data?.message || 'Registration failed';
      toast.error('Registration failed', {
        description: errorMessage,
      });
      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  // Logout user
  async logout(): Promise<AuthResponse> {
    try {
      // Call logout endpoint (optional, but good practice)
      await authApi.logout();
    } catch (error) {
      console.error('Logout API error:', error);
      // Continue with local logout even if API call fails
    }

    // Clear all auth data
    authState.logout();

    toast.success('Logged out', {
      description: 'You have been successfully logged out.',
    });

    return {
      success: true,
    };
  }

  // Get current user profile
  async getCurrentUser(): Promise<User | null> {
    try {
      const response = await authApi.getCurrentUser();
      return response;
    } catch (error) {
      console.error('Get current user error:', error);
      return null;
    }
  }

  // Refresh access token
  async refreshToken(): Promise<AuthTokens | null> {
    try {
      const refreshToken = tokenStorage.getRefreshToken();
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await authApi.refreshToken(refreshToken);

      const { access_token, refresh_token } = response;

      // Update stored tokens
      tokenStorage.setTokens({ access_token, refresh_token });

      return { access_token, refresh_token };
    } catch (error) {
      console.error('Token refresh error:', error);
      // Clear tokens on refresh failure
      authState.logout();
      return null;
    }
  }

  // Request password reset
  async forgotPassword(data: PasswordResetRequest): Promise<AuthResponse> {
    try {
      await authApi.forgotPassword(data.email);
      toast.success('Email sent!', {
        description: 'Please check your email for password reset instructions.',
      });
      return {
        success: true,
        message: 'Password reset email sent',
      };
    } catch (error: any) {
      console.error('Forgot password error:', error);
      const errorMessage = error.response?.data?.message || 'Failed to send reset email';
      toast.error('Error', {
        description: errorMessage,
      });
      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  // Reset password with token
  async resetPassword(data: PasswordResetData): Promise<AuthResponse> {
    try {
      await authApi.resetPassword(data.token, data.newPassword);
      toast.success('Password reset!', {
        description: 'Your password has been successfully reset.',
      });
      return {
        success: true,
        message: 'Password reset successfully',
      };
    } catch (error: any) {
      console.error('Reset password error:', error);
      const errorMessage = error.response?.data?.message || 'Failed to reset password';
      toast.error('Error', {
        description: errorMessage,
      });
      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  // Change password
  async changePassword(data: ChangePasswordData): Promise<AuthResponse> {
    try {
      await authApi.changePassword(data.currentPassword, data.newPassword);
      toast.success('Password changed!', {
        description: 'Your password has been successfully updated.',
      });
      return {
        success: true,
        message: 'Password changed successfully',
      };
    } catch (error: any) {
      console.error('Change password error:', error);
      const errorMessage = error.response?.data?.message || 'Failed to change password';
      toast.error('Error', {
        description: errorMessage,
      });
      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return authState.getAuthState().isAuthenticated;
  }

  // Get current user
  getCurrentUserFromStorage(): User | null {
    return userStorage.getUser();
  }

  // Get auth state
  getAuthState() {
    return authState.getAuthState();
  }

  // Initialize auth state (call on app start)
  async initializeAuth(): Promise<User | null> {
    try {
      // Check if we have a valid token
      if (this.isAuthenticated()) {
        // Try to get fresh user data from server
        const user = await this.getCurrentUser();
        if (user) {
          userStorage.setUser(user);
          return user;
        }
      }

      // If no valid token or server request failed, clear auth data
      authState.logout();
      return null;
    } catch (error) {
      console.error('Auth initialization error:', error);
      authState.logout();
      return null;
    }
  }
}

// Export singleton instance
export const authService = new AuthService();
export default authService;