import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import MonthView from './components/CalendarViews/MonthView';
import WeekView from './components/CalendarViews/WeekView';
import DayView from './components/CalendarViews/DayView';
import TaskModal from './components/TaskModal/TaskModal';
import PDFExportModal from './components/PDFExportModal/PDFExportModal';
import './App.css';

function App() {
  const [tasks, setTasks] = useState([]);
  const [preferences, setPreferences] = useState({
    theme: 'light',
    layout: 'sidebar',
    calendarView: 'month',
    taskDisplay: 'dots'
  });
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [modalMode, setModalMode] = useState('create');
  const [isPDFExportModalOpen, setIsPDFExportModalOpen] = useState(false);

  useEffect(() => {
    // Load tasks and preferences when component mounts
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Check if we're in Electron environment
      if (window.electronAPI) {
        const [loadedTasks, loadedPreferences] = await Promise.all([
          window.electronAPI.getTasks(),
          window.electronAPI.getUserPreferences()
        ]);
        setTasks(loadedTasks);
        setPreferences(loadedPreferences);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleThemeToggle = async () => {
    const newTheme = preferences.theme === 'light' ? 'dark' : 'light';
    const newPreferences = { ...preferences, theme: newTheme };
    setPreferences(newPreferences);
    
    try {
      if (window.electronAPI) {
        await window.electronAPI.saveUserPreferences(newPreferences);
      }
    } catch (error) {
      console.error('Error saving theme preference:', error);
    }
  };

  const handleDateClick = (date) => {
    setSelectedDate(date);
    setModalMode('create');
    setEditingTask(null);
    setIsTaskModalOpen(true);
  };

  const handleAddTask = () => {
    setModalMode('create');
    setEditingTask(null);
    setIsTaskModalOpen(true);
  };

  const handleEditTask = (task) => {
    setModalMode('edit');
    setEditingTask(task);
    setIsTaskModalOpen(true);
  };

  const handleSaveTask = async (taskData) => {
    try {
      if (window.electronAPI) {
        if (modalMode === 'edit' && editingTask) {
          // Update existing task
          const updatedTask = await window.electronAPI.updateTask({
            ...editingTask,
            ...taskData
          });
          setTasks(prev => prev.map(task => 
            task.id === editingTask.id ? updatedTask : task
          ));
        } else {
          // Create new task
          const newTask = await window.electronAPI.addTask(taskData);
          setTasks(prev => [...prev, newTask]);
        }
      }
    } catch (error) {
      console.error('Error saving task:', error);
      alert('Failed to save task. Please try again.');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        if (window.electronAPI) {
          await window.electronAPI.deleteTask(taskId);
          setTasks(prev => prev.filter(task => task.id !== taskId));
        }
      } catch (error) {
        console.error('Error deleting task:', error);
        alert('Failed to delete task. Please try again.');
      }
    }
  };

  const handleTaskCompletion = async (taskId, completed) => {
    try {
      if (window.electronAPI) {
        const task = tasks.find(t => t.id === taskId);
        if (task) {
          const updatedTask = await window.electronAPI.updateTask({
            ...task,
            completed
          });
          setTasks(prev => prev.map(t => 
            t.id === taskId ? updatedTask : t
          ));
        }
      }
    } catch (error) {
      console.error('Error updating task completion:', error);
    }
  };

  const handleExportPDF = () => {
    setIsPDFExportModalOpen(true);
  };

  return (
    <Router>
      <div className={`app ${preferences.theme}`}>
        <div className="app-container">
          {/* Sidebar */}
          <Sidebar 
            preferences={preferences} 
            onThemeToggle={handleThemeToggle}
          />

          {/* Main Content */}
          <main className="main-content">
            <header className="main-header">
              <h2>Calendar View</h2>
              <div className="header-actions">
                <button className="btn btn-primary" onClick={handleAddTask}>
                  Add Task
                </button>
                <button className="btn btn-secondary" onClick={handleExportPDF}>
                  Export PDF
                </button>
              </div>
            </header>
            
            <div className="calendar-container">
              <Routes>
                <Route path="/" element={<Navigate to="/month" replace />} />
                <Route 
                  path="/month" 
                  element={
                    <MonthView 
                      tasks={tasks} 
                      onDateClick={handleDateClick}
                    />
                  } 
                />
                <Route 
                  path="/week" 
                  element={
                    <WeekView 
                      tasks={tasks} 
                      onDateClick={handleDateClick}
                    />
                  } 
                />
                <Route 
                  path="/day" 
                  element={
                    <DayView 
                      tasks={tasks} 
                      onDateClick={handleDateClick}
                      onEditTask={handleEditTask}
                      onDeleteTask={handleDeleteTask}
                      onTaskCompletion={handleTaskCompletion}
                    />
                  } 
                />
              </Routes>
            </div>

            <div className="tasks-container">
              <h3>All Tasks</h3>
              <div className="tasks-list">
                {tasks.length === 0 ? (
                  <p className="no-tasks">No tasks yet. Click "Add Task" to get started!</p>
                ) : (
                                  tasks.map(task => (
                  <div key={task.id} className="task-item">
                    <input 
                      type="checkbox" 
                      checked={task.completed}
                      onChange={(e) => handleTaskCompletion(task.id, e.target.checked)}
                    />
                    <span className={task.completed ? 'completed' : ''}>
                      {task.title}
                    </span>
                    <span className="task-date">{task.dueDate}</span>
                    <div className="task-actions">
                      <button 
                        className="task-action-btn" 
                        onClick={() => handleEditTask(task)}
                        title="Edit task"
                      >
                        ✏️
                      </button>
                      <button 
                        className="task-action-btn" 
                        onClick={() => handleDeleteTask(task.id)}
                        title="Delete task"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))
                )}
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* Task Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSave={handleSaveTask}
        selectedDate={selectedDate}
        task={editingTask}
        mode={modalMode}
      />

      {/* PDF Export Modal */}
      <PDFExportModal
        isOpen={isPDFExportModalOpen}
        onClose={() => setIsPDFExportModalOpen(false)}
        tasks={tasks}
        currentDate={selectedDate}
        currentView={preferences.calendarView}
      />
    </Router>
  );
}

export default App; 