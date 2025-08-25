import api from './api';

// User Management APIs
export interface User {
  id: string;
  email: string;
  role: 'ADMIN' | 'USER';
  isEmailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UsersResponse {
  data: User[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const userApi = {
  // Get all users with pagination
  async getUsers(page: number = 1, limit: number = 10): Promise<UsersResponse> {
    const response = await api.get(`/api/users?page=${page}&limit=${limit}`);
    return response.data;
  },

  // Get user by ID
  async getUserById(id: string): Promise<User> {
    const response = await api.get(`/api/users/${id}`);
    return response.data;
  },

  // Update user
  async updateUser(id: string, data: Partial<User>): Promise<User> {
    const response = await api.put(`/api/users/${id}`, data);
    return response.data;
  },

  // Update user role
  async updateUserRole(id: string, role: 'ADMIN' | 'USER'): Promise<User> {
    const response = await api.put(`/api/users/${id}/role`, { role });
    return response.data;
  },

  // Delete user
  async deleteUser(id: string): Promise<void> {
    await api.delete(`/api/users/${id}`);
  }
};

// File Management APIs
export interface FileItem {
  id: string;
  filename: string;
  originalName: string;
  size: number;
  mimeType: string;
  isPublic: boolean;
  createdAt: string;
  userId: string;
  userEmail: string;
}

export interface FilesResponse {
  data: FileItem[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const fileApi = {
  // Get all files with pagination
  async getFiles(page: number = 1, limit: number = 10): Promise<FilesResponse> {
    const response = await api.get(`/api/files?page=${page}&limit=${limit}`);
    return response.data;
  },

  // Upload file
  async uploadFile(file: File): Promise<{ message: string; file: FileItem }> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post('/api/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Get file by ID
  async getFileById(id: string): Promise<FileItem> {
    const response = await api.get(`/api/files/${id}`);
    return response.data;
  },

  // Download file
  async downloadFile(id: string): Promise<Blob> {
    const response = await api.get(`/api/files/${id}/download`, {
      responseType: 'blob',
    });
    return response.data;
  },

  // Update file metadata
  async updateFileMetadata(id: string, data: Partial<FileItem>): Promise<FileItem> {
    const response = await api.put(`/api/files/${id}`, data);
    return response.data;
  },

  // Delete file
  async deleteFile(id: string): Promise<void> {
    await api.delete(`/api/files/${id}`);
  }
};

// System Statistics APIs
export interface SystemStats {
  totalUsers: number;
  totalFiles: number;
  totalStorageUsed: number;
  activeSessions: number;
}

export const systemApi = {
  // Get system statistics
  async getStats(): Promise<SystemStats> {
    const response = await api.get('/api/system/stats');
    return response.data;
  },

  // Get system settings
  async getSettings(): Promise<Record<string, any>> {
    const response = await api.get('/api/system/settings');
    return response.data;
  },

  // Update system settings
  async updateSettings(settings: Record<string, any>): Promise<void> {
    await api.put('/api/system/settings', settings);
  }
};

// Activity Logs APIs
export interface ActivityLog {
  id: string;
  action: string;
  userId: string;
  userEmail: string;
  details: string;
  createdAt: string;
}

export interface ActivityLogsResponse {
  data: ActivityLog[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const activityApi = {
  // Get activity logs with pagination
  async getLogs(page: number = 1, limit: number = 10): Promise<ActivityLogsResponse> {
    const response = await api.get(`/api/system/logs?page=${page}&limit=${limit}`);
    return response.data;
  }
};