/**
 * Project related types
 */

export interface Project {
  id: number;
  title: string;
  description: string | null;
  owner_id: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectCreateRequest {
  title: string;
  description?: string;
}

export interface ProjectUpdateRequest {
  title?: string;
  description?: string;
}
