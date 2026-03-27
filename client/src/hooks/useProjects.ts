/**
 * Projects hook
 */

import { useState, useEffect, useCallback } from "react";
import { projectService } from "@/services/project.service";
import { Project, ProjectCreateRequest, ProjectUpdateRequest } from "@/types/project";
import { ApiError } from "@/lib/api";

interface UseProjectsState {
  projects: Project[];
  isLoading: boolean;
  error: ApiError | null;
}

export const useProjects = () => {
  const [state, setState] = useState<UseProjectsState>({
    projects: [],
    isLoading: false,
    error: null,
  });

  const fetchProjects = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const projects = await projectService.list();
      setState((prev) => ({ ...prev, projects, isLoading: false }));
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: error as ApiError,
        isLoading: false,
      }));
    }
  }, []);

  const createProject = useCallback(async (request: ProjectCreateRequest) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const project = await projectService.create(request);
      setState((prev) => ({
        ...prev,
        projects: [project, ...prev.projects],
        isLoading: false,
      }));
      return project;
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: error as ApiError,
        isLoading: false,
      }));
      throw error;
    }
  }, []);

  const updateProject = useCallback(async (id: number, request: ProjectUpdateRequest) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const project = await projectService.update(id, request);
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => (p.id === id ? project : p)),
        isLoading: false,
      }));
      return project;
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: error as ApiError,
        isLoading: false,
      }));
      throw error;
    }
  }, []);

  const deleteProject = useCallback(async (id: number) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      await projectService.delete(id);
      setState((prev) => ({
        ...prev,
        projects: prev.projects.filter((p) => p.id !== id),
        isLoading: false,
      }));
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: error as ApiError,
        isLoading: false,
      }));
      throw error;
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  return {
    ...state,
    fetchProjects,
    createProject,
    updateProject,
    deleteProject,
  };
};
