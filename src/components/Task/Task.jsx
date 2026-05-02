import React, { useState } from 'react';
import { priorityMeta, labelMeta, isOverdue, formatDate } from '../../utils/helpers';
import './Task.css';

/* ─── Task Card ───────────────────────────────────────────────────── */
export default function Task({ task, isDragging, onEdit, onDelete }) {
  const [showActions, setShowActions] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const priority = priorityMeta[task.priority] ?? priorityMeta.medium;
  const overdue   = isOverdue(task.dueDate);

  const handleDelete = (e) => {
    e.stopPropagation();
    if (confirmDelete) {
      onDelete();
      setConfirmDelete(false);
    } else {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
    }
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    onEdit();
  };

  return (
    <article
      className={`task-card ${isDragging ? 'task-card--dragging' : ''}`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => { setShowActions(false); setConfirmDelete(false); }}
      aria-label={`Task: ${task.title}`}
      role="article"
    >
      {/* Priority stripe */}
      <span
        className="task-priority-stripe"
        style={{ backgroundColor: priority.color }}
        aria-label={`Priority: ${priority.label}`}
      />

      {/* Header */}
      <div className="task-header">
        <span className="task-priority-badge" style={{ color: priority.color }}>
          {priority.icon} {priority.label}
        </span>

        {/* Action buttons */}
        <div className={`task-actions ${showActions ? 'task-actions--visible' : ''}`}>
          <button
            id={`edit-task-${task.id}`}
            className="task-action-btn task-action-btn--edit"
            onClick={handleEdit}
            aria-label="Edit task"
            title="Edit task"
          >
            <EditIcon />
          </button>
          <button
            id={`delete-task-${task.id}`}
            className={`task-action-btn task-action-btn--delete ${confirmDelete ? 'task-action-btn--confirm' : ''}`}
            onClick={handleDelete}
            aria-label={confirmDelete ? 'Confirm delete' : 'Delete task'}
            title={confirmDelete ? 'Click again to confirm' : 'Delete task'}
          >
            {confirmDelete ? <ConfirmIcon /> : <TrashIcon />}
          </button>
        </div>
      </div>

      {/* Title */}
      <h3 className="task-title">{task.title}</h3>

      {/* Description */}
      {task.description && (
        <p className="task-description">{task.description}</p>
      )}

      {/* Labels */}
      {task.labels?.length > 0 && (
        <div className="task-labels">
          {task.labels.map((lbl) => {
            const meta = labelMeta[lbl];
            if (!meta) return null;
            return (
              <span
                key={lbl}
                className="task-label"
                style={{ '--label-color': meta.color }}
              >
                {meta.label}
              </span>
            );
          })}
        </div>
      )}

      {/* Footer */}
      {task.dueDate && (
        <div className={`task-footer ${overdue ? 'task-footer--overdue' : ''}`}>
          <CalendarIcon />
          <span>{formatDate(task.dueDate)}</span>
          {overdue && <span className="overdue-badge">Overdue</span>}
        </div>
      )}
    </article>
  );
}

/* ─── Inline SVG Icons ────────────────────────────────────────────── */
const EditIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);

const TrashIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
    <path d="M10 11v6M14 11v6"/>
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
  </svg>
);

const ConfirmIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

const CalendarIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);
