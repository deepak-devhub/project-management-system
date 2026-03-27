/**
 * Tasks hook
 */

import { useState, useEffect, useCallback } from "react";
import { taskService } from "@/services/task.service";
import { Task, TaskCreateRequest, TaskUpdateRequest } from "@/types/task";
import { ApiError } from "@/lib/api";

interface UseTasksState {
  tasks: Task[];
  isLoading: boolean;
  error: ApiError | null;
}

export const useTasks = () => {
  const [state, setState] = useState<UseTasksState>({
    tasks: [],
    isLoading: false,
    error: null,
  });

  const fetchTasks = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const tasks = await taskService.list();
      setState((prev) => ({ ...prev, tasks, isLoading: false }));
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: error as ApiError,
        isLoading: false,
      }));
    }
  }, []);

  const createTask = useCallback(async (request: TaskCreateRequest) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const task = await taskService.create(request);
      setState((prev) => ({
        ...prev,
        tasks: [task, ...prev.tasks],
        isLoading: false,
      }));
      return task;
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: error as ApiError,
        isLoading: false,
      }));
      throw error;
    }
  }, []);

  const updateTask = useCallback(async (id: number, request: TaskUpdateRequest) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const task = await taskService.update(id, request);
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? task : t)),
        isLoading: false,
      }));
      return task;
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: error as ApiError,
        isLoading: false,
      }));
      throw error;
    }
  }, []);

  const deleteTask = useCallback(async (id: number) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      await taskService.delete(id);
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== id),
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
    fetchTasks();
  }, [fetchTasks]);

  return {
    ...state,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
  };
};
