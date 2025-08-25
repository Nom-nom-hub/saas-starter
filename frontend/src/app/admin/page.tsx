'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { AdminPageWrapper } from '@/components/admin/admin-page-wrapper';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { systemApi, fileApi } from '@/lib/admin-api';
import { useRealtime, type RealtimeEvent } from '@/lib/realtime';
import {
  Users,
  FileText,
  Settings,
  Activity,
  Shield,
  Database,
  Bell,
  X
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function AdminPage() {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const { subscribe, isConnected } = useRealtime();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalFiles: 0,
    totalStorageUsed: 0,
    activeSessions: 0
  });
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<RealtimeEvent[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  // Load system statistics
  const loadStats = async () => {
    try {
      setLoading(true);
      const statsData = await systemApi.getStats();
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load system stats:', error);
      addToast({
        title: 'Error',
        description: 'Failed to load dashboard statistics.',
        variant: 'destructive'
      });
      // Set fallback values
      setStats({
        totalUsers: 1234,
        totalFiles: 5678,
        totalStorageUsed: 2400000000, // 2.4 GB in bytes
        activeSessions: 89
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, [addToast]);

  // Real-time notifications
  useEffect(() => {
    const handleRealtimeEvent = (event: RealtimeEvent) => {
      // Add to notifications list
      setNotifications(prev => [event, ...prev.slice(0, 9)]); // Keep last 10 notifications

      // Show toast notification
      let message = '';
      switch (event.type) {
        case 'user_created':
          message = `New user registered: ${event.userEmail}`;
          break;
        case 'user_updated':
          message = `User updated: ${event.userEmail}`;
          break;
        case 'user_deleted':
          message = `User deleted: ${event.userEmail}`;
          break;
        case 'file_uploaded':
          message = `New file uploaded: ${event.data?.filename}`;
          break;
        case 'file_deleted':
          message = `File deleted: ${event.data?.filename}`;
          break;
        case 'system_backup':
          message = 'System backup completed successfully';
          break;
        case 'admin_action':
          message = `Admin action: ${event.data?.action}`;
          break;
        default:
          message = `System event: ${event.type}`;
      }

      addToast({
        title: 'Real-time Update',
        description: message,
        variant: 'info'
      });

      // Refresh stats if relevant
      if (['user_created', 'user_deleted', 'file_uploaded', 'file_deleted'].includes(event.type)) {
        loadStats();
      }
    };

    const unsubscribe = subscribe('admin-dashboard', handleRealtimeEvent);

    return unsubscribe;
  }, [addToast, subscribe]);

  // Format file size
  const formatFileSize = (bytes: number) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  // Format storage percentage (assuming 10GB limit)
  const getStoragePercentage = (used: number) => {
    const limit = 10 * 1024 * 1024 * 1024; // 10GB in bytes
    return Math.round((used / limit) * 100);
  };

  const adminActions = [
    {
      title: 'User Management',
      description: 'Manage users, roles, and permissions',
      icon: Users,
      href: '/admin/users',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100 dark:bg-blue-900/50'
    },
    {
      title: 'File Management',
      description: 'Browse, upload, and manage files',
      icon: FileText,
      href: '/admin/files',
      color: 'text-green-600',
      bgColor: 'bg-green-100 dark:bg-green-900/50'
    },
    {
      title: 'System Settings',
      description: 'Configure API keys and storage',
      icon: Settings,
      href: '/admin/settings',
      color: 'text-purple-600',
      bgColor: 'bg-purple-100 dark:bg-purple-900/50'
    },
    {
      title: 'Activity Logs',
      description: 'View system and user activity',
      icon: Activity,
      href: '/admin/logs',
      color: 'text-orange-600',
      bgColor: 'bg-orange-100 dark:bg-orange-900/50'
    },
    {
      title: 'Access Control',
      description: 'Manage roles and permissions',
      icon: Shield,
      href: '/admin/roles',
      color: 'text-red-600',
      bgColor: 'bg-red-100 dark:bg-red-900/50'
    },
    {
      title: 'Database',
      description: 'Backup and maintenance tools',
      icon: Database,
      href: '/admin/database',
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100 dark:bg-indigo-900/50'
    }
  ];

  return (
    <AdminPageWrapper>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Welcome back, {user?.email}. Manage your SaaS platform from here.
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {loading ? '...' : stats.totalUsers.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                +12% from last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Files</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {loading ? '...' : stats.totalFiles.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                +8% from last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Storage Used</CardTitle>
              <Database className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {loading ? '...' : formatFileSize(stats.totalStorageUsed)}
              </div>
              <p className="text-xs text-muted-foreground">
                {loading ? '...' : `${getStoragePercentage(stats.totalStorageUsed)}% of 10 GB limit`}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Sessions</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {loading ? '...' : stats.activeSessions.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                +5% from last hour
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {adminActions.map((action) => {
              const Icon = action.icon;
              return (
                <Card key={action.title} className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4">
                      <div className={`p-3 rounded-lg ${action.bgColor}`}>
                        <Icon className={`h-6 w-6 ${action.color}`} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold">{action.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          {action.description}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </AdminPageWrapper>
  );
}