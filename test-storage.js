// Test script for electron-store functionality
const storage = require('./electron/storage');

console.log('🧪 Testing electron-store functionality...\n');

// Test 1: Get initial tasks
console.log('1. Testing getTasks():');
const initialTasks = storage.getTasks();
console.log(`   Initial tasks count: ${initialTasks.length}`);
console.log(`   Tasks:`, initialTasks);

// Test 2: Add a task
console.log('\n2. Testing addTask():');
const newTask = {
  title: 'Test Task',
  dueDate: '2025-07-25',
  completed: false
};
const addedTask = storage.addTask(newTask);
console.log(`   Added task:`, addedTask);

// Test 3: Get tasks after adding
console.log('\n3. Testing getTasks() after adding:');
const tasksAfterAdd = storage.getTasks();
console.log(`   Tasks count: ${tasksAfterAdd.length}`);
console.log(`   Tasks:`, tasksAfterAdd);

// Test 4: Update a task
console.log('\n4. Testing updateTask():');
const updatedTask = storage.updateTask({
  ...addedTask,
  completed: true
});
console.log(`   Updated task:`, updatedTask);

// Test 5: Get user preferences
console.log('\n5. Testing getUserPreferences():');
const preferences = storage.getUserPreferences();
console.log(`   Preferences:`, preferences);

// Test 6: Save user preferences
console.log('\n6. Testing saveUserPreferences():');
const newPreferences = {
  ...preferences,
  theme: 'dark'
};
const savedPreferences = storage.saveUserPreferences(newPreferences);
console.log(`   Saved preferences:`, savedPreferences);

// Test 7: Get storage stats
console.log('\n7. Testing getStorageStats():');
const stats = storage.getStorageStats();
console.log(`   Storage stats:`, stats);

// Test 8: Delete a task
console.log('\n8. Testing deleteTask():');
const deleteResult = storage.deleteTask(addedTask.id);
console.log(`   Delete result:`, deleteResult);

// Test 9: Verify task was deleted
console.log('\n9. Verifying task deletion:');
const tasksAfterDelete = storage.getTasks();
console.log(`   Tasks count after deletion: ${tasksAfterDelete.length}`);
console.log(`   Tasks:`, tasksAfterDelete);

console.log('\n✅ All storage tests completed successfully!');
console.log('📁 Data is being stored in:', require('electron-store').prototype.path); 