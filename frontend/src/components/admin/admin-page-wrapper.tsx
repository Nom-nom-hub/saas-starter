'use client';

import { ReactNode } from 'react';
import { AdminLayout } from './admin-layout';
import { AdminProtectedRoute } from './admin-protected-route';
import { ToastProvider } from '@/components/ui/toast';

interface AdminPageWrapperProps {
  children: ReactNode;
}

export function AdminPageWrapper({ children }: AdminPageWrapperProps) {
  return (
    <AdminProtectedRoute>
      <ToastProvider>
        <AdminLayout>
          {children}
        </AdminLayout>
      </ToastProvider>
    </AdminProtectedRoute>
  );
}