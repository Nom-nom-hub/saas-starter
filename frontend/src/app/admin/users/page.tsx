'use client';

import { useState, useEffect } from 'react';
import { AdminLayout } from '@/components/admin/admin-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Modal, ConfirmModal } from '@/components/ui/modal';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import { userApi, type User } from '@/lib/admin-api';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  UserCheck,
  UserX,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface UserModalData {
  user: User | null;
  mode: 'create' | 'edit' | 'view';
}

export default function AdminUsersPage() {
  const { addToast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [userModal, setUserModal] = useState<UserModalData>({ user: null, mode: 'view' });
  const [confirmModal, setConfirmModal] = useState<{ isOpen: boolean; user: User | null; action: 'delete' | 'toggle-role' | null }>({
    isOpen: false,
    user: null,
    action: null
  });

  const itemsPerPage = 10;

  // Load users from API
  const loadUsers = async (page: number = currentPage) => {
    try {
      setLoading(true);
      const response = await userApi.getUsers(page, itemsPerPage);
      setUsers(response.data);
      setTotalPages(response.meta.totalPages);
      setCurrentPage(response.meta.page);
    } catch (error) {
      console.error('Failed to load users:', error);
      addToast({
        title: 'Error',
        description: 'Failed to load users. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // Debounced search effect
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm !== '') {
        // If there's a search term, search from page 1
        loadUsers(1);
      } else {
        // If search is cleared, reload current page
        loadUsers(currentPage);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Since we're using server-side pagination and search, the users array already contains the filtered/paginated results
  const paginatedUsers = users;

  const handleCreateUser = () => {
    setUserModal({ user: null, mode: 'create' });
  };

  const handleEditUser = (user: User) => {
    setUserModal({ user, mode: 'edit' });
  };

  const handleViewUser = (user: User) => {
    setUserModal({ user, mode: 'view' });
  };

  const handleDeleteUser = (user: User) => {
    setConfirmModal({ isOpen: true, user, action: 'delete' });
  };

  const handleToggleRole = (user: User) => {
    setConfirmModal({ isOpen: true, user, action: 'toggle-role' });
  };

  const confirmAction = async () => {
    if (!confirmModal.user || !confirmModal.action) return;

    try {
      if (confirmModal.action === 'delete') {
        await userApi.deleteUser(confirmModal.user.id);
        addToast({
          title: 'Success',
          description: `User ${confirmModal.user.email} has been deleted.`,
          variant: 'success'
        });
        loadUsers(); // Reload users after deletion
      } else if (confirmModal.action === 'toggle-role') {
        const newRole = confirmModal.user.role === 'ADMIN' ? 'USER' : 'ADMIN';
        await userApi.updateUserRole(confirmModal.user.id, newRole);
        addToast({
          title: 'Success',
          description: `User ${confirmModal.user.email} has been ${newRole === 'ADMIN' ? 'promoted to' : 'demoted from'} administrator.`,
          variant: 'success'
        });
        loadUsers(); // Reload users after role change
      }
    } catch (error) {
      console.error('Failed to perform action:', error);
      addToast({
        title: 'Error',
        description: 'Failed to perform action. Please try again.',
        variant: 'destructive'
      });
    }

    setConfirmModal({ isOpen: false, user: null, action: null });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">User Management</h1>
            <p className="text-muted-foreground">
              Manage users, roles, and permissions
            </p>
          </div>
          <Button onClick={handleCreateUser}>
            <Plus className="mr-2 h-4 w-4" />
            Add User
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Administrators</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {users.filter(u => u.role === 'ADMIN').length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Verified Users</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {users.filter(u => u.isEmailVerified).length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filters */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search users by email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Users Table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.email}</TableCell>
                    <TableCell>
                      <Badge
                        variant={user.role === 'ADMIN' ? 'default' : 'secondary'}
                        className={cn(
                          user.role === 'ADMIN' && 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                        )}
                      >
                        {user.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        {user.isEmailVerified ? (
                          <>
                            <UserCheck className="h-4 w-4 text-green-500" />
                            <span className="text-green-600">Verified</span>
                          </>
                        ) : (
                          <>
                            <UserX className="h-4 w-4 text-red-500" />
                            <span className="text-red-600">Unverified</span>
                          </>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{formatDate(user.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewUser(user)}
                        >
                          View
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditUser(user)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggleRole(user)}
                        >
                          {user.role === 'ADMIN' ? 'Demote' : 'Promote'}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteUser(user)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t">
                <div className="text-sm text-muted-foreground">
                  Showing {Math.min((currentPage - 1) * itemsPerPage + 1, users.length)} to{' '}
                  {Math.min(currentPage * itemsPerPage, users.length)} of{' '}
                  {users.length} users
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => loadUsers(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <span className="text-sm">
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => loadUsers(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* User Modal */}
        <Modal
          isOpen={userModal.mode !== 'view' && userModal.user !== null || userModal.mode === 'create'}
          onClose={() => setUserModal({ user: null, mode: 'view' })}
          title={userModal.mode === 'create' ? 'Create User' : 'Edit User'}
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <Input
                type="email"
                defaultValue={userModal.user?.email || ''}
                placeholder="user@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Role</label>
              <select
                className="w-full p-2 border border-input rounded-md bg-background"
                defaultValue={userModal.user?.role || 'USER'}
              >
                <option value="USER">User</option>
                <option value="ADMIN">Administrator</option>
              </select>
            </div>
            <div className="flex justify-end space-x-3">
              <Button
                variant="outline"
                onClick={() => setUserModal({ user: null, mode: 'view' })}
              >
                Cancel
              </Button>
              <Button>
                {userModal.mode === 'create' ? 'Create User' : 'Update User'}
              </Button>
            </div>
          </div>
        </Modal>

        {/* Confirm Modal */}
        <ConfirmModal
          isOpen={confirmModal.isOpen}
          onClose={() => setConfirmModal({ isOpen: false, user: null, action: null })}
          onConfirm={confirmAction}
          title={confirmModal.action === 'delete' ? 'Delete User' : 'Change Role'}
          message={
            confirmModal.action === 'delete'
              ? `Are you sure you want to delete ${confirmModal.user?.email}? This action cannot be undone.`
              : `Are you sure you want to ${confirmModal.user?.role === 'ADMIN' ? 'demote' : 'promote'} ${confirmModal.user?.email}?`
          }
          confirmText={confirmModal.action === 'delete' ? 'Delete' : 'Confirm'}
          variant={confirmModal.action === 'delete' ? 'danger' : 'default'}
        />
      </div>
    </AdminLayout>
  );
}