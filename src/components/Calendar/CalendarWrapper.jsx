import { useState, useMemo } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import './CalendarWrapper.css';

function CalendarWrapper({ 
  tasks, 
  onDateClick, 
  viewMode = 'month',
  currentDate,
  onDateChange 
}) {
  const [selectedDate, setSelectedDate] = useState(currentDate || new Date());

  // Get tasks for a specific date
  const getTasksForDate = (date) => {
    return tasks.filter(task => {
      const taskDate = new Date(task.dueDate);
      return taskDate.toDateString() === date.toDateString();
    });
  };

  // Custom tile content for displaying tasks
  const tileContent = ({ date, view }) => {
    if (view === 'month') {
      const dayTasks = getTasksForDate(date);
      return (
        <div className="calendar-tile-content">
          <div className="day-number">{date.getDate()}</div>
          {dayTasks.length > 0 && (
            <div className="task-indicators">
              {dayTasks.slice(0, 3).map(task => (
                <div 
                  key={task.id} 
                  className={`task-indicator ${task.completed ? 'completed' : ''}`}
                  title={task.title}
                />
              ))}
              {dayTasks.length > 3 && (
                <div className="more-tasks-indicator">
                  +{dayTasks.length - 3}
                </div>
              )}
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  // Custom tile class names for styling
  const tileClassName = ({ date, view }) => {
    const classes = [];
    
    // Today styling
    if (date.toDateString() === new Date().toDateString()) {
      classes.push('today');
    }
    
    // Selected date styling
    if (date.toDateString() === selectedDate.toDateString()) {
      classes.push('selected');
    }
    
    // Has tasks styling
    const dayTasks = getTasksForDate(date);
    if (dayTasks.length > 0) {
      classes.push('has-tasks');
    }
    
    return classes.join(' ');
  };

  // Handle date click
  const handleDateClick = (value) => {
    setSelectedDate(value);
    if (onDateClick) {
      onDateClick(value);
    }
    if (onDateChange) {
      onDateChange(value);
    }
  };

  // Calendar props based on view mode
  const calendarProps = useMemo(() => {
    const baseProps = {
      value: selectedDate,
      onChange: handleDateClick,
      tileContent: tileContent,
      tileClassName: tileClassName,
      showNeighboringMonth: true,
      showNavigation: false, // We'll handle navigation ourselves
      className: `custom-calendar ${viewMode}-view`,
    };

    switch (viewMode) {
      case 'week':
        return {
          ...baseProps,
          view: 'month', // react-calendar doesn't have week view, we'll handle it differently
          maxDetail: 'month',
          minDetail: 'month',
        };
      case 'day':
        return {
          ...baseProps,
          view: 'month',
          maxDetail: 'month',
          minDetail: 'month',
        };
      default: // month
        return {
          ...baseProps,
          view: 'month',
          maxDetail: 'month',
          minDetail: 'month',
        };
    }
  }, [selectedDate, viewMode, tasks]);

  return (
    <div className="calendar-wrapper">
      <Calendar {...calendarProps} />
    </div>
  );
}

export default CalendarWrapper; 