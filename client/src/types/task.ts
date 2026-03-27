/**
 * Task related types
 */

export enum TaskStatus {
  TODO = "todo",
  IN_PROGRESS = "in_progress",
  DONE = "done",
}

export interface Task {
  id: number;
  title: string;
  description: string | null;
  project_id: number;
  assigned_to_id: number | null;
  status: TaskStatus;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface TaskCreateRequest {
  title: string;
  description?: string;
  project_id: number;
  assigned_to_id?: number;
  due_date?: string;
}

export interface TaskUpdateRequest {
  title?: string;
  description?: string;
  status?: TaskStatus;
  assigned_to_id?: number;
  due_date?: string;
}
