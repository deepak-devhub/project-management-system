'use client';

import { useNotification } from './useNotification';
import { useConfirmation } from './useConfirmation';
import { api } from '@/lib/api';

interface UseUserActionsOptions {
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
    return 'Invalid employee data. Please check your input.';
  }
  if (error.response?.status === 409) {
    return 'An employee with this email already exists.';
  }
  if (error.response?.status === 401) {
    return 'You are not authorized to perform this action.';
  }
  if (error.response?.status === 403) {
    return 'You do not have permission to perform this action.';
  }
  if (error.response?.status === 404) {
    return 'Employee not found.';
  }
  if (error.response?.status === 500) {
    return 'Server error. Please try again later.';
  }

  // Network error
  if (!error.response) {
    return 'Network error. Please check your connection.';
  }

  return 'Failed to process employee request. Please try again.';
};

export const useUserActions = (options: UseUserActionsOptions = {}) => {
  const notification = useNotification();
  const { confirm } = useConfirmation();

  const createUser = async (data: any) => {
    try {
      if (!data.name || data.name.trim() === '') {
        throw new Error('Full name is required');
      }
      if (!data.email || data.email.trim() === '') {
        throw new Error('Email is required');
      }
      if (!data.password || data.password.trim() === '') {
        throw new Error('Password is required');
      }
      if (data.password.length < 6) {
        throw new Error('Password must be at least 6 characters');
      }
      const response = await api.post('/users', data);
      notification.success('Employee created successfully!', 'Success');
      options.onSuccess?.();
      return response.data;
    } catch (error: any) {
      // For API errors, use getErrorMessage; for validation errors, use error.message
      const message = error.response ? getErrorMessage(error) : (error.message || 'Failed to create employee');
      notification.error(message, 'Creation Failed');
      options.onError?.();
      throw error;
    }
  };

  const updateUser = async (id: number, data: any) => {
    try {
      if (data.name && data.name.trim() === '') {
        throw new Error('Full name cannot be empty');
      }
      if (data.email && data.email.trim() === '') {
        throw new Error('Email cannot be empty');
      }
      const response = await api.put(`/users/${id}`, data);
      notification.success('Employee updated successfully!', 'Success');
      options.onSuccess?.();
      return response.data;
    } catch (error: any) {
      const message = error.response ? getErrorMessage(error) : (error.message || 'Failed to update employee');
      notification.error(message, 'Update Failed');
      options.onError?.();
      throw error;
    }
  };

  const deleteUser = async (id: number, userName?: string) => {
    const confirmed = await confirm({
      title: 'Delete Employee',
      message: `Are you sure you want to delete ${userName ? `"${userName}"` : 'this employee'}? This action cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      isDestructive: true,
      onConfirm: async () => {
        try {
          await api.delete(`/users/${id}`);
          notification.success('Employee deleted successfully!', 'Deleted');
          options.onSuccess?.();
        } catch (error: any) {
          const message = error.response ? getErrorMessage(error) : (error.message || 'Failed to delete employee');
          notification.error(message, 'Deletion Failed');
          options.onError?.();
          throw error;
        }
      },
    });
    return confirmed;
  };

  return {
    createUser,
    updateUser,
    deleteUser,
  };
};
