'use client';

import { useState } from 'react';
import { AdminLayout } from '@/components/admin/admin-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Settings,
  Key,
  Database,
  Mail,
  Shield,
  Save,
  TestTube,
  Eye,
  EyeOff
} from 'lucide-react';

export default function AdminSettingsPage() {
  const [apiKeyVisible, setApiKeyVisible] = useState(false);
  const [settings, setSettings] = useState({
    // API Configuration
    openaiApiKey: 'sk-...****',
    anthropicApiKey: 'sk-ant-...****',
    googleApiKey: 'AIza...****',

    // Storage Configuration
    storageProvider: 'local',
    storageBucket: 'saas-files',
    storageRegion: 'us-east-1',
    maxFileSize: '10',
    allowedFileTypes: '.pdf,.doc,.docx,.txt,.jpg,.png,.gif',

    // Email Configuration
    smtpHost: 'smtp.gmail.com',
    smtpPort: '587',
    smtpUser: 'noreply@example.com',
    smtpPassword: '****',

    // Security Settings
    sessionTimeout: '24',
    maxLoginAttempts: '5',
    passwordMinLength: '8',
    requireMfa: false,

    // Feature Flags
    fileSharingEnabled: true,
    apiAccessEnabled: true,
    notificationsEnabled: true
  });

  const handleSave = () => {
    // Mock save - will be replaced with API call
    console.log('Saving settings:', settings);
  };

  const handleTestConnection = (service: string) => {
    // Mock test - will be replaced with API call
    console.log('Testing connection to:', service);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">System Settings</h1>
            <p className="text-muted-foreground">
              Configure API keys, storage settings, and system preferences
            </p>
          </div>
          <Button onClick={handleSave}>
            <Save className="mr-2 h-4 w-4" />
            Save Changes
          </Button>
        </div>

        {/* API Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Key className="mr-2 h-5 w-5" />
              API Configuration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">OpenAI API Key</label>
                <div className="flex space-x-2">
                  <Input
                    type={apiKeyVisible ? 'text' : 'password'}
                    value={settings.openaiApiKey}
                    onChange={(e) => setSettings({...settings, openaiApiKey: e.target.value})}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setApiKeyVisible(!apiKeyVisible)}
                  >
                    {apiKeyVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleTestConnection('OpenAI')}
                  >
                    <TestTube className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Anthropic API Key</label>
                <div className="flex space-x-2">
                  <Input
                    type="password"
                    value={settings.anthropicApiKey}
                    onChange={(e) => setSettings({...settings, anthropicApiKey: e.target.value})}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleTestConnection('Anthropic')}
                  >
                    <TestTube className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Google API Key</label>
                <div className="flex space-x-2">
                  <Input
                    type="password"
                    value={settings.googleApiKey}
                    onChange={(e) => setSettings({...settings, googleApiKey: e.target.value})}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleTestConnection('Google')}
                  >
                    <TestTube className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Storage Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Database className="mr-2 h-5 w-5" />
              Storage Configuration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">Storage Provider</label>
                <select
                  className="w-full p-2 border border-input rounded-md bg-background"
                  value={settings.storageProvider}
                  onChange={(e) => setSettings({...settings, storageProvider: e.target.value})}
                >
                  <option value="local">Local Storage</option>
                  <option value="s3">Amazon S3</option>
                  <option value="gcs">Google Cloud Storage</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Max File Size (MB)</label>
                <Input
                  type="number"
                  value={settings.maxFileSize}
                  onChange={(e) => setSettings({...settings, maxFileSize: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Bucket Name</label>
                <Input
                  value={settings.storageBucket}
                  onChange={(e) => setSettings({...settings, storageBucket: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Region</label>
                <Input
                  value={settings.storageRegion}
                  onChange={(e) => setSettings({...settings, storageRegion: e.target.value})}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">Allowed File Types</label>
                <Input
                  value={settings.allowedFileTypes}
                  onChange={(e) => setSettings({...settings, allowedFileTypes: e.target.value})}
                  placeholder=".pdf,.doc,.jpg,.png"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Email Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Mail className="mr-2 h-5 w-5" />
              Email Configuration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">SMTP Host</label>
                <Input
                  value={settings.smtpHost}
                  onChange={(e) => setSettings({...settings, smtpHost: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">SMTP Port</label>
                <Input
                  value={settings.smtpPort}
                  onChange={(e) => setSettings({...settings, smtpPort: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">SMTP Username</label>
                <Input
                  value={settings.smtpUser}
                  onChange={(e) => setSettings({...settings, smtpUser: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">SMTP Password</label>
                <Input
                  type="password"
                  value={settings.smtpPassword}
                  onChange={(e) => setSettings({...settings, smtpPassword: e.target.value})}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="mr-2 h-5 w-5" />
              Security Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">Session Timeout (hours)</label>
                <Input
                  type="number"
                  value={settings.sessionTimeout}
                  onChange={(e) => setSettings({...settings, sessionTimeout: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Max Login Attempts</label>
                <Input
                  type="number"
                  value={settings.maxLoginAttempts}
                  onChange={(e) => setSettings({...settings, maxLoginAttempts: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Minimum Password Length</label>
                <Input
                  type="number"
                  value={settings.passwordMinLength}
                  onChange={(e) => setSettings({...settings, passwordMinLength: e.target.value})}
                />
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="requireMfa"
                  checked={settings.requireMfa}
                  onChange={(e) => setSettings({...settings, requireMfa: e.target.checked})}
                  className="rounded"
                />
                <label htmlFor="requireMfa" className="text-sm font-medium">
                  Require Multi-Factor Authentication
                </label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Feature Flags */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Settings className="mr-2 h-5 w-5" />
              Feature Flags
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">File Sharing</h4>
                  <p className="text-sm text-muted-foreground">Allow users to share files with others</p>
                </div>
                <Badge variant={settings.fileSharingEnabled ? 'default' : 'secondary'}>
                  {settings.fileSharingEnabled ? 'Enabled' : 'Disabled'}
                </Badge>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">API Access</h4>
                  <p className="text-sm text-muted-foreground">Allow users to access APIs directly</p>
                </div>
                <Badge variant={settings.apiAccessEnabled ? 'default' : 'secondary'}>
                  {settings.apiAccessEnabled ? 'Enabled' : 'Disabled'}
                </Badge>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Email Notifications</h4>
                  <p className="text-sm text-muted-foreground">Send email notifications to users</p>
                </div>
                <Badge variant={settings.notificationsEnabled ? 'default' : 'secondary'}>
                  {settings.notificationsEnabled ? 'Enabled' : 'Disabled'}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}