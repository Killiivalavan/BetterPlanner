/**
 * PDF Export utilities for ModernPlanner
 * Uses html2pdf.js to generate PDF exports of tasks and calendar views
 */

import html2pdf from 'html2pdf.js';

/**
 * Generates a PDF export of task list for a selected date range
 * @param {Array} tasks - Array of task objects
 * @param {string} startDate - Start date in YYYY-MM-DD format
 * @param {string} endDate - End date in YYYY-MM-DD format
 * @param {string} filename - Name for the PDF file
 */
export const exportTaskListPDF = async (tasks, startDate, endDate, filename = 'task-list') => {
  try {
    // Filter tasks for the selected date range
    const filteredTasks = tasks.filter(task => {
      if (!task.dueDate) return false;
      return task.dueDate >= startDate && task.dueDate <= endDate;
    });

    // Sort tasks by due date and completion status
    const sortedTasks = filteredTasks.sort((a, b) => {
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1; // Incomplete tasks first
      }
      return a.dueDate.localeCompare(b.dueDate);
    });

    // Create HTML content for the PDF
    const htmlContent = generateTaskListHTML(sortedTasks, startDate, endDate);
    
    // Configure PDF options
    const pdfOptions = {
      margin: [10, 10, 10, 10],
      filename: `${filename}-${startDate}-to-${endDate}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { 
        scale: 2,
        useCORS: true,
        letterRendering: true
      },
      jsPDF: { 
        unit: 'mm', 
        format: 'a4', 
        orientation: 'portrait' 
      }
    };

    // Generate and download PDF
    await html2pdf().from(htmlContent).set(pdfOptions).save();
    
    return { success: true, message: 'Task list exported successfully' };
  } catch (error) {
    console.error('Error exporting task list PDF:', error);
    throw new Error('Failed to export task list PDF');
  }
};

/**
 * Generates a PDF export of calendar view with tasks
 * @param {Array} tasks - Array of task objects
 * @param {Date} currentDate - Current date for calendar view
 * @param {string} viewType - Calendar view type ('month', 'week', 'day')
 * @param {string} filename - Name for the PDF file
 */
export const exportCalendarViewPDF = async (tasks, currentDate, viewType = 'month', filename = 'calendar-view') => {
  try {
    // Create HTML content for the calendar view
    const htmlContent = generateCalendarViewHTML(tasks, currentDate, viewType);
    
    // Configure PDF options
    const pdfOptions = {
      margin: [10, 10, 10, 10],
      filename: `${filename}-${viewType}-${currentDate.toISOString().slice(0, 10)}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { 
        scale: 2,
        useCORS: true,
        letterRendering: true
      },
      jsPDF: { 
        unit: 'mm', 
        format: 'a4', 
        orientation: 'landscape' // Better for calendar views
      }
    };

    // Generate and download PDF
    await html2pdf().from(htmlContent).set(pdfOptions).save();
    
    return { success: true, message: 'Calendar view exported successfully' };
  } catch (error) {
    console.error('Error exporting calendar view PDF:', error);
    throw new Error('Failed to export calendar view PDF');
  }
};

/**
 * Generates HTML content for task list PDF
 * @param {Array} tasks - Array of task objects
 * @param {string} startDate - Start date
 * @param {string} endDate - End date
 * @returns {string} HTML content
 */
const generateTaskListHTML = (tasks, startDate, endDate) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const getPriorityClass = (task) => {
    if (task.completed) return 'completed';
    if (!task.dueDate) return 'no-date';
    
    const today = new Date().toISOString().slice(0, 10);
    if (task.dueDate < today) return 'overdue';
    if (task.dueDate === today) return 'due-today';
    
    const dueDate = new Date(task.dueDate);
    const diffTime = dueDate - new Date();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays <= 3) return 'due-soon';
    
    return 'normal';
  };

  const completedTasks = tasks.filter(task => task.completed);
  const pendingTasks = tasks.filter(task => !task.completed);
  const overdueTasks = pendingTasks.filter(task => {
    if (!task.dueDate) return false;
    return task.dueDate < new Date().toISOString().slice(0, 10);
  });

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Task List Export</title>
      <style>
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          margin: 0;
          padding: 20px;
          background: white;
          color: #333;
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
          border-bottom: 2px solid #007acc;
          padding-bottom: 20px;
        }
        .header h1 {
          color: #007acc;
          margin: 0;
          font-size: 28px;
        }
        .header p {
          color: #666;
          margin: 10px 0 0 0;
          font-size: 16px;
        }
        .summary {
          background: #f8f9fa;
          padding: 15px;
          border-radius: 8px;
          margin-bottom: 30px;
          border-left: 4px solid #007acc;
        }
        .summary h3 {
          margin: 0 0 10px 0;
          color: #007acc;
        }
        .summary-stats {
          display: flex;
          gap: 20px;
          flex-wrap: wrap;
        }
        .stat {
          background: white;
          padding: 10px 15px;
          border-radius: 6px;
          border: 1px solid #dee2e6;
        }
        .stat-number {
          font-size: 24px;
          font-weight: bold;
          color: #007acc;
        }
        .stat-label {
          font-size: 12px;
          color: #666;
          text-transform: uppercase;
        }
        .section {
          margin-bottom: 30px;
        }
        .section h2 {
          color: #007acc;
          border-bottom: 1px solid #dee2e6;
          padding-bottom: 10px;
          margin-bottom: 20px;
        }
        .task-list {
          list-style: none;
          padding: 0;
        }
        .task-item {
          background: white;
          border: 1px solid #dee2e6;
          border-radius: 6px;
          padding: 15px;
          margin-bottom: 10px;
          display: flex;
          align-items: center;
          gap: 15px;
        }
        .task-checkbox {
          width: 20px;
          height: 20px;
          border: 2px solid #007acc;
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .task-checkbox.checked {
          background: #007acc;
          color: white;
        }
        .task-checkbox.checked::after {
          content: '✓';
          font-weight: bold;
        }
        .task-content {
          flex: 1;
        }
        .task-title {
          font-weight: 600;
          margin-bottom: 5px;
          font-size: 16px;
        }
        .task-meta {
          font-size: 14px;
          color: #666;
        }
        .task-date {
          font-weight: 500;
        }
        .priority-overdue { border-left: 4px solid #dc3545; }
        .priority-due-today { border-left: 4px solid #ffc107; }
        .priority-due-soon { border-left: 4px solid #fd7e14; }
        .priority-normal { border-left: 4px solid #28a745; }
        .priority-completed { 
          border-left: 4px solid #6c757d; 
          opacity: 0.6;
        }
        .priority-no-date { border-left: 4px solid #6c757d; }
        .no-tasks {
          text-align: center;
          color: #666;
          font-style: italic;
          padding: 40px;
        }
        .footer {
          margin-top: 40px;
          text-align: center;
          color: #666;
          font-size: 12px;
          border-top: 1px solid #dee2e6;
          padding-top: 20px;
        }
        @media print {
          body { margin: 0; }
          .task-item { break-inside: avoid; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>📋 Task List Report</h1>
        <p>Date Range: ${formatDate(startDate)} - ${formatDate(endDate)}</p>
        <p>Generated on: ${new Date().toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })}</p>
      </div>

      <div class="summary">
        <h3>📊 Summary</h3>
        <div class="summary-stats">
          <div class="stat">
            <div class="stat-number">${tasks.length}</div>
            <div class="stat-label">Total Tasks</div>
          </div>
          <div class="stat">
            <div class="stat-number">${completedTasks.length}</div>
            <div class="stat-label">Completed</div>
          </div>
          <div class="stat">
            <div class="stat-number">${pendingTasks.length}</div>
            <div class="stat-label">Pending</div>
          </div>
          <div class="stat">
            <div class="stat-number">${overdueTasks.length}</div>
            <div class="stat-label">Overdue</div>
          </div>
        </div>
      </div>

      ${pendingTasks.length > 0 ? `
        <div class="section">
          <h2>⏳ Pending Tasks</h2>
          <ul class="task-list">
            ${pendingTasks.map(task => `
              <li class="task-item priority-${getPriorityClass(task)}">
                <div class="task-checkbox"></div>
                <div class="task-content">
                  <div class="task-title">${task.title}</div>
                  <div class="task-meta">
                    ${task.dueDate ? `<span class="task-date">Due: ${formatDate(task.dueDate)}</span>` : '<span>No due date</span>'}
                    <span> • Created: ${formatDate(task.createdAt)}</span>
                  </div>
                </div>
              </li>
            `).join('')}
          </ul>
        </div>
      ` : ''}

      ${completedTasks.length > 0 ? `
        <div class="section">
          <h2>✅ Completed Tasks</h2>
          <ul class="task-list">
            ${completedTasks.map(task => `
              <li class="task-item priority-${getPriorityClass(task)}">
                <div class="task-checkbox checked"></div>
                <div class="task-content">
                  <div class="task-title">${task.title}</div>
                  <div class="task-meta">
                    ${task.dueDate ? `<span class="task-date">Due: ${formatDate(task.dueDate)}</span>` : '<span>No due date</span>'}
                    <span> • Completed: ${task.updatedAt ? formatDate(task.updatedAt) : 'Unknown'}</span>
                  </div>
                </div>
              </li>
            `).join('')}
          </ul>
        </div>
      ` : ''}

      ${tasks.length === 0 ? `
        <div class="no-tasks">
          <h3>No tasks found for the selected date range</h3>
          <p>Try selecting a different date range or add some tasks to your planner.</p>
        </div>
      ` : ''}

      <div class="footer">
        <p>Generated by ModernPlanner • ${new Date().toLocaleDateString()}</p>
      </div>
    </body>
    </html>
  `;
};

/**
 * Generates HTML content for calendar view PDF
 * @param {Array} tasks - Array of task objects
 * @param {Date} currentDate - Current date
 * @param {string} viewType - Calendar view type
 * @returns {string} HTML content
 */
const generateCalendarViewHTML = (tasks, currentDate, viewType) => {
  const getTasksForDate = (date) => {
    const dateString = date.toISOString().slice(0, 10);
    return tasks.filter(task => task.dueDate === dateString);
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const getMonthData = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days = [];
    const current = new Date(startDate);
    
    while (current <= lastDay || current.getDay() !== 0) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    
    return days;
  };

  const getWeekData = () => {
    const days = [];
    const current = new Date(currentDate);
    current.setDate(current.getDate() - current.getDay());
    
    for (let i = 0; i < 7; i++) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    
    return days;
  };

  const getDayData = () => {
    return [new Date(currentDate)];
  };

  const getDaysData = () => {
    switch (viewType) {
      case 'month': return getMonthData();
      case 'week': return getWeekData();
      case 'day': return getDayData();
      default: return getMonthData();
    }
  };

  const days = getDaysData();
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                     'July', 'August', 'September', 'October', 'November', 'December'];

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Calendar View Export</title>
      <style>
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          margin: 0;
          padding: 20px;
          background: white;
          color: #333;
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
          border-bottom: 2px solid #007acc;
          padding-bottom: 20px;
        }
        .header h1 {
          color: #007acc;
          margin: 0;
          font-size: 28px;
        }
        .header p {
          color: #666;
          margin: 10px 0 0 0;
          font-size: 16px;
        }
        .calendar {
          border: 1px solid #dee2e6;
          border-radius: 8px;
          overflow: hidden;
        }
        .calendar-header {
          background: #007acc;
          color: white;
          padding: 15px;
          text-align: center;
          font-size: 18px;
          font-weight: 600;
        }
        .calendar-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
        }
        .weekday-header {
          background: #f8f9fa;
          padding: 10px;
          text-align: center;
          font-weight: 600;
          border-bottom: 1px solid #dee2e6;
          border-right: 1px solid #dee2e6;
        }
        .weekday-header:last-child {
          border-right: none;
        }
        .calendar-day {
          min-height: 100px;
          border-right: 1px solid #dee2e6;
          border-bottom: 1px solid #dee2e6;
          padding: 8px;
          position: relative;
        }
        .calendar-day:last-child {
          border-right: none;
        }
        .day-number {
          font-weight: 600;
          margin-bottom: 5px;
          font-size: 14px;
        }
        .other-month {
          background: #f8f9fa;
          color: #999;
        }
        .today {
          background: #e3f2fd;
          border: 2px solid #007acc;
        }
        .day-tasks {
          font-size: 11px;
          line-height: 1.3;
        }
        .task-dot {
          display: inline-block;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          margin-right: 4px;
        }
        .task-dot.completed { background: #28a745; }
        .task-dot.pending { background: #007acc; }
        .task-dot.overdue { background: #dc3545; }
        .more-tasks {
          font-size: 10px;
          color: #666;
          font-style: italic;
        }
        .footer {
          margin-top: 30px;
          text-align: center;
          color: #666;
          font-size: 12px;
          border-top: 1px solid #dee2e6;
          padding-top: 20px;
        }
        @media print {
          body { margin: 0; }
          .calendar-day { break-inside: avoid; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>📅 Calendar View</h1>
        <p>${viewType.charAt(0).toUpperCase() + viewType.slice(1)} View - ${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}</p>
        <p>Generated on: ${new Date().toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })}</p>
      </div>

      <div class="calendar">
        <div class="calendar-header">
          ${viewType === 'month' ? `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}` : 
            viewType === 'week' ? `Week of ${formatDate(days[0])}` : 
            `Day View - ${formatDate(days[0])}`}
        </div>
        
        <div class="calendar-grid">
          ${viewType === 'month' ? `
            <div class="weekday-header">Sun</div>
            <div class="weekday-header">Mon</div>
            <div class="weekday-header">Tue</div>
            <div class="weekday-header">Wed</div>
            <div class="weekday-header">Thu</div>
            <div class="weekday-header">Fri</div>
            <div class="weekday-header">Sat</div>
          ` : ''}
          
          ${days.map(day => {
            const dayTasks = getTasksForDate(day);
            const isToday = day.toDateString() === new Date().toDateString();
            const isOtherMonth = day.getMonth() !== currentDate.getMonth();
            const isCurrentMonth = !isOtherMonth;
            
            return `
              <div class="calendar-day ${isOtherMonth ? 'other-month' : ''} ${isToday ? 'today' : ''}">
                <div class="day-number">${day.getDate()}</div>
                <div class="day-tasks">
                  ${dayTasks.slice(0, 3).map(task => {
                    const isOverdue = task.dueDate < new Date().toISOString().slice(0, 10);
                    const status = task.completed ? 'completed' : isOverdue ? 'overdue' : 'pending';
                    return `<div><span class="task-dot ${status}"></span>${task.title}</div>`;
                  }).join('')}
                  ${dayTasks.length > 3 ? `<div class="more-tasks">+${dayTasks.length - 3} more</div>` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="footer">
        <p>Generated by ModernPlanner • ${new Date().toLocaleDateString()}</p>
      </div>
    </body>
    </html>
  `;
};

export default {
  exportTaskListPDF,
  exportCalendarViewPDF
}; 