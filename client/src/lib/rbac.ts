/**
 * Role-Based Access Control (RBAC) utilities
 * Provides functions to check user permissions and access levels
 */

import { LayoutDashboard, FolderOpen, Users, CheckSquare } from 'lucide-react';

export type UserRole = 'admin' | 'developer';

export interface RolePermissions {
  admin: {
    canAccessDashboard: boolean;
    canAccessProjects: boolean;
    canAccessEmployees: boolean;
    canAccessTasks: boolean;
    canAccessSettings: boolean;
    canAccessDeveloperProjects: boolean;
  };
  developer: {
    canAccessDashboard: boolean;
    canAccessProjects: boolean;
    canAccessEmployees: boolean;
    canAccessTasks: boolean;
    canAccessSettings: boolean;
    canAccessDeveloperProjects: boolean;
  };
}

// Define exact permissions per role
export const ROLE_PERMISSIONS: RolePermissions = {
  admin: {
    canAccessDashboard: true,
    canAccessProjects: true,
    canAccessEmployees: true,
    canAccessTasks: true,
    canAccessSettings: true,
    canAccessDeveloperProjects: false,
  },
  developer: {
    canAccessDashboard: true,
    canAccessProjects: true,
    canAccessEmployees: false,
    canAccessTasks: true,
    canAccessSettings: true,
    canAccessDeveloperProjects: true,
  },
};

/**
 * Check if a user with given role can access a specific page
 */
export function canAccessPage(role: UserRole | undefined, pagePath: string): boolean {
  if (!role) return false;

  if (role === 'admin') {
    // Admin can access /auth/admin/*
    return pagePath.startsWith('/auth/admin');
  }

  if (role === 'developer') {
    // Developer can access /auth/dev/*
    return pagePath.startsWith('/auth/dev');
  }

  return false;
}

/**
 * Get navigation items based on user role
 */
export function getNavItems(role: UserRole | undefined) {
  if (!role) return [];

  if (role === 'admin') {
    return [
      { href: '/auth/admin', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/auth/admin/projects', label: 'Projects', icon: FolderOpen },
      { href: '/auth/admin/employees', label: 'Developers', icon: Users },
      { href: '/auth/admin/tasks', label: 'Tasks', icon: CheckSquare },
    ];
  }

  if (role === 'developer') {
    return [
      { href: '/auth/dev', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/auth/dev/projects', label: 'Projects', icon: FolderOpen },
      { href: '/auth/dev/tasks', label: 'Tasks', icon: CheckSquare },
    ];
  }

  return [];
}

/**
 * Check if user is an admin
 */
export function isAdmin(role: UserRole | undefined): boolean {
  return role === 'admin';
}

/**
 * Check if user is a developer
 */
export function isDeveloper(role: UserRole | undefined): boolean {
  return role === 'developer';
}
