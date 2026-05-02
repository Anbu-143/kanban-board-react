import React, { useState } from 'react';
import { PRIORITIES, LABELS, priorityMeta, labelMeta } from '../../utils/helpers';
import './TaskModal.css';

/* ─── Task Modal (Add / Edit) ─────────────────────────────────────── */
export default function TaskModal({ mode = 'add', initialData = {}, columnTitle = '', onSave, onClose }) {
  const [form, setForm] = useState({
    title:       initialData.title       ?? '',
    description: initialData.description ?? '',
    priority:    initialData.priority    ?? 'medium',
    labels:      initialData.labels      ?? [],
    dueDate:     initialData.dueDate
      ? new Date(initialData.dueDate).toISOString().split('T')[0]
      : '',
  });

  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    onSave({
      title:       form.title.trim(),
      description: form.description.trim(),
      priority:    form.priority,
      labels:      form.labels,
      dueDate:     form.dueDate ? new Date(form.dueDate).toISOString() : null,
    });
    onClose();
  };

  const toggleLabel = (lbl) => {
    setForm(prev => ({
      ...prev,
      labels: prev.labels.includes(lbl)
        ? prev.labels.filter(l => l !== lbl)
        : [...prev.labels, lbl],
    }));
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label={mode === 'add' ? 'Add task' : 'Edit task'}>
      <div className="modal" onClick={e => e.stopPropagation()}>

        {/* Modal header */}
        <div className="modal-header">
          <div>
            <h2 className="modal-title">{mode === 'add' ? 'New Task' : 'Edit Task'}</h2>
            {columnTitle && <p className="modal-subtitle">in <strong>{columnTitle}</strong></p>}
          </div>
          <button id="modal-close-btn" className="modal-close-btn" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form" noValidate>

          {/* Title */}
          <div className={`form-field ${errors.title ? 'form-field--error' : ''}`}>
            <label htmlFor="task-title" className="form-label">Title <span className="required">*</span></label>
            <input
              id="task-title"
              type="text"
              className="form-input"
              placeholder="What needs to be done?"
              value={form.title}
              onChange={e => { setForm(p => ({ ...p, title: e.target.value })); setErrors(p => ({ ...p, title: '' })); }}
              autoFocus
              maxLength={120}
            />
            {errors.title && <span className="form-error">{errors.title}</span>}
          </div>

          {/* Description */}
          <div className="form-field">
            <label htmlFor="task-desc" className="form-label">Description</label>
            <textarea
              id="task-desc"
              className="form-textarea"
              placeholder="Add more details..."
              value={form.description}
              onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
              rows={3}
              maxLength={500}
            />
          </div>

          {/* Priority + Due date row */}
          <div className="form-row">
            <div className="form-field">
              <label htmlFor="task-priority" className="form-label">Priority</label>
              <select
                id="task-priority"
                className="form-select"
                value={form.priority}
                onChange={e => setForm(p => ({ ...p, priority: e.target.value }))}
              >
                {PRIORITIES.map(p => (
                  <option key={p} value={p}>{priorityMeta[p].icon} {priorityMeta[p].label}</option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="task-due" className="form-label">Due Date</label>
              <input
                id="task-due"
                type="date"
                className="form-input"
                value={form.dueDate}
                onChange={e => setForm(p => ({ ...p, dueDate: e.target.value }))}
              />
            </div>
          </div>

          {/* Labels */}
          <div className="form-field">
            <label className="form-label">Labels</label>
            <div className="label-picker">
              {LABELS.map(lbl => {
                const meta = labelMeta[lbl];
                const active = form.labels.includes(lbl);
                return (
                  <button
                    key={lbl}
                    type="button"
                    id={`label-btn-${lbl}`}
                    className={`label-chip ${active ? 'label-chip--active' : ''}`}
                    style={{ '--lc': meta.color }}
                    onClick={() => toggleLabel(lbl)}
                    aria-pressed={active}
                  >
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer */}
          <div className="modal-footer">
            <button type="button" id="modal-cancel-btn" className="btn btn--ghost" onClick={onClose}>Cancel</button>
            <button type="submit" id="modal-save-btn" className="btn btn--primary">
              {mode === 'add' ? 'Add Task' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);
