/**
 * Data validation utilities for ModernPlanner
 * Validates task and user preference data according to the data model
 */

/**
 * Validates a task object against the data model
 * @param {Object} task - The task object to validate
 * @returns {Array} Array of validation error messages (empty if valid)
 */
export const validateTask = (task) => {
  const errors = [];
  
  // Title validation
  if (!task.title || typeof task.title !== 'string') {
    errors.push('Title is required and must be a string');
  } else if (task.title.trim().length === 0) {
    errors.push('Title cannot be empty');
  } else if (task.title.length > 200) {
    errors.push('Title must be 200 characters or less');
  }
  
  // Due date validation
  if (task.dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(task.dueDate)) {
    errors.push('Due date must be in YYYY-MM-DD format');
  }
  
  // Completion status validation
  if (task.completed !== undefined && typeof task.completed !== 'boolean') {
    errors.push('Completed must be a boolean value');
  }
  
  return errors;
};

/**
 * Validates user preferences object against the data model
 * @param {Object} preferences - The preferences object to validate
 * @returns {Array} Array of validation error messages (empty if valid)
 */
export const validatePreferences = (preferences) => {
  const errors = [];
  const validThemes = ['light', 'dark'];
  const validViews = ['month', 'week', 'day'];
  const validDisplays = ['dots', 'text'];
  
  if (preferences.theme && !validThemes.includes(preferences.theme)) {
    errors.push('Theme must be "light" or "dark"');
  }
  
  if (preferences.calendarView && !validViews.includes(preferences.calendarView)) {
    errors.push('Calendar view must be "month", "week", or "day"');
  }
  
  if (preferences.taskDisplay && !validDisplays.includes(preferences.taskDisplay)) {
    errors.push('Task display must be "dots" or "text"');
  }
  
  return errors;
};

/**
 * Sanitizes a task object by trimming whitespace and setting defaults
 * @param {Object} task - The task object to sanitize
 * @returns {Object} Sanitized task object
 */
export const sanitizeTask = (task) => {
  return {
    ...task,
    title: task.title ? task.title.trim() : '',
    dueDate: task.dueDate || null,
    completed: task.completed !== undefined ? Boolean(task.completed) : false
  };
};

/**
 * Sanitizes user preferences object by setting defaults
 * @param {Object} preferences - The preferences object to sanitize
 * @returns {Object} Sanitized preferences object
 */
export const sanitizePreferences = (preferences) => {
  return {
    theme: preferences.theme || 'light',
    layout: preferences.layout || 'sidebar',
    calendarView: preferences.calendarView || 'month',
    taskDisplay: preferences.taskDisplay || 'dots'
  };
};

/**
 * Validates and sanitizes a task object
 * @param {Object} task - The task object to validate and sanitize
 * @returns {Object} { isValid: boolean, errors: Array, sanitizedTask: Object }
 */
export const validateAndSanitizeTask = (task) => {
  const sanitizedTask = sanitizeTask(task);
  const errors = validateTask(sanitizedTask);
  
  return {
    isValid: errors.length === 0,
    errors,
    sanitizedTask
  };
};

/**
 * Validates and sanitizes user preferences object
 * @param {Object} preferences - The preferences object to validate and sanitize
 * @returns {Object} { isValid: boolean, errors: Array, sanitizedPreferences: Object }
 */
export const validateAndSanitizePreferences = (preferences) => {
  const sanitizedPreferences = sanitizePreferences(preferences);
  const errors = validatePreferences(sanitizedPreferences);
  
  return {
    isValid: errors.length === 0,
    errors,
    sanitizedPreferences
  };
};

/**
 * Checks if a date string is in valid YYYY-MM-DD format
 * @param {string} dateString - The date string to validate
 * @returns {boolean} True if valid, false otherwise
 */
export const isValidDateFormat = (dateString) => {
  if (!dateString) return true; // Allow null/undefined dates
  
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(dateString)) return false;
  
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date) && date.toISOString().slice(0, 10) === dateString;
};

/**
 * Checks if a task is overdue
 * @param {Object} task - The task object to check
 * @returns {boolean} True if task is overdue, false otherwise
 */
export const isTaskOverdue = (task) => {
  if (!task.dueDate || task.completed) return false;
  
  const today = new Date().toISOString().slice(0, 10);
  return task.dueDate < today;
};

/**
 * Checks if a task is due today
 * @param {Object} task - The task object to check
 * @returns {boolean} True if task is due today, false otherwise
 */
export const isTaskDueToday = (task) => {
  if (!task.dueDate) return false;
  
  const today = new Date().toISOString().slice(0, 10);
  return task.dueDate === today;
};

/**
 * Checks if a task is due soon (within next 3 days)
 * @param {Object} task - The task object to check
 * @returns {boolean} True if task is due soon, false otherwise
 */
export const isTaskDueSoon = (task) => {
  if (!task.dueDate || task.completed) return false;
  
  const today = new Date();
  const dueDate = new Date(task.dueDate);
  const diffTime = dueDate - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays >= 0 && diffDays <= 3;
};

/**
 * Gets the priority level of a task based on due date and completion status
 * @param {Object} task - The task object to evaluate
 * @returns {string} Priority level: 'overdue', 'due-today', 'due-soon', 'normal', 'completed'
 */
export const getTaskPriority = (task) => {
  if (task.completed) return 'completed';
  if (isTaskOverdue(task)) return 'overdue';
  if (isTaskDueToday(task)) return 'due-today';
  if (isTaskDueSoon(task)) return 'due-soon';
  return 'normal';
};

/**
 * Formats a date string for display
 * @param {string} dateString - The date string to format
 * @returns {string} Formatted date string
 */
export const formatDateForDisplay = (dateString) => {
  if (!dateString) return '';
  
  const date = new Date(dateString);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  if (date.toDateString() === today.toDateString()) {
    return 'Today';
  } else if (date.toDateString() === tomorrow.toDateString()) {
    return 'Tomorrow';
  } else {
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  }
};

export default {
  validateTask,
  validatePreferences,
  sanitizeTask,
  sanitizePreferences,
  validateAndSanitizeTask,
  validateAndSanitizePreferences,
  isValidDateFormat,
  isTaskOverdue,
  isTaskDueToday,
  isTaskDueSoon,
  getTaskPriority,
  formatDateForDisplay
}; 