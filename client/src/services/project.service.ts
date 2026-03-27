/**
 * Project service
 */

import { api, handleApiError } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/constants";
import { Project, ProjectCreateRequest, ProjectUpdateRequest } from "@/types/project";

export const projectService = {
  /**
   * Get all projects
   */
  list: async (skip: number = 0, limit: number = 10): Promise<Project[]> => {
    try {
      const { data } = await api.get<Project[]>(API_ENDPOINTS.PROJECTS.LIST, {
        params: { skip, limit },
      });
      return data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Get single project
   */
  get: async (id: number): Promise<Project> => {
    try {
      const { data } = await api.get<Project>(API_ENDPOINTS.PROJECTS.GET(id));
      return data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Create project
   */
  create: async (request: ProjectCreateRequest): Promise<Project> => {
    try {
      const { data } = await api.post<Project>(API_ENDPOINTS.PROJECTS.CREATE, request);
      return data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Update project
   */
  update: async (id: number, request: ProjectUpdateRequest): Promise<Project> => {
    try {
      const { data } = await api.put<Project>(API_ENDPOINTS.PROJECTS.UPDATE(id), request);
      return data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Delete project
   */
  delete: async (id: number): Promise<void> => {
    try {
      await api.delete(API_ENDPOINTS.PROJECTS.DELETE(id));
    } catch (error) {
      throw handleApiError(error);
    }
  },
};
