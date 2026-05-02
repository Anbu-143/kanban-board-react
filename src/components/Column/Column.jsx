import React, { useState } from 'react';
import {
  useDroppable,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useTasks } from '../../hooks/useTasks';
import Task from '../Task/Task';
import TaskModal from '../Task/TaskModal';
import './Column.css';

/* ─── Sortable Task Wrapper ───────────────────────────────────────── */
function SortableTask({ task, columnId, onEdit, onDelete }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, data: { columnId } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <Task
        task={task}
        isDragging={isDragging}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    </div>
  );
}

/* ─── Column ──────────────────────────────────────────────────────── */
export default function Column({ columnId }) {
  const { column, filteredTaskIds, tasks, deleteTask, updateTask, addTask, deleteColumn, updateColumn } = useTasks(columnId);
  const [showAddModal, setShowAddModal]   = useState(false);
  const [editingTask,  setEditingTask]    = useState(null);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput,   setTitleInput]     = useState('');

  const { setNodeRef, isOver } = useDroppable({ id: columnId, data: { columnId } });

  if (!column) return null;

  const taskCount = column.taskIds.length;

  /* ── Title editing ── */
  const startEditTitle = () => {
    setTitleInput(column.title);
    setIsEditingTitle(true);
  };

  const commitTitle = () => {
    const t = titleInput.trim();
    if (t && t !== column.title) updateColumn(columnId, { title: t });
    setIsEditingTitle(false);
  };

  /* ── Handlers ── */
  const handleAddTask = (taskData) => addTask(taskData);

  const handleEditTask = (taskData) => {
    updateTask(editingTask.id, taskData);
    setEditingTask(null);
  };

  const handleDeleteTask = (taskId) => deleteTask(taskId);

  const handleDeleteColumn = () => {
    if (window.confirm(`Delete column "${column.title}" and all its tasks?`)) {
      deleteColumn(columnId);
    }
  };

  return (
    <section
      className={`column ${isOver ? 'column--drag-over' : ''}`}
      aria-label={`Column: ${column.title}`}
    >
      {/* ── Column header ── */}
      <div className="column-header" style={{ '--col-color': column.color }}>
        <div className="column-header-left">
          <span className="column-dot" style={{ background: column.color }} />

          {isEditingTitle ? (
            <input
              className="column-title-input"
              value={titleInput}
              onChange={e => setTitleInput(e.target.value)}
              onBlur={commitTitle}
              onKeyDown={e => { if (e.key === 'Enter') commitTitle(); if (e.key === 'Escape') setIsEditingTitle(false); }}
              autoFocus
              maxLength={40}
            />
          ) : (
            <h2 className="column-title" onDoubleClick={startEditTitle} title="Double-click to rename">
              {column.title}
            </h2>
          )}

          <span className="column-count">{taskCount}</span>
        </div>

        <div className="column-header-actions">
          <button
            id={`add-task-${columnId}`}
            className="col-icon-btn col-icon-btn--add"
            onClick={() => setShowAddModal(true)}
            title="Add task"
            aria-label="Add task"
          >
            <PlusIcon />
          </button>
          <button
            id={`delete-col-${columnId}`}
            className="col-icon-btn col-icon-btn--delete"
            onClick={handleDeleteColumn}
            title="Delete column"
            aria-label="Delete column"
          >
            <TrashIcon />
          </button>
        </div>
      </div>

      {/* ── Task list ── */}
      <div
        ref={setNodeRef}
        className={`column-body ${filteredTaskIds.length === 0 ? 'column-body--empty' : ''}`}
      >
        <SortableContext items={filteredTaskIds} strategy={verticalListSortingStrategy}>
          {filteredTaskIds.length > 0 ? (
            filteredTaskIds.map((taskId) => {
              const task = tasks[taskId];
              if (!task) return null;
              return (
                <SortableTask
                  key={task.id}
                  task={task}
                  columnId={columnId}
                  onEdit={() => setEditingTask(task)}
                  onDelete={() => handleDeleteTask(task.id)}
                />
              );
            })
          ) : (
            <div className="column-empty-state">
              <span className="column-empty-icon">📋</span>
              <p>Drop tasks here or add a new one</p>
            </div>
          )}
        </SortableContext>
      </div>

      {/* ── Add task quick button ── */}
      <button
        id={`quick-add-${columnId}`}
        className="column-add-btn"
        onClick={() => setShowAddModal(true)}
      >
        <PlusIcon /> Add Task
      </button>

      {/* ── Modals ── */}
      {showAddModal && (
        <TaskModal
          mode="add"
          columnTitle={column.title}
          onSave={handleAddTask}
          onClose={() => setShowAddModal(false)}
        />
      )}
      {editingTask && (
        <TaskModal
          mode="edit"
          initialData={editingTask}
          columnTitle={column.title}
          onSave={handleEditTask}
          onClose={() => setEditingTask(null)}
        />
      )}
    </section>
  );
}

/* ─── Icons ───────────────────────────────────────────────────────── */
const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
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
