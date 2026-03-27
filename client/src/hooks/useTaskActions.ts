'use client';

import { useNotification } from './useNotification';
import { useConfirmation } from './useConfirmation';
import { api } from '@/lib/api';

interface UseTaskActionsOptions {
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
    return 'Invalid task data. Please check your input.';
  }
  if (error.response?.status === 401) {
    return 'You are not authorized to perform this action.';
  }
  if (error.response?.status === 403) {
    return 'You do not have permission to perform this action.';
  }
  if (error.response?.status === 404) {
    return 'Task not found.';
  }
  if (error.response?.status === 500) {
    return 'Server error. Please try again later.';
  }

  // Network error
  if (!error.response) {
    return 'Network error. Please check your connection.';
  }

  return 'Failed to process task request. Please try again.';
};

export const useTaskActions = (options: UseTaskActionsOptions = {}) => {
  const notification = useNotification();
  const { confirm } = useConfirmation();

  const createTask = async (data: any) => {
    try {
      if (!data.title || data.title.trim() === '') {
        throw new Error('Task title is required');
      }
      if (!data.project_id) {
        throw new Error('Please select a project');
      }
      const response = await api.post('/tasks', data);
      notification.success('Task created successfully!', 'Success');
      options.onSuccess?.();
      return response.data;
    } catch (error: any) {
      const message = error.response ? getErrorMessage(error) : (error.message || 'Failed to create task');
      notification.error(message, 'Creation Failed');
      options.onError?.();
      throw error;
    }
  };

  const updateTask = async (id: number, data: any) => {
    try {
      if (data.title && data.title.trim() === '') {
        throw new Error('Task title cannot be empty');
      }
      const response = await api.put(`/tasks/${id}`, data);
      notification.success('Task updated successfully!', 'Success');
      options.onSuccess?.();
      return response.data;
    } catch (error: any) {
      const message = error.response ? getErrorMessage(error) : (error.message || 'Failed to update task');
      notification.error(message, 'Update Failed');
      options.onError?.();
      throw error;
    }
  };

  const deleteTask = async (id: number, taskTitle?: string) => {
    console.log('🗑️ Delete task called:', { id, taskTitle });
    const confirmed = await confirm({
      title: 'Delete Task',
      message: `Are you sure you want to delete ${taskTitle ? `"${taskTitle}"` : 'this task'}? This action cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      isDestructive: true,
      onConfirm: async () => {
        console.log('✅ Delete confirmed for task:', id);
        try {
          console.log('🔄 Deleting task from API:', id);
          await api.delete(`/tasks/${id}`);
          console.log('✅ Delete API success');
          notification.success('Task deleted successfully!', 'Deleted');
          console.log('📢 Success notification sent');
          options.onSuccess?.();
        } catch (error: any) {
          console.log('❌ Delete API error:', error);
          const message = error.response ? getErrorMessage(error) : (error.message || 'Failed to delete task');
          notification.error(message, 'Deletion Failed');
          options.onError?.();
          throw error;
        }
      },
    });
    return confirmed;
  };

  const updateTaskStatus = async (id: number, status: string) => {
    try {
      const response = await api.put(`/tasks/${id}/status`, { status });
      notification.success('Status updated!', 'Success');
      options.onSuccess?.();
      return response.data;
    } catch (error: any) {
      const message = error.response ? getErrorMessage(error) : (error.message || 'Failed to update status');
      notification.error(message, 'Status Update Failed');
      options.onError?.();
      throw error;
    }
  };

  const assignDeveloper = async (taskId: number, developerId: number, developerName?: string) => {
    try {
      if (!developerId) {
        throw new Error('Please select a developer to assign');
      }
      const response = await api.put(`/tasks/${taskId}`, { assigned_to_id: developerId });
      notification.success(
        `Task assigned to ${developerName || 'developer'}!`,
        'Assigned'
      );
      options.onSuccess?.();
      return response.data;
    } catch (error: any) {
      const message = error.response ? getErrorMessage(error) : (error.message || 'Failed to assign developer');
      notification.error(message, 'Assignment Failed');
      options.onError?.();
      throw error;
    }
  };

  return {
    createTask,
    updateTask,
    deleteTask,
    updateTaskStatus,
    assignDeveloper,
  };
};
