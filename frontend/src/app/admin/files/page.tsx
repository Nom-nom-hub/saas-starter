'use client';

import { useState, useEffect } from 'react';
import { AdminLayout } from '@/components/admin/admin-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Modal, ConfirmModal } from '@/components/ui/modal';
import { Badge } from '@/components/ui/badge';
import {
  Upload,
  FileText,
  Image,
  Video,
  File,
  Download,
  Eye,
  Trash2,
  Edit,
  Folder,
  ChevronRight,
  Search,
  Plus,
  Grid,
  List
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/components/ui/toast';

interface FileItem {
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

export default function AdminFilesPage() {
  const { addToast } = useToast();
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    file: FileItem | null;
    files: FileItem[] | null;
    action: 'delete' | 'bulk-delete' | null
  }>({
    isOpen: false,
    file: null,
    files: null,
    action: null
  });

  // Mock data for now - will be replaced with API calls
  useEffect(() => {
    const mockFiles: FileItem[] = [
      {
        id: '1',
        filename: 'document.pdf',
        originalName: 'Important Document.pdf',
        size: 2048000,
        mimeType: 'application/pdf',
        isPublic: false,
        createdAt: '2024-01-01T00:00:00Z',
        userId: '1',
        userEmail: 'user@example.com'
      },
      {
        id: '2',
        filename: 'image.jpg',
        originalName: 'Screenshot.jpg',
        size: 512000,
        mimeType: 'image/jpeg',
        isPublic: true,
        createdAt: '2024-01-02T00:00:00Z',
        userId: '2',
        userEmail: 'test@example.com'
      },
      {
        id: '3',
        filename: 'video.mp4',
        originalName: 'Demo Video.mp4',
        size: 10240000,
        mimeType: 'video/mp4',
        isPublic: false,
        createdAt: '2024-01-03T00:00:00Z',
        userId: '1',
        userEmail: 'user@example.com'
      }
    ];
    setFiles(mockFiles);
    setLoading(false);
  }, []);

  const filteredFiles = files.filter(file =>
    file.originalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    file.filename.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return Image;
    if (mimeType.startsWith('video/')) return Video;
    if (mimeType === 'application/pdf') return FileText;
    return File;
  };

  const formatFileSize = (bytes: number) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleViewFile = (file: FileItem) => {
    setSelectedFile(file);
  };

  const handleDownloadFile = (file: FileItem) => {
    // Mock download - will be replaced with actual download
    console.log('Downloading file:', file.filename);
  };

  const handleDeleteFile = (file: FileItem) => {
    setConfirmModal({ isOpen: true, file, files: null, action: 'delete' });
  };

  const confirmAction = async () => {
    if ((!confirmModal.file && !confirmModal.files) || !confirmModal.action) return;

    try {
      if (confirmModal.action === 'delete' && confirmModal.file) {
        // Single file delete
        setFiles(files.filter(f => f.id !== confirmModal.file!.id));
        addToast({
          title: 'Success',
          description: `File "${confirmModal.file.originalName}" has been deleted.`,
          variant: 'success'
        });
      } else if (confirmModal.action === 'bulk-delete' && confirmModal.files) {
        // Bulk delete
        const fileIds = confirmModal.files.map(f => f.id);
        setFiles(files.filter(f => !fileIds.includes(f.id)));
        addToast({
          title: 'Success',
          description: `${confirmModal.files.length} files have been deleted.`,
          variant: 'success'
        });
        setSelectedFiles(new Set()); // Clear selection
      }
    } catch (error) {
      addToast({
        title: 'Error',
        description: 'Failed to delete files. Please try again.',
        variant: 'destructive'
      });
    }

    setConfirmModal({ isOpen: false, file: null, files: null, action: null });
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Mock upload - will be replaced with actual upload
      console.log('Uploading file:', file.name);
      setUploadModalOpen(false);
    }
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
            <h1 className="text-3xl font-bold">File Management</h1>
            <p className="text-muted-foreground">
              Browse, upload, and manage files across the platform
            </p>
          </div>
          <div className="flex items-center space-x-3">
            {selectedFiles.size > 0 && (
              <Button
                variant="destructive"
                onClick={() => {
                  const selectedFilesArray = files.filter(f => selectedFiles.has(f.id));
                  setConfirmModal({
                    isOpen: true,
                    file: null,
                    files: selectedFilesArray,
                    action: 'bulk-delete'
                  });
                }}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Selected ({selectedFiles.size})
              </Button>
            )}
            <Button onClick={() => setUploadModalOpen(true)}>
              <Upload className="mr-2 h-4 w-4" />
              Upload File
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Files</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{files.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Size</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatFileSize(files.reduce((sum, file) => sum + file.size, 0))}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Public Files</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {files.filter(f => f.isPublic).length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">This Month</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {files.filter(f => new Date(f.createdAt).getMonth() === new Date().getMonth()).length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and View Controls */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="relative max-w-sm">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search files..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                {viewMode === 'list' && (
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={filteredFiles.length > 0 && selectedFiles.size === filteredFiles.length}
                      onChange={(e) => {
                        const newSelected = new Set(selectedFiles);
                        if (e.target.checked) {
                          filteredFiles.forEach(file => newSelected.add(file.id));
                        } else {
                          filteredFiles.forEach(file => newSelected.delete(file.id));
                        }
                        setSelectedFiles(newSelected);
                      }}
                      className="rounded border-gray-300"
                    />
                    <span className="text-sm text-muted-foreground">
                      Select All ({selectedFiles.size} selected)
                    </span>
                  </div>
                )}
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant={viewMode === 'list' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                >
                  <List className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Files Display */}
        {viewMode === 'list' ? (
          <Card>
            <CardContent className="p-0">
              <div className="divide-y">
                {filteredFiles.map((file) => {
                  const FileIcon = getFileIcon(file.mimeType);
                  const isSelected = selectedFiles.has(file.id);

                  return (
                    <div key={file.id} className="p-4 hover:bg-muted/50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={(e) => {
                              const newSelected = new Set(selectedFiles);
                              if (e.target.checked) {
                                newSelected.add(file.id);
                              } else {
                                newSelected.delete(file.id);
                              }
                              setSelectedFiles(newSelected);
                            }}
                            className="rounded border-gray-300"
                          />
                          <FileIcon className="h-8 w-8 text-muted-foreground" />
                          <div>
                            <h3 className="font-medium">{file.originalName}</h3>
                            <p className="text-sm text-muted-foreground">
                              {file.filename} • {formatFileSize(file.size)} • Uploaded by {file.userEmail}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant={file.isPublic ? 'default' : 'secondary'}>
                            {file.isPublic ? 'Public' : 'Private'}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {formatDate(file.createdAt)}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewFile(file)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDownloadFile(file)}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteFile(file)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
            {filteredFiles.map((file) => {
              const FileIcon = getFileIcon(file.mimeType);
              const isSelected = selectedFiles.has(file.id);

              return (
                <Card key={file.id} className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="text-center space-y-3">
                      <div className="flex justify-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => {
                            const newSelected = new Set(selectedFiles);
                            if (e.target.checked) {
                              newSelected.add(file.id);
                            } else {
                              newSelected.delete(file.id);
                            }
                            setSelectedFiles(newSelected);
                          }}
                          className="rounded border-gray-300"
                        />
                      </div>
                      <FileIcon className="h-12 w-12 mx-auto text-muted-foreground" />
                      <div>
                        <h3 className="font-medium text-sm truncate" title={file.originalName}>
                          {file.originalName}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          {formatFileSize(file.size)}
                        </p>
                      </div>
                      <div className="flex justify-center space-x-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewFile(file)}
                        >
                          <Eye className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDownloadFile(file)}
                        >
                          <Download className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* File Details Modal */}
        <Modal
          isOpen={!!selectedFile}
          onClose={() => setSelectedFile(null)}
          title="File Details"
        >
          {selectedFile && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">File Name</label>
                <p className="text-sm">{selectedFile.originalName}</p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Internal Name</label>
                <p className="text-sm">{selectedFile.filename}</p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Size</label>
                <p className="text-sm">{formatFileSize(selectedFile.size)}</p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Type</label>
                <p className="text-sm">{selectedFile.mimeType}</p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Owner</label>
                <p className="text-sm">{selectedFile.userEmail}</p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Visibility</label>
                <Badge variant={selectedFile.isPublic ? 'default' : 'secondary'}>
                  {selectedFile.isPublic ? 'Public' : 'Private'}
                </Badge>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Created</label>
                <p className="text-sm">{formatDate(selectedFile.createdAt)}</p>
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setSelectedFile(null)}
                >
                  Close
                </Button>
                <Button onClick={() => handleDownloadFile(selectedFile)}>
                  <Download className="mr-2 h-4 w-4" />
                  Download
                </Button>
              </div>
            </div>
          )}
        </Modal>

        {/* Upload Modal */}
        <Modal
          isOpen={uploadModalOpen}
          onClose={() => setUploadModalOpen(false)}
          title="Upload File"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Select File</label>
              <Input
                type="file"
                onChange={handleFileUpload}
                accept="*/*"
              />
            </div>
            <div className="flex justify-end space-x-3">
              <Button
                variant="outline"
                onClick={() => setUploadModalOpen(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        </Modal>

        {/* Confirm Modal */}
        <ConfirmModal
          isOpen={confirmModal.isOpen}
          onClose={() => setConfirmModal({ isOpen: false, file: null, files: null, action: null })}
          onConfirm={confirmAction}
          title="Delete File"
          message={`Are you sure you want to delete "${confirmModal.file?.originalName}"? This action cannot be undone.`}
          confirmText="Delete"
          variant="danger"
        />
      </div>
    </AdminLayout>
  );
}