import React, { useState } from 'react';
import { exportTaskListPDF, exportCalendarViewPDF } from '../../utils/pdfExport';
import './PDFExportModal.css';

const PDFExportModal = ({ isOpen, onClose, tasks, currentDate, currentView }) => {
  const [exportType, setExportType] = useState('task-list');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState('');

  // Set default date range to current month
  React.useEffect(() => {
    if (isOpen && !startDate && !endDate) {
      const now = new Date();
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      
      setStartDate(firstDay.toISOString().slice(0, 10));
      setEndDate(lastDay.toISOString().slice(0, 10));
    }
  }, [isOpen, startDate, endDate]);

  const handleExport = async () => {
    if (!startDate || !endDate) {
      setError('Please select both start and end dates');
      return;
    }

    if (startDate > endDate) {
      setError('Start date must be before end date');
      return;
    }

    setIsExporting(true);
    setError('');

    try {
      if (exportType === 'task-list') {
        await exportTaskListPDF(tasks, startDate, endDate, 'modernplanner-tasks');
      } else {
        await exportCalendarViewPDF(tasks, currentDate, currentView, 'modernplanner-calendar');
      }
      
      onClose();
    } catch (err) {
      setError('Failed to export PDF. Please try again.');
      console.error('PDF export error:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleClose = () => {
    if (!isExporting) {
      setError('');
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="pdf-export-modal-overlay" onClick={handleClose}>
      <div className="pdf-export-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="pdf-export-modal-header">
          <h2>📄 Export as PDF</h2>
          <button 
            className="pdf-export-modal-close" 
            onClick={handleClose}
            disabled={isExporting}
          >
            ×
          </button>
        </div>

        <div className="pdf-export-modal-body">
          <div className="export-type-section">
            <h3>Export Type</h3>
            <div className="export-type-options">
              <label className="export-type-option">
                <input
                  type="radio"
                  name="exportType"
                  value="task-list"
                  checked={exportType === 'task-list'}
                  onChange={(e) => setExportType(e.target.value)}
                  disabled={isExporting}
                />
                <div className="export-type-content">
                  <div className="export-type-icon">📋</div>
                  <div className="export-type-details">
                    <div className="export-type-title">Task List Export</div>
                    <div className="export-type-description">
                      Export tasks for a selected date range with detailed information
                    </div>
                  </div>
                </div>
              </label>

              <label className="export-type-option">
                <input
                  type="radio"
                  name="exportType"
                  value="calendar-view"
                  checked={exportType === 'calendar-view'}
                  onChange={(e) => setExportType(e.target.value)}
                  disabled={isExporting}
                />
                <div className="export-type-content">
                  <div className="export-type-icon">📅</div>
                  <div className="export-type-details">
                    <div className="export-type-title">Calendar View Export</div>
                    <div className="export-type-description">
                      Export current calendar view with tasks displayed
                    </div>
                  </div>
                </div>
              </label>
            </div>
          </div>

          {exportType === 'task-list' && (
            <div className="date-range-section">
              <h3>Date Range</h3>
              <div className="date-inputs">
                <div className="date-input-group">
                  <label htmlFor="startDate">Start Date</label>
                  <input
                    type="date"
                    id="startDate"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    disabled={isExporting}
                  />
                </div>
                <div className="date-input-group">
                  <label htmlFor="endDate">End Date</label>
                  <input
                    type="date"
                    id="endDate"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    disabled={isExporting}
                  />
                </div>
              </div>
              
              {startDate && endDate && (
                <div className="date-range-summary">
                  <div className="summary-item">
                    <span className="summary-label">Date Range:</span>
                    <span className="summary-value">
                      {new Date(startDate).toLocaleDateString()} - {new Date(endDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="summary-item">
                    <span className="summary-label">Tasks in Range:</span>
                    <span className="summary-value">
                      {tasks.filter(task => 
                        task.dueDate && task.dueDate >= startDate && task.dueDate <= endDate
                      ).length}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {exportType === 'calendar-view' && (
            <div className="calendar-info-section">
              <h3>Calendar Information</h3>
              <div className="calendar-info">
                <div className="info-item">
                  <span className="info-label">Current View:</span>
                  <span className="info-value">{currentView.charAt(0).toUpperCase() + currentView.slice(1)}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Current Date:</span>
                  <span className="info-value">
                    {currentDate.toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Total Tasks:</span>
                  <span className="info-value">{tasks.length}</span>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="export-error">
              <span className="error-icon">⚠️</span>
              <span className="error-message">{error}</span>
            </div>
          )}

          <div className="export-preview">
            <h3>What's Included</h3>
            <div className="preview-content">
              {exportType === 'task-list' ? (
                <ul>
                  <li>📊 Task summary with completion statistics</li>
                  <li>⏳ Pending tasks organized by priority</li>
                  <li>✅ Completed tasks with completion dates</li>
                  <li>📅 Due dates and creation dates</li>
                  <li>🎨 Professional formatting with color coding</li>
                </ul>
              ) : (
                <ul>
                  <li>📅 Full calendar view with current layout</li>
                  <li>🔴 Task indicators (dots) showing status</li>
                  <li>📊 Task counts and completion status</li>
                  <li>📱 Optimized for landscape orientation</li>
                  <li>🎨 Clean, professional design</li>
                </ul>
              )}
            </div>
          </div>
        </div>

        <div className="pdf-export-modal-actions">
          <button 
            className="btn btn-secondary" 
            onClick={handleClose}
            disabled={isExporting}
          >
            Cancel
          </button>
          <button 
            className="btn btn-primary export-btn" 
            onClick={handleExport}
            disabled={isExporting || (exportType === 'task-list' && (!startDate || !endDate))}
          >
            {isExporting ? (
              <>
                <span className="loading-spinner"></span>
                Exporting...
              </>
            ) : (
              <>
                📄 Export PDF
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PDFExportModal; 