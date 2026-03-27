/**
 * User related types
 */

export interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "developer";
  created_at: string;
  updated_at: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  username: string;
  password: string;
  full_name?: string;
}

export interface UserUpdateRequest {
  email?: string;
  full_name?: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}
