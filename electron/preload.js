const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Storage methods
  getTasks: () => ipcRenderer.invoke('get-tasks'),
  addTask: (task) => ipcRenderer.invoke('add-task', task),
  updateTask: (task) => ipcRenderer.invoke('update-task', task),
  deleteTask: (taskId) => ipcRenderer.invoke('delete-task', taskId),
  
  // User preferences
  getUserPreferences: () => ipcRenderer.invoke('get-user-preferences'),
  saveUserPreferences: (preferences) => ipcRenderer.invoke('save-user-preferences', preferences),
  
  // App info
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  
  // Platform info
  getPlatform: () => process.platform,
  
  // Utility methods
  clearAllData: () => ipcRenderer.invoke('clear-all-data'),
  getStorageStats: () => ipcRenderer.invoke('get-storage-stats')
}); 