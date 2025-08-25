'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';

// Mock data for AI SaaS dashboard
const modelUsageData = [
  { name: 'GPT-4', usage: 1200 },
  { name: 'Claude', usage: 800 },
  { name: 'LLaMA', usage: 600 },
  { name: 'Gemini', usage: 400 },
];

const apiCallsData = [
  { date: 'Jan 1', calls: 4000 },
  { date: 'Jan 2', calls: 3000 },
  { date: 'Jan 3', calls: 2000 },
  { date: 'Jan 4', calls: 2780 },
  { date: 'Jan 5', calls: 1890 },
  { date: 'Jan 6', calls: 2390 },
  { date: 'Jan 7', calls: 3490 },
];

const costData = [
  { month: 'Jan', cost: 120 },
  { month: 'Feb', cost: 190 },
  { month: 'Mar', cost: 150 },
  { month: 'Apr', cost: 220 },
  { month: 'May', cost: 180 },
  { month: 'Jun', cost: 250 },
];

const modelPerformanceData = [
  { name: 'Accuracy', value: 92 },
  { name: 'Latency', value: 85 },
  { name: 'Reliability', value: 96 },
  { name: 'Scalability', value: 88 },
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const recentActivityData = [
  { id: 1, action: 'Model Training Completed', model: 'Sentiment Analysis', time: '2 hours ago', status: 'success' },
  { id: 2, action: 'API Key Generated', project: 'Customer Support Bot', time: '5 hours ago', status: 'info' },
  { id: 3, action: 'Usage Limit Approached', model: 'GPT-4 Turbo', time: '1 day ago', status: 'warning' },
  { id: 4, action: 'Payment Processed', plan: 'Pro Tier', time: '2 days ago', status: 'success' },
  { id: 5, action: 'New Dataset Uploaded', project: 'Medical Diagnosis', time: '3 days ago', status: 'info' },
];

const quickActions = [
  { id: 1, title: 'Create New Model', icon: 'M12 6v6m0 0v6m0-6h6m-6 0H6' },
  { id: 2, title: 'Train Model', icon: 'M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z' },
  { id: 3, title: 'Deploy Model', icon: 'M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z' },
  { id: 4, title: 'View Analytics', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
];

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
      setIsLoggingOut(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-background to-muted">
        {/* Navigation */}
        <nav className="border-b bg-card/80 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16 items-center">
              <div className="flex items-center">
                <div className="flex-shrink-0 flex items-center">
                  <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
                    <svg className="h-5 w-5 text-primary-foreground" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633zM5.707 6.293a1 1 0 010 1.414L3.414 10l2.293 2.293a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0zm8.586 0a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 11-1.414-1.414L16.586 10l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <h1 className="ml-3 text-xl font-bold">AI SaaS Starter</h1>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <ThemeToggle />
                <div className="flex items-center">
                  <div className="ml-3 relative">
                    <div className="flex items-center space-x-3">
                      <div className="hidden md:block text-sm">
                        <p className="font-medium">{user?.email}</p>
                      </div>
                      <Button
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                        variant="destructive"
                        className="transition-all duration-300 hover:shadow-lg"
                      >
                        {isLoggingOut ? (
                          <>
                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Logging out...
                          </>
                        ) : 'Logout'}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </nav>

        {/* Main content */}
        <main>
          <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <h1 className="text-3xl font-bold">AI Dashboard</h1>
              <p className="mt-2 text-muted-foreground">
                Welcome back, {user?.email}! Monitor your AI models and API usage.
              </p>
            </div>

            {/* Stats cards */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
              <div className="rounded-xl border bg-card p-6 shadow-sm transition-all duration-300 hover:shadow-md">
                <div className="flex items-center">
                  <div className="flex-shrink-0 rounded-lg p-3 bg-blue-100 dark:bg-blue-900/50">
                    <svg className="h-6 w-6 text-blue-600 dark:text-blue-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-sm font-medium text-muted-foreground">Active Models</h3>
                    <p className="text-2xl font-bold">8</p>
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-xs text-muted-foreground">
                    <span className="text-green-500">+2</span> from last month
                  </p>
                </div>
              </div>

              <div className="rounded-xl border bg-card p-6 shadow-sm transition-all duration-300 hover:shadow-md">
                <div className="flex items-center">
                  <div className="flex-shrink-0 rounded-lg p-3 bg-green-100 dark:bg-green-900/50">
                    <svg className="h-6 w-6 text-green-600 dark:text-green-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-sm font-medium text-muted-foreground">API Calls</h3>
                    <p className="text-2xl font-bold">42.8K</p>
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-xs text-muted-foreground">
                    <span className="text-green-500">+12%</span> from last month
                  </p>
                </div>
              </div>

              <div className="rounded-xl border bg-card p-6 shadow-sm transition-all duration-300 hover:shadow-md">
                <div className="flex items-center">
                  <div className="flex-shrink-0 rounded-lg p-3 bg-purple-100 dark:bg-purple-900/50">
                    <svg className="h-6 w-6 text-purple-600 dark:text-purple-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-sm font-medium text-muted-foreground">Cost</h3>
                    <p className="text-2xl font-bold">$248</p>
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-xs text-muted-foreground">
                    <span className="text-red-500">+8%</span> from last month
                  </p>
                </div>
              </div>

              <div className="rounded-xl border bg-card p-6 shadow-sm transition-all duration-300 hover:shadow-md">
                <div className="flex items-center">
                  <div className="flex-shrink-0 rounded-lg p-3 bg-orange-100 dark:bg-orange-900/50">
                    <svg className="h-6 w-6 text-orange-600 dark:text-orange-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-sm font-medium text-muted-foreground">Uptime</h3>
                    <p className="text-2xl font-bold">99.9%</p>
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-xs text-muted-foreground">
                    <span className="text-green-500">+0.1%</span> from last month
                  </p>
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              {/* API Calls Chart */}
              <div className="lg:col-span-2 rounded-xl border bg-card p-6 shadow-sm">
                <h2 className="text-xl font-semibold mb-6">API Calls (Last 7 Days)</h2>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={apiCallsData}
                      margin={{
                        top: 10,
                        right: 30,
                        left: 0,
                        bottom: 0,
                      }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="calls" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Model Usage Distribution */}
              <div className="rounded-xl border bg-card p-6 shadow-sm">
                <h2 className="text-xl font-semibold mb-6">Model Usage</h2>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={modelUsageData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="usage"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {modelUsageData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Additional Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Cost Over Time */}
              <div className="rounded-xl border bg-card p-6 shadow-sm">
                <h2 className="text-xl font-semibold mb-6">Cost Over Time</h2>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={costData}
                      margin={{
                        top: 5,
                        right: 30,
                        left: 20,
                        bottom: 5,
                      }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="cost" fill="#10b981" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Model Performance */}
              <div className="rounded-xl border bg-card p-6 shadow-sm">
                <h2 className="text-xl font-semibold mb-6">Model Performance</h2>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={modelPerformanceData}
                      margin={{
                        top: 5,
                        right: 30,
                        left: 20,
                        bottom: 5,
                      }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis domain={[0, 100]} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#8b5cf6">
                        {modelPerformanceData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.value > 90 ? '#10b981' : entry.value > 80 ? '#f59e0b' : '#ef4444'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Recent Activity and Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Recent Activity */}
              <div className="lg:col-span-2">
                <div className="rounded-xl border bg-card p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold">Recent Activity</h2>
                    <Button variant="outline" size="sm">View All</Button>
                  </div>
                  <div className="space-y-4">
                    {recentActivityData.map((activity) => (
                      <div key={activity.id} className="flex items-start">
                        <div className="flex-shrink-0 mt-1">
                          <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                            activity.status === 'success' ? 'bg-green-100 dark:bg-green-900/50' :
                            activity.status === 'warning' ? 'bg-yellow-100 dark:bg-yellow-900/50' :
                            'bg-blue-100 dark:bg-blue-900/50'
                          }`}>
                            <svg className={`h-4 w-4 ${
                              activity.status === 'success' ? 'text-green-600 dark:text-green-400' :
                              activity.status === 'warning' ? 'text-yellow-600 dark:text-yellow-400' :
                              'text-blue-600 dark:text-blue-400'
                            }`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </div>
                        </div>
                        <div className="ml-3 flex-1">
                          <p className="text-sm font-medium">{activity.action}</p>
                          <p className="text-sm text-muted-foreground">
                            {activity.model || activity.project || activity.plan}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">{activity.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Quick Actions and Account Status */}
              <div>
                <div className="rounded-xl border bg-card p-6 shadow-sm">
                  <h2 className="text-xl font-semibold mb-6">Quick Actions</h2>
                  <div className="space-y-3">
                    {quickActions.map((action) => (
                      <Button key={action.id} variant="outline" className="w-full justify-start">
                        <svg className="h-4 w-4 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={action.icon} />
                        </svg>
                        {action.title}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Account Status */}
                <div className="rounded-xl border bg-card p-6 shadow-sm mt-6">
                  <h2 className="text-xl font-semibold mb-4">Account Status</h2>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Email verified</span>
                      <svg className="h-5 w-5 text-green-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">API Access</span>
                      <svg className="h-5 w-5 text-green-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Billing setup</span>
                      <svg className="h-5 w-5 text-green-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Usage Quota</span>
                      <span className="text-sm font-medium">72%</span>
                    </div>
                  </div>
                </div>

                {/* Upgrade CTA */}
                <div className="rounded-xl border bg-gradient-to-r from-primary to-primary/80 p-6 shadow-sm mt-6 text-primary-foreground">
                  <h2 className="text-xl font-semibold mb-2">Scale Your AI</h2>
                  <p className="text-sm mb-4 opacity-90">
                    Upgrade to unlock higher API limits and advanced models.
                  </p>
                  <Button variant="secondary" className="w-full">
                    View Plans
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}