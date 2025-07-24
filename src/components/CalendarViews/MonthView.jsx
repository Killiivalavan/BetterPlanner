import { useState } from 'react';
import CalendarWrapper from '../Calendar/CalendarWrapper';

function MonthView({ tasks, onDateClick }) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handleDateClick = (date) => {
    onDateClick(date);
  };

  const navigateMonth = (direction) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() + direction);
      return newDate;
    });
  };

  return (
    <div className="calendar-view month-view">
      <div className="calendar-header">
        <button 
          className="nav-button"
          onClick={() => navigateMonth(-1)}
        >
          ←
        </button>
        <h2>{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</h2>
        <button 
          className="nav-button"
          onClick={() => navigateMonth(1)}
        >
          →
        </button>
      </div>

      <div className="calendar-container">
        <CalendarWrapper
          tasks={tasks}
          onDateClick={handleDateClick}
          viewMode="month"
          currentDate={currentDate}
          onDateChange={setCurrentDate}
        />
      </div>
    </div>
  );
}

export default MonthView; 