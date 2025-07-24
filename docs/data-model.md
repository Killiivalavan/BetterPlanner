# Data Model Design - ModernPlanner

## Overview
This document defines the data model for the ModernPlanner application, including task structure, user preferences, and data validation rules.

## 1. Task Data Model

### Task Object Structure
```json
{
  "id": "unique-uuid-string",
  "title": "Task title (required)",
  "dueDate": "YYYY-MM-DD",
  "completed": false,
  "createdAt": "ISO-8601-timestamp",
  "updatedAt": "ISO-8601-timestamp"
}
```

### Task Properties

| Property | Type | Required | Default | Description |
|----------|------|----------|---------|-------------|
| `id` | String | Yes | Auto-generated | Unique identifier for the task |
| `title` | String | Yes | - | Human-readable task description |
| `dueDate` | String | No | null | Due date in YYYY-MM-DD format |
| `completed` | Boolean | No | false | Task completion status |
| `createdAt` | String | Yes | Auto-generated | ISO-8601 timestamp of creation |
| `updatedAt` | String | No | Auto-generated | ISO-8601 timestamp of last update |

### Task Validation Rules

1. **ID Generation**: Uses timestamp + random string for uniqueness
2. **Title Validation**: 
   - Must be non-empty string
   - Maximum length: 200 characters
   - Trimmed of leading/trailing whitespace
3. **Due Date Validation**:
   - Must be valid YYYY-MM-DD format
   - Can be null/undefined for no due date
4. **Completion Status**:
   - Boolean value (true/false)
   - Defaults to false for new tasks

## 2. User Preferences Data Model

### User Preferences Object Structure
```json
{
  "theme": "light",
  "layout": "sidebar",
  "calendarView": "month",
  "taskDisplay": "dots"
}
```

### User Preferences Properties

| Property | Type | Required | Default | Valid Values | Description |
|----------|------|----------|---------|--------------|-------------|
| `theme` | String | Yes | "light" | "light", "dark" | Application theme |
| `layout` | String | Yes | "sidebar" | "sidebar" | Layout type (future extensible) |
| `calendarView` | String | Yes | "month" | "month", "week", "day" | Default calendar view |
| `taskDisplay` | String | Yes | "dots" | "dots", "text" | How tasks appear on calendar |

### Preferences Validation Rules

1. **Theme**:
   - Must be "light" or "dark"
   - Affects color scheme and styling
2. **Layout**:
   - Currently only "sidebar" supported
   - Future: "fullscreen", "compact"
3. **Calendar View**:
   - Controls default calendar display mode
   - Affects initial view when app loads
4. **Task Display**:
   - "dots": Show task indicators as colored dots
   - "text": Show task titles directly on calendar

## 3. Storage Schema

### Complete Storage Structure
```json
{
  "tasks": [
    {
      "id": "1732456789123abc123def",
      "title": "Buy groceries",
      "dueDate": "2025-07-22",
      "completed": false,
      "createdAt": "2025-07-20T10:30:00.000Z",
      "updatedAt": "2025-07-20T10:30:00.000Z"
    },
    {
      "id": "1732456789123abc456ghi",
      "title": "Complete project report",
      "dueDate": "2025-07-25",
      "completed": true,
      "createdAt": "2025-07-19T14:15:00.000Z",
      "updatedAt": "2025-07-21T09:45:00.000Z"
    }
  ],
  "userPreferences": {
    "theme": "light",
    "layout": "sidebar",
    "calendarView": "month",
    "taskDisplay": "dots"
  }
}
```

## 4. Data Operations

### Task Operations

#### Create Task
```javascript
const newTask = {
  title: "New task title",
  dueDate: "2025-07-25",  // Optional
  completed: false        // Optional, defaults to false
};
const createdTask = storage.addTask(newTask);
```

#### Read Tasks
```javascript
const allTasks = storage.getTasks();
const tasksForDate = allTasks.filter(task => task.dueDate === "2025-07-25");
const completedTasks = allTasks.filter(task => task.completed);
```

#### Update Task
```javascript
const updatedTask = {
  id: "existing-task-id",
  title: "Updated title",
  completed: true
};
const result = storage.updateTask(updatedTask);
```

#### Delete Task
```javascript
const result = storage.deleteTask("task-id-to-delete");
```

### User Preferences Operations

#### Get Preferences
```javascript
const preferences = storage.getUserPreferences();
```

#### Save Preferences
```javascript
const newPreferences = {
  theme: "dark",
  calendarView: "week",
  taskDisplay: "text"
};
const result = storage.saveUserPreferences(newPreferences);
```

## 5. Data Validation Functions

### Task Validation
```javascript
const validateTask = (task) => {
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
```

### Preferences Validation
```javascript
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
```

## 6. Data Migration & Backward Compatibility

### Version Management
- Current version: 1.0.0
- Schema version tracking for future migrations
- Automatic data validation on app startup

### Migration Strategy
1. **Version Check**: Compare stored schema version with current
2. **Data Validation**: Validate existing data against current schema
3. **Automatic Migration**: Apply necessary transformations
4. **Fallback**: Provide default values for missing properties

## 7. Performance Considerations

### Data Access Patterns
- **Frequent Reads**: Task lists, preferences
- **Occasional Writes**: Task updates, preference changes
- **Batch Operations**: Bulk task operations (future)

### Optimization Strategies
- **Lazy Loading**: Load tasks only when needed
- **Caching**: Cache frequently accessed data
- **Indexing**: Index tasks by date for quick filtering
- **Pagination**: Support for large task lists (future)

## 8. Security & Privacy

### Data Storage
- **Local Storage**: All data stored locally on user's machine
- **No Cloud Sync**: No data transmitted to external servers
- **File Encryption**: Consider encryption for sensitive data (future)

### Data Integrity
- **Validation**: All data validated before storage
- **Backup**: Automatic backup of data file (future)
- **Recovery**: Data recovery mechanisms (future)

---

**Document Version**: 1.0.0  
**Last Updated**: 2025-07-25  
**Next Review**: Phase 4 completion 