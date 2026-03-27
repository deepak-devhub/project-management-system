/**
 * Application constants
 */

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api/v1";

export const ROUTES = {
  HOME: "/",
  LOGIN: "/",
  REGISTER: "/register",
  DASHBOARD: "/dashboard",
};

export const ADMIN_ROUTES = {
  HOME: "/auth/admin",
  PROJECTS: "/auth/admin/projects",
  EMPLOYEES: "/auth/admin/employees",
  TASKS: "/auth/admin/tasks",
};

export const DEVELOPER_ROUTES = {
  HOME: "/auth/dev",
  PROJECTS: "/auth/dev/projects",
  TASKS: "/auth/dev/tasks",
};

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
  },
  USERS: {
    ME: "/users/me",
    GET: (id: number) => `/users/${id}`,
    UPDATE_ME: "/users/me",
    LIST: "/users",
  },
  PROJECTS: {
    LIST: "/projects",
    CREATE: "/projects",
    GET: (id: number) => `/projects/${id}`,
    UPDATE: (id: number) => `/projects/${id}`,
    DELETE: (id: number) => `/projects/${id}`,
  },
  TASKS: {
    LIST: "/tasks",
    CREATE: "/tasks",
    GET: (id: number) => `/tasks/${id}`,
    UPDATE: (id: number) => `/tasks/${id}`,
    DELETE: (id: number) => `/tasks/${id}`,
  },
};

export const TOKEN_KEY = "access_token";
export const USER_KEY = "user";

export const TASK_STATUS_LABELS = {
  todo: "To Do",
  in_progress: "In Progress",
  done: "Done",
};

export const TASK_STATUS_COLORS = {
  todo: "bg-gray-100 text-gray-800",
  in_progress: "bg-blue-100 text-blue-800",
  done: "bg-green-100 text-green-800",
};
