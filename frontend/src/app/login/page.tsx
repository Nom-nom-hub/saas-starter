'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { LoginForm } from '@/components/forms/login-form';
import { AuthLayout } from '@/components/auth/auth-layout';
import { Card, CardContent } from '@/components/ui/card';

export default function LoginPage() {
  const { login, error, clearError } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  // Check for registration success message
  const registered = searchParams.get('registered');

  const handleLogin = async (data: { email: string; password: string }) => {
    setIsLoading(true);
    clearError();
    
    try {
      const response = await login({
        email: data.email,
        password: data.password,
      });
      
      if (response.success) {
        // Check if we have a redirect URL in sessionStorage
        const redirectUrl = sessionStorage.getItem('redirectAfterLogin');
        if (redirectUrl) {
          sessionStorage.removeItem('redirectAfterLogin');
          router.push(redirectUrl);
        } else {
          router.push('/dashboard');
        }
      }
    } catch (err) {
      console.error('Login error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Sign in to your account"
      subtitle="Welcome back! Please enter your details"
      footerLink={{
        href: "/register",
        text: "Don't have an account?",
        linkText: "Sign up"
      }}
    >
      {registered && (
        <Card className="mb-6 border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20 animate-in fade-in slide-in-from-top duration-300">
          <CardContent className="p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-green-400 dark:text-green-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-green-800 dark:text-green-200">
                  Account created successfully! Please check your email to verify your account.
                </h3>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      
      <LoginForm 
        onSubmit={handleLogin} 
        isLoading={isLoading}
        error={error || undefined}
      />
    </AuthLayout>
  );
}