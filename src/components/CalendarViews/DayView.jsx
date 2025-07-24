import { useState } from 'react';

function DayView({ tasks, onDateClick, onEditTask, onDeleteTask, onTaskCompletion }) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const getTasksForDate = (date) => {
    return tasks.filter(task => {
      const taskDate = new Date(task.dueDate);
      return taskDate.toDateString() === date.toDateString();
    });
  };

  const handleDateClick = (date) => {
    onDateClick(date);
  };

  const navigateDay = (direction) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setDate(newDate.getDate() + direction);
      return newDate;
    });
  };

  const isToday = (date) => {
    return date.toDateString() === new Date().toDateString();
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long',
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const dayTasks = getTasksForDate(currentDate);
  const isTodayDate = isToday(currentDate);

  return (
    <div className="calendar-view day-view">
      <div className="calendar-header">
        <button 
          className="nav-button"
          onClick={() => navigateDay(-1)}
        >
          ← Previous Day
        </button>
        <h2>{formatDate(currentDate)}</h2>
        <button 
          className="nav-button"
          onClick={() => navigateDay(1)}
        >
          Next Day →
        </button>
      </div>

      <div className="day-content">
        <div className="day-info">
          <div className={`day-badge ${isTodayDate ? 'today' : ''}`}>
            {isTodayDate ? 'Today' : 'Selected Day'}
          </div>
          <div className="task-count">
            {dayTasks.length} task{dayTasks.length !== 1 ? 's' : ''}
          </div>
        </div>

        <div className="day-tasks-list">
          {dayTasks.length === 0 ? (
            <div className="no-tasks-message">
              <div className="no-tasks-icon">📝</div>
              <h3>No tasks for this day</h3>
              <p>Click "Add Task" to create a new task for {formatDate(currentDate)}</p>
            </div>
          ) : (
                            dayTasks.map(task => (
                  <div 
                    key={task.id} 
                    className={`day-task-item ${task.completed ? 'completed' : ''}`}
                  >
                    <div className="task-checkbox">
                      <input 
                        type="checkbox" 
                        checked={task.completed}
                        onChange={(e) => onTaskCompletion(task.id, e.target.checked)}
                      />
                    </div>
                    <div className="task-details">
                      <div className="task-title">{task.title}</div>
                      <div className="task-meta">
                        <span className="task-time">All day</span>
                        <span className="task-status">
                          {task.completed ? 'Completed' : 'Pending'}
                        </span>
                      </div>
                    </div>
                    <div className="task-actions">
                      <button 
                        className="task-action-btn" 
                        onClick={() => onEditTask(task)}
                        title="Edit task"
                      >
                        ✏️
                      </button>
                      <button 
                        className="task-action-btn" 
                        onClick={() => onDeleteTask(task.id)}
                        title="Delete task"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))
          )}
        </div>

        <div className="day-actions">
          <button 
            className="btn btn-primary"
            onClick={() => onDateClick(currentDate)}
          >
            Add Task for This Day
          </button>
        </div>
      </div>
    </div>
  );
}

export default DayView; 