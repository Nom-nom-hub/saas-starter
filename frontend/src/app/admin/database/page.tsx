'use client';

import { useState } from 'react';
import { AdminLayout } from '@/components/admin/admin-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Modal, ConfirmModal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import {
  Database,
  Download,
  Upload,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Clock,
  HardDrive,
  Server,
  Archive,
  Trash2
} from 'lucide-react';

interface BackupRecord {
  id: string;
  filename: string;
  size: number;
  createdAt: string;
  status: 'completed' | 'in_progress' | 'failed';
  type: 'full' | 'incremental' | 'manual';
}

export default function AdminDatabasePage() {
  const { addToast } = useToast();
  const [backups, setBackups] = useState<BackupRecord[]>([
    {
      id: '1',
      filename: 'backup_2024-01-15_full.sql',
      size: 1024000000,
      createdAt: '2024-01-15T02:00:00Z',
      status: 'completed',
      type: 'full'
    },
    {
      id: '2',
      filename: 'backup_2024-01-14_incremental.sql',
      size: 512000000,
      createdAt: '2024-01-14T02:00:00Z',
      status: 'completed',
      type: 'incremental'
    },
    {
      id: '3',
      filename: 'backup_2024-01-13_full.sql',
      size: 987000000,
      createdAt: '2024-01-13T02:00:00Z',
      status: 'completed',
      type: 'full'
    }
  ]);

  const [maintenanceModal, setMaintenanceModal] = useState<{
    isOpen: boolean;
    action: 'optimize' | 'repair' | 'cleanup' | null;
  }>({
    isOpen: false,
    action: null
  });

  const [backupInProgress, setBackupInProgress] = useState(false);

  // Format file size
  const formatFileSize = (bytes: number) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get status badge
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">Completed</Badge>;
      case 'in_progress':
        return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">In Progress</Badge>;
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  // Get type badge
  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'full':
        return <Badge variant="default">Full Backup</Badge>;
      case 'incremental':
        return <Badge variant="secondary">Incremental</Badge>;
      case 'manual':
        return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">Manual</Badge>;
      default:
        return <Badge variant="outline">{type}</Badge>;
    }
  };

  // Create backup
  const createBackup = async (type: 'full' | 'incremental' = 'full') => {
    setBackupInProgress(true);

    // Mock backup creation
    setTimeout(() => {
      const newBackup: BackupRecord = {
        id: Date.now().toString(),
        filename: `backup_${new Date().toISOString().split('T')[0]}_${type}.sql`,
        size: Math.floor(Math.random() * 1000000000) + 500000000,
        createdAt: new Date().toISOString(),
        status: 'completed',
        type
      };

      setBackups(prev => [newBackup, ...prev]);
      setBackupInProgress(false);

      addToast({
        title: 'Backup Created',
        description: `${type} backup has been created successfully.`,
        variant: 'success'
      });
    }, 3000);
  };

  // Download backup
  const downloadBackup = (backup: BackupRecord) => {
    // Mock download
    addToast({
      title: 'Download Started',
      description: `Downloading ${backup.filename}...`,
      variant: 'info'
    });
  };

  // Delete backup
  const deleteBackup = (backupId: string) => {
    setBackups(prev => prev.filter(b => b.id !== backupId));
    addToast({
      title: 'Backup Deleted',
      description: 'Backup file has been deleted successfully.',
      variant: 'success'
    });
  };

  // Perform maintenance action
  const performMaintenance = async (action: 'optimize' | 'repair' | 'cleanup') => {
    // Mock maintenance action
    addToast({
      title: 'Maintenance Started',
      description: `${action} operation has been initiated.`,
      variant: 'info'
    });

    setTimeout(() => {
      addToast({
        title: 'Maintenance Completed',
        description: `${action} operation completed successfully.`,
        variant: 'success'
      });
    }, 2000);

    setMaintenanceModal({ isOpen: false, action: null });
  };

  const maintenanceActions = [
    {
      title: 'Optimize Database',
      description: 'Defragment and optimize database tables for better performance',
      icon: RefreshCw,
      action: 'optimize' as const,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100 dark:bg-blue-900/50'
    },
    {
      title: 'Repair Database',
      description: 'Check and repair corrupted database tables',
      icon: AlertTriangle,
      action: 'repair' as const,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100 dark:bg-orange-900/50'
    },
    {
      title: 'Clean Up Data',
      description: 'Remove old logs and temporary data',
      icon: Trash2,
      action: 'cleanup' as const,
      color: 'text-red-600',
      bgColor: 'bg-red-100 dark:bg-red-900/50'
    }
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Database Management</h1>
            <p className="text-muted-foreground">
              Backup, maintenance, and database optimization tools
            </p>
          </div>
          <div className="flex space-x-3">
            <Button
              onClick={() => createBackup('incremental')}
              disabled={backupInProgress}
            >
              <Archive className="mr-2 h-4 w-4" />
              Quick Backup
            </Button>
            <Button
              onClick={() => createBackup('full')}
              disabled={backupInProgress}
              variant="default"
            >
              <Download className="mr-2 h-4 w-4" />
              Full Backup
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Backups</CardTitle>
              <Database className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{backups.length}</div>
              <p className="text-xs text-muted-foreground">
                Last 30 days
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Size</CardTitle>
              <HardDrive className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatFileSize(backups.reduce((sum, b) => sum + b.size, 0))}
              </div>
              <p className="text-xs text-muted-foreground">
                Storage used
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Last Backup</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {backups.length > 0 ? formatDate(backups[0].createdAt) : 'Never'}
              </div>
              <p className="text-xs text-muted-foreground">
                {backups.length > 0 ? 'Completed' : 'No backups'}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Database Status</CardTitle>
              <Server className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">Healthy</div>
              <p className="text-xs text-muted-foreground">
                All systems operational
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Maintenance Actions */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Maintenance Tools</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {maintenanceActions.map((action) => {
              const Icon = action.icon;
              return (
                <Card key={action.action} className="hover:shadow-md transition-shadow cursor-pointer">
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
                    <Button
                      className="w-full mt-4"
                      onClick={() => setMaintenanceModal({ isOpen: true, action: action.action })}
                    >
                      Run {action.title}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Backups Table */}
        <Card>
          <CardHeader>
            <CardTitle>Backup History</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {backups.map((backup) => (
                <div key={backup.id} className="p-4 hover:bg-muted/50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <Database className="h-8 w-8 text-muted-foreground" />
                      <div>
                        <h3 className="font-medium">{backup.filename}</h3>
                        <p className="text-sm text-muted-foreground">
                          {formatFileSize(backup.size)} • {formatDate(backup.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {getTypeBadge(backup.type)}
                      {getStatusBadge(backup.status)}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => downloadBackup(backup)}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteBackup(backup.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Maintenance Modal */}
        <ConfirmModal
          isOpen={maintenanceModal.isOpen}
          onClose={() => setMaintenanceModal({ isOpen: false, action: null })}
          onConfirm={() => maintenanceModal.action && performMaintenance(maintenanceModal.action)}
          title="Confirm Maintenance Action"
          message={`Are you sure you want to perform this maintenance action? This may take several minutes and could temporarily affect system performance.`}
          confirmText="Proceed"
          variant="default"
        />

        {/* Backup Progress Indicator */}
        {backupInProgress && (
          <Card className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <RefreshCw className="h-5 w-5 animate-spin text-blue-600" />
                <div>
                  <h3 className="font-medium text-blue-900 dark:text-blue-100">Backup in Progress</h3>
                  <p className="text-sm text-blue-700 dark:text-blue-200">
                    Creating database backup... This may take a few minutes.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}