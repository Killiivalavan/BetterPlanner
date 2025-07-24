const { ipcMain } = require('electron');
const storage = require('./storage');

// Task storage handlers
ipcMain.handle('get-tasks', async () => {
  return storage.getTasks();
});

ipcMain.handle('add-task', async (event, task) => {
  return storage.addTask(task);
});

ipcMain.handle('update-task', async (event, task) => {
  return storage.updateTask(task);
});

ipcMain.handle('delete-task', async (event, taskId) => {
  return storage.deleteTask(taskId);
});

// User preferences handlers
ipcMain.handle('get-user-preferences', async () => {
  return storage.getUserPreferences();
});

ipcMain.handle('save-user-preferences', async (event, preferences) => {
  return storage.saveUserPreferences(preferences);
});

// App info handlers
ipcMain.handle('get-app-version', async () => {
  return require('electron').app.getVersion();
});

// Utility handlers
ipcMain.handle('clear-all-data', async () => {
  return storage.clearAllData();
});

ipcMain.handle('get-storage-stats', async () => {
  return storage.getStorageStats();
}); 