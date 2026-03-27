/**
 * Task service
 */

import { api, handleApiError } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/constants";
import { Task, TaskCreateRequest, TaskUpdateRequest } from "@/types/task";

export const taskService = {
  /**
   * Get all tasks
   */
  list: async (skip: number = 0, limit: number = 10): Promise<Task[]> => {
    try {
      const { data } = await api.get<Task[]>(API_ENDPOINTS.TASKS.LIST, {
        params: { skip, limit },
      });
      return data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Get single task
   */
  get: async (id: number): Promise<Task> => {
    try {
      const { data } = await api.get<Task>(API_ENDPOINTS.TASKS.GET(id));
      return data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Create task
   */
  create: async (request: TaskCreateRequest): Promise<Task> => {
    try {
      const { data } = await api.post<Task>(API_ENDPOINTS.TASKS.CREATE, request);
      return data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Update task
   */
  update: async (id: number, request: TaskUpdateRequest): Promise<Task> => {
    try {
      const { data } = await api.put<Task>(API_ENDPOINTS.TASKS.UPDATE(id), request);
      return data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Delete task
   */
  delete: async (id: number): Promise<void> => {
    try {
      await api.delete(API_ENDPOINTS.TASKS.DELETE(id));
    } catch (error) {
      throw handleApiError(error);
    }
  },
};
