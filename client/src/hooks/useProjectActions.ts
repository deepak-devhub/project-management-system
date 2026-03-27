'use client';

import { useNotification } from './useNotification';
import { useConfirmation } from './useConfirmation';
import { api } from '@/lib/api';

interface UseProjectActionsOptions {
  onSuccess?: () => void;
  onError?: () => void;
}

const getErrorMessage = (error: any): string => {
  // Handle API error response with detail message
  if (error.response?.data?.detail) {
    return error.response.data.detail;
  }

  // Handle validation errors (array of errors)
  if (error.response?.data?.length > 0) {
    const firstError = error.response.data[0];
    if (typeof firstError === 'string') {
      return firstError;
    }
    if (firstError.msg) {
      return `${firstError.loc?.[1] || 'Field'}: ${firstError.msg}`;
    }
  }

  // Handle generic message property
  if (error.response?.data?.message) {
    return error.response.data.message;
  }

  // Handle status code specific messages
  if (error.response?.status === 400) {
    return 'Invalid project data. Please check your input.';
  }
  if (error.response?.status === 409) {
    return 'A project with this name already exists.';
  }
  if (error.response?.status === 401) {
    return 'You are not authorized to perform this action.';
  }
  if (error.response?.status === 403) {
    return 'You do not have permission to perform this action.';
  }
  if (error.response?.status === 404) {
    return 'Project not found.';
  }
  if (error.response?.status === 500) {
    return 'Server error. Please try again later.';
  }

  // Network error
  if (!error.response) {
    return 'Network error. Please check your connection.';
  }

  return 'Failed to process project request. Please try again.';
};

export const useProjectActions = (options: UseProjectActionsOptions = {}) => {
  const notification = useNotification();
  const { confirm } = useConfirmation();

  const createProject = async (data: any) => {
    try {
      if (!data.name || data.name.trim() === '') {
        throw new Error('Project name is required');
      }
      const response = await api.post('/projects', data);
      notification.success('Project created successfully!', 'Success');
      options.onSuccess?.();
      return response.data;
    } catch (error: any) {
      const message = error.response ? getErrorMessage(error) : (error.message || 'Failed to create project');
      notification.error(message, 'Creation Failed');
      options.onError?.();
      throw error;
    }
  };

  const updateProject = async (id: number, data: any) => {
    try {
      if (!data.name || data.name.trim() === '') {
        throw new Error('Project name is required');
      }
      const response = await api.put(`/projects/${id}`, data);
      notification.success('Project updated successfully!', 'Success');
      options.onSuccess?.();
      return response.data;
    } catch (error: any) {
      const message = error.response ? getErrorMessage(error) : (error.message || 'Failed to update project');
      notification.error(message, 'Update Failed');
      options.onError?.();
      throw error;
    }
  };

  const deleteProject = async (id: number, projectName?: string) => {
    console.log('🗑️ deleteProject called:', { id, projectName });
    const confirmed = await confirm({
      title: 'Delete Project',
      message: `Are you sure you want to delete ${projectName ? `"${projectName}"` : 'this project'}? All associated tasks will also be deleted. This action cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      isDestructive: true,
      onConfirm: async () => {
        try {
          console.log('🔄 Deleting project:', id);
          await api.delete(`/projects/${id}`);
          console.log('✅ Delete API success');
          notification.success('Project deleted successfully!', 'Deleted');
          console.log('📢 Success notification sent');
          options.onSuccess?.();
        } catch (error: any) {
          console.log('❌ Delete API error:', error);
          const message = error.response ? getErrorMessage(error) : (error.message || 'Failed to delete project');
          notification.error(message, 'Deletion Failed');
          options.onError?.();
          throw error;
        }
      },
    });
    return confirmed;
  };

  return {
    createProject,
    updateProject,
    deleteProject,
  };
};
