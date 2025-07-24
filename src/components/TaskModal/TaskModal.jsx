import { useState, useEffect } from 'react';
import './TaskModal.css';

function TaskModal({ 
  isOpen, 
  onClose, 
  onSave, 
  selectedDate, 
  task = null, 
  mode = 'create' 
}) {
  const [formData, setFormData] = useState({
    title: '',
    dueDate: '',
    completed: false
  });

  useEffect(() => {
    if (isOpen) {
      if (task && mode === 'edit') {
        setFormData({
          title: task.title,
          dueDate: task.dueDate,
          completed: task.completed
        });
      } else {
        // Set default date to selected date or today
        const defaultDate = selectedDate || new Date();
        setFormData({
          title: '',
          dueDate: defaultDate.toISOString().split('T')[0],
          completed: false
        });
      }
    }
  }, [isOpen, task, mode, selectedDate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      alert('Please enter a task title');
      return;
    }

    const taskData = {
      ...formData,
      title: formData.title.trim()
    };

    onSave(taskData);
    onClose();
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{mode === 'edit' ? 'Edit Task' : 'Create New Task'}</h2>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="task-form">
          <div className="form-group">
            <label htmlFor="title">Task Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="Enter task title..."
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="dueDate">Due Date</label>
            <input
              type="date"
              id="dueDate"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleInputChange}
            />
          </div>

          {mode === 'edit' && (
            <div className="form-group checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="completed"
                  checked={formData.completed}
                  onChange={handleInputChange}
                />
                <span className="checkmark"></span>
                Mark as completed
              </label>
            </div>
          )}

          <div className="modal-actions">
            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={onClose}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
            >
              {mode === 'edit' ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TaskModal; 