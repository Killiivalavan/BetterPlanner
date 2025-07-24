import { useState } from 'react';
import CalendarWrapper from '../Calendar/CalendarWrapper';

function WeekView({ tasks, onDateClick }) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  // Get current week's data
  const getWeekData = () => {
    const startOfWeek = new Date(currentDate);
    const day = startOfWeek.getDay();
    startOfWeek.setDate(startOfWeek.getDate() - day);
    
    const weekDays = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(date.getDate() + i);
      weekDays.push(date);
    }
    
    return weekDays;
  };

  const weekData = getWeekData();

  const getTasksForDate = (date) => {
    return tasks.filter(task => {
      const taskDate = new Date(task.dueDate);
      return taskDate.toDateString() === date.toDateString();
    });
  };

  const handleDateClick = (date) => {
    onDateClick(date);
  };

  const navigateWeek = (direction) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setDate(newDate.getDate() + (direction * 7));
      return newDate;
    });
  };

  const isToday = (date) => {
    return date.toDateString() === new Date().toDateString();
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  return (
    <div className="calendar-view week-view">
      <div className="calendar-header">
        <button 
          className="nav-button"
          onClick={() => navigateWeek(-1)}
        >
          ← Previous Week
        </button>
        <h2>Week of {formatDate(weekData[0])} - {formatDate(weekData[6])}</h2>
        <button 
          className="nav-button"
          onClick={() => navigateWeek(1)}
        >
          Next Week →
        </button>
      </div>

      <div className="week-grid">
        {weekData.map((date, index) => {
          const dayTasks = getTasksForDate(date);
          const isTodayDate = isToday(date);
          
          return (
            <div
              key={index}
              className={`week-day ${isTodayDate ? 'today' : ''}`}
              onClick={() => handleDateClick(date)}
            >
              <div className="day-header">
                <div className="day-name">{dayNames[index]}</div>
                <div className="day-date">{date.getDate()}</div>
              </div>
              
              <div className="day-content">
                {dayTasks.length === 0 ? (
                  <div className="no-tasks">No tasks</div>
                ) : (
                  dayTasks.map(task => (
                    <div 
                      key={task.id} 
                      className={`week-task ${task.completed ? 'completed' : ''}`}
                    >
                      <div className="task-title">{task.title}</div>
                      <div className="task-time">All day</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default WeekView; 