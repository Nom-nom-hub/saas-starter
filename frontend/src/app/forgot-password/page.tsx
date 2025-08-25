'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';
import { ForgotPasswordForm } from '@/components/forms/forgot-password-form';
import { AuthLayout } from '@/components/auth/auth-layout';
import { Button } from '@/components/ui/button';

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const handleForgotPassword = async (data: { email: string }) => {
    setIsLoading(true);
    setError(null);
    
    try {
      await authApi.forgotPassword(data.email);
      setSuccess(true);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send reset email. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your email address and we'll send you a link to reset your password."
    >
      <div className="mb-6 p-4 bg-muted rounded-lg border">
        <h3 className="text-sm font-medium text-muted-foreground">Password reset instructions</h3>
        <ul className="mt-2 text-xs text-muted-foreground space-y-1">
          <li className="flex items-start">
            <svg className="h-4 w-4 text-primary mr-2 mt-0.5 flex-shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            Check your email for a password reset link
          </li>
          <li className="flex items-start">
            <svg className="h-4 w-4 text-primary mr-2 mt-0.5 flex-shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            The link will expire in 1 hour
          </li>
          <li className="flex items-start">
            <svg className="h-4 w-4 text-primary mr-2 mt-0.5 flex-shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            If you don't see the email, check your spam folder
          </li>
        </ul>
      </div>
      
      <ForgotPasswordForm 
        onSubmit={handleForgotPassword} 
        isLoading={isLoading}
        error={error || undefined}
        success={success}
      />
      
      <div className="mt-4">
        <Button 
          variant="outline" 
          onClick={() => router.push('/login')}
          className="w-full transition-colors"
        >
          Back to sign in
        </Button>
      </div>
    </AuthLayout>
  );
}