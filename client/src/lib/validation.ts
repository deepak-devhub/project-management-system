/**
 * Client-side validation functions
 * These mirror the backend validation in server/app/schemas/
 */

import { VALIDATION_LIMITS, VALIDATION_MESSAGES } from './validation-constants';

export interface ValidationError {
  field: string;
  message: string;
}

/**
 * Project validation
 */
export const validateProject = (name: string, description?: string): ValidationError[] => {
  const errors: ValidationError[] = [];

  if (!name || name.trim() === '') {
    errors.push({ field: 'name', message: VALIDATION_MESSAGES.PROJECT.NAME_REQUIRED });
  } else if (name.length > VALIDATION_LIMITS.PROJECT.NAME_MAX) {
    errors.push({ field: 'name', message: VALIDATION_MESSAGES.PROJECT.NAME_TOO_LONG });
  }

  if (description && description.length > VALIDATION_LIMITS.PROJECT.DESCRIPTION_MAX) {
    errors.push({ field: 'description', message: VALIDATION_MESSAGES.PROJECT.DESCRIPTION_TOO_LONG });
  }

  return errors;
};

/**
 * Task validation
 */
export const validateTask = (title: string, description?: string, projectId?: number): ValidationError[] => {
  const errors: ValidationError[] = [];

  if (!title || title.trim() === '') {
    errors.push({ field: 'title', message: VALIDATION_MESSAGES.TASK.TITLE_REQUIRED });
  } else if (title.length > VALIDATION_LIMITS.TASK.TITLE_MAX) {
    errors.push({ field: 'title', message: VALIDATION_MESSAGES.TASK.TITLE_TOO_LONG });
  }

  if (description && description.length > VALIDATION_LIMITS.TASK.DESCRIPTION_MAX) {
    errors.push({ field: 'description', message: VALIDATION_MESSAGES.TASK.DESCRIPTION_TOO_LONG });
  }

  if (!projectId || projectId === 0) {
    errors.push({ field: 'project_id', message: 'Project is required' });
  }

  return errors;
};

/**
 * User/Employee validation
 */
export const validateUser = (
  name: string,
  email: string,
  password?: string
): ValidationError[] => {
  const errors: ValidationError[] = [];

  // Name validation
  if (!name || name.trim() === '') {
    errors.push({ field: 'name', message: VALIDATION_MESSAGES.USER.NAME_REQUIRED });
  } else if (name.length > VALIDATION_LIMITS.USER.NAME_MAX) {
    errors.push({ field: 'name', message: VALIDATION_MESSAGES.USER.NAME_TOO_LONG });
  }

  // Email validation
  if (!email || email.trim() === '') {
    errors.push({ field: 'email', message: VALIDATION_MESSAGES.USER.EMAIL_REQUIRED });
  } else if (!isValidEmail(email)) {
    errors.push({ field: 'email', message: VALIDATION_MESSAGES.USER.EMAIL_INVALID });
  }

  // Password validation (only if provided - for create)
  if (password !== undefined) {
    if (!password || password.trim() === '') {
      errors.push({ field: 'password', message: VALIDATION_MESSAGES.USER.PASSWORD_REQUIRED });
    } else {
      if (password.length < VALIDATION_LIMITS.USER.PASSWORD_MIN) {
        errors.push({ field: 'password', message: VALIDATION_MESSAGES.USER.PASSWORD_TOO_SHORT });
      }
      if (password.length > VALIDATION_LIMITS.USER.PASSWORD_MAX) {
        errors.push({ field: 'password', message: VALIDATION_MESSAGES.USER.PASSWORD_TOO_LONG });
      }
      if (!/[A-Z]/.test(password)) {
        errors.push({ field: 'password', message: VALIDATION_MESSAGES.USER.PASSWORD_UPPERCASE });
      }
      if (!/\d/.test(password)) {
        errors.push({ field: 'password', message: VALIDATION_MESSAGES.USER.PASSWORD_DIGIT });
      }
    }
  }

  return errors;
};

/**
 * Email validation
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Get character count display text
 */
export const getCharCountText = (current: number, max: number): string => {
  return `${current}/${max}`;
};

/**
 * Check if input exceeds limit
 */
export const isOverLimit = (current: number, max: number): boolean => {
  return current > max;
};
