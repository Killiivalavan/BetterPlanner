let Store;
let store;

try {
  Store = require('electron-store');
  store = new Store();
} catch (error) {
  console.error('Failed to initialize electron-store:', error);
  // Fallback to in-memory storage for development
  store = {
    get: (key, defaultValue = []) => {
      console.log(`Getting ${key}, returning default:`, defaultValue);
      return defaultValue;
    },
    set: (key, value) => {
      console.log(`Setting ${key} to:`, value);
    },
    clear: () => {
      console.log('Clearing all data');
    },
    store: {}
  };
}

// Simple validation functions (since we can't import ES modules in main process)
const validateTask = (task) => {
  const errors = [];
  
  if (!task.title || typeof task.title !== 'string') {
    errors.push('Title is required and must be a string');
  } else if (task.title.trim().length === 0) {
    errors.push('Title cannot be empty');
  } else if (task.title.length > 200) {
    errors.push('Title must be 200 characters or less');
  }
  
  if (task.dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(task.dueDate)) {
    errors.push('Due date must be in YYYY-MM-DD format');
  }
  
  if (task.completed !== undefined && typeof task.completed !== 'boolean') {
    errors.push('Completed must be a boolean value');
  }
  
  return errors;
};

const validatePreferences = (preferences) => {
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

// Task storage methods
const getTasks = () => {
  try {
    return store.get('tasks', []);
  } catch (error) {
    console.error('Error getting tasks:', error);
    return [];
  }
};

const addTask = (task) => {
  try {
    // Validate task data
    const errors = validateTask(task);
    if (errors.length > 0) {
      throw new Error(`Task validation failed: ${errors.join(', ')}`);
    }
    
    // Sanitize task data
    const sanitizedTask = {
      ...task,
      title: task.title ? task.title.trim() : '',
      dueDate: task.dueDate || null,
      completed: task.completed !== undefined ? Boolean(task.completed) : false
    };
    
    const tasks = store.get('tasks', []);
    const newTask = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      ...sanitizedTask,
      createdAt: new Date().toISOString()
    };
    tasks.push(newTask);
    store.set('tasks', tasks);
    return newTask;
  } catch (error) {
    console.error('Error adding task:', error);
    throw new Error('Failed to add task');
  }
};

const updateTask = (task) => {
  try {
    // Validate task data
    const errors = validateTask(task);
    if (errors.length > 0) {
      throw new Error(`Task validation failed: ${errors.join(', ')}`);
    }
    
    // Sanitize task data
    const sanitizedTask = {
      ...task,
      title: task.title ? task.title.trim() : task.title,
      dueDate: task.dueDate || null,
      completed: task.completed !== undefined ? Boolean(task.completed) : task.completed
    };
    
    const tasks = store.get('tasks', []);
    const index = tasks.findIndex(t => t.id === task.id);
    if (index !== -1) {
      tasks[index] = { 
        ...tasks[index], 
        ...sanitizedTask, 
        updatedAt: new Date().toISOString() 
      };
      store.set('tasks', tasks);
      return tasks[index];
    }
    throw new Error('Task not found');
  } catch (error) {
    console.error('Error updating task:', error);
    throw new Error('Failed to update task');
  }
};

const deleteTask = (taskId) => {
  try {
    const tasks = store.get('tasks', []);
    const filteredTasks = tasks.filter(t => t.id !== taskId);
    store.set('tasks', filteredTasks);
    return { success: true };
  } catch (error) {
    console.error('Error deleting task:', error);
    throw new Error('Failed to delete task');
  }
};

// User preferences methods
const getUserPreferences = () => {
  try {
    return store.get('userPreferences', {
      theme: 'light',
      layout: 'sidebar',
      calendarView: 'month',
      taskDisplay: 'dots'
    });
  } catch (error) {
    console.error('Error getting user preferences:', error);
    return {
      theme: 'light',
      layout: 'sidebar',
      calendarView: 'month',
      taskDisplay: 'dots'
    };
  }
};

const saveUserPreferences = (preferences) => {
  try {
    // Validate preferences data
    const errors = validatePreferences(preferences);
    if (errors.length > 0) {
      throw new Error(`Preferences validation failed: ${errors.join(', ')}`);
    }
    
    // Sanitize preferences data
    const sanitizedPreferences = {
      theme: preferences.theme || 'light',
      layout: preferences.layout || 'sidebar',
      calendarView: preferences.calendarView || 'month',
      taskDisplay: preferences.taskDisplay || 'dots'
    };
    
    store.set('userPreferences', sanitizedPreferences);
    return sanitizedPreferences;
  } catch (error) {
    console.error('Error saving user preferences:', error);
    throw new Error('Failed to save user preferences');
  }
};

// Utility methods
const clearAllData = () => {
  try {
    store.clear();
    return { success: true };
  } catch (error) {
    console.error('Error clearing data:', error);
    throw new Error('Failed to clear data');
  }
};

const getStorageStats = () => {
  try {
    const tasks = store.get('tasks', []);
    const preferences = store.get('userPreferences', {});
    
    return {
      totalTasks: tasks.length,
      completedTasks: tasks.filter(t => t.completed).length,
      pendingTasks: tasks.filter(t => !t.completed).length,
      preferencesCount: Object.keys(preferences).length,
      storageSize: JSON.stringify(store.store).length
    };
  } catch (error) {
    console.error('Error getting storage stats:', error);
    return null;
  }
};

// Export all methods
module.exports = {
  // Task methods
  getTasks,
  addTask,
  updateTask,
  deleteTask,
  
  // User preferences methods
  getUserPreferences,
  saveUserPreferences,
  
  // Utility methods
  clearAllData,
  getStorageStats
}; 