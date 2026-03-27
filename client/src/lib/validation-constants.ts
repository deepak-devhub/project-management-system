/**
 * Validation constants shared between frontend and backend
 * Keep these in sync with server/app/schemas/
 */

export const VALIDATION_LIMITS = {
  // Project fields (real-world standard limits)
  PROJECT: {
    NAME_MIN: 1,
    NAME_MAX: 100,  // Industry standard: concise project titles
    DESCRIPTION_MAX: 500,  // Industry standard: good paragraph length
  },

  // Task fields (real-world standard limits)
  TASK: {
    TITLE_MIN: 1,
    TITLE_MAX: 100,  // Industry standard: concise task titles
    DESCRIPTION_MAX: 500,  // Industry standard: good paragraph length
  },

  // User/Employee fields (research-based limits)
  USER: {
    NAME_MIN: 1,
    NAME_MAX: 100,  // Research-based: covers all realistic names (LinkedIn: 100, Google: 100)
    EMAIL_MIN: 5,  // min@x.x
    EMAIL_MAX: 254,  // RFC 5321 standard (email spec)
    PASSWORD_MIN: 8,  // NIST standard
    PASSWORD_MAX: 128,  // NIST standard (secure but not excessive)
  },
};

/**
 * Validation error messages
 */
export const VALIDATION_MESSAGES = {
  PROJECT: {
    NAME_REQUIRED: 'Project name is required',
    NAME_TOO_LONG: `Project name must be ${VALIDATION_LIMITS.PROJECT.NAME_MAX} characters or less`,
    DESCRIPTION_TOO_LONG: `Description must be ${VALIDATION_LIMITS.PROJECT.DESCRIPTION_MAX} characters or less`,
  },

  TASK: {
    TITLE_REQUIRED: 'Task title is required',
    TITLE_TOO_LONG: `Task title must be ${VALIDATION_LIMITS.TASK.TITLE_MAX} characters or less`,
    DESCRIPTION_TOO_LONG: `Description must be ${VALIDATION_LIMITS.TASK.DESCRIPTION_MAX} characters or less`,
  },

  USER: {
    NAME_REQUIRED: 'Full name is required',
    NAME_TOO_LONG: `Name must be ${VALIDATION_LIMITS.USER.NAME_MAX} characters or less`,
    EMAIL_REQUIRED: 'Email is required',
    EMAIL_INVALID: 'Please enter a valid email address',
    PASSWORD_REQUIRED: 'Password is required',
    PASSWORD_TOO_SHORT: `Password must be at least ${VALIDATION_LIMITS.USER.PASSWORD_MIN} characters`,
    PASSWORD_TOO_LONG: `Password must be ${VALIDATION_LIMITS.USER.PASSWORD_MAX} characters or less`,
    PASSWORD_UPPERCASE: 'Password must contain at least one uppercase letter (A-Z)',
    PASSWORD_DIGIT: 'Password must contain at least one digit (0-9)',
  },
};
