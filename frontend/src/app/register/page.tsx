'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { RegisterForm } from '@/components/forms/register-form';
import { AuthLayout } from '@/components/auth/auth-layout';

export default function RegisterPage() {
  const { register, error, clearError } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleRegister = async (data: { email: string; password: string; confirmPassword: string }) => {
    setIsLoading(true);
    clearError();
    
    try {
      const response = await register({
        email: data.email,
        password: data.password,
      });
      
      if (response.success) {
        // Registration successful, redirect to login with success message
        router.push('/login?registered=true');
      }
    } catch (err) {
      console.error('Registration error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create a new account"
      subtitle="Join our community today and unlock exclusive features"
      footerLink={{
        href: "/login",
        text: "Already have an account?",
        linkText: "Sign in"
      }}
    >
      <div className="mb-4 p-4 bg-muted rounded-lg border">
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
      
      <RegisterForm 
        onSubmit={handleRegister} 
        isLoading={isLoading}
        error={error || undefined}
      />
    </AuthLayout>
  );
}