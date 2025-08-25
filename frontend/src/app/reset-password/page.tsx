'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { authApi } from '@/lib/api';
import { ResetPasswordForm } from '@/components/forms/reset-password-form';
import { AuthLayout } from '@/components/auth/auth-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function ResetPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Get token from URL query parameters
    const tokenParam = searchParams.get('token');
    if (tokenParam) {
      setToken(tokenParam);
    } else {
      setError('Invalid or missing reset token');
    }
  }, [searchParams]);

  const handleResetPassword = async (data: { newPassword: string; confirmPassword: string }) => {
    if (!token) {
      setError('Invalid or missing reset token');
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      await authApi.resetPassword(token, data.newPassword);
      setSuccess(true);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to reset password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return (
      <AuthLayout
        title="Invalid Reset Token"
        subtitle="The password reset link is invalid or has expired."
      >
        <Card className="border-destructive/50 bg-destructive/10 mb-6 animate-in fade-in slide-in-from-top duration-300">
          <CardContent className="p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-destructive" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-destructive">
                  Invalid or missing reset token. Please request a new password reset link.
                </h3>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <div className="mt-4">
          <Button
            onClick={() => router.push('/forgot-password')}
            className="w-full transition-colors"
          >
            Request New Reset Link
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Set New Password"
      subtitle="Create a strong password to secure your account"
    >
      <div className="mb-6 p-4 bg-muted rounded-lg border">
        <h3 className="text-sm font-medium text-muted-foreground">Password requirements</h3>
        <ul className="mt-2 text-xs text-muted-foreground space-y-1">
          <li className="flex items-center">
            <svg className="h-4 w-4 text-green-500 mr-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            At least 6 characters
          </li>
          <li className="flex items-center">
            <svg className="h-4 w-4 text-green-500 mr-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Include uppercase and lowercase letters
          </li>
          <li className="flex items-center">
            <svg className="h-4 w-4 text-green-500 mr-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Include at least one number
          </li>
        </ul>
      </div>
      
      <ResetPasswordForm 
        onSubmit={handleResetPassword} 
        isLoading={isLoading}
        error={error || undefined}
        success={success}
      />
      
      {success && (
        <div className="mt-6">
          <Button
            onClick={() => router.push('/login')}
            className="w-full transition-colors"
          >
            Sign in with your new password
          </Button>
        </div>
      )}
    </AuthLayout>
  );
}