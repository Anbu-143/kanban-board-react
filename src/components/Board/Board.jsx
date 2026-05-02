import React, { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core';
import {
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { useTasks } from '../../hooks/useTasks';
import Column from '../Column/Column';
import Task from '../Task/Task';
import './Board.css';

/* ─── Board ───────────────────────────────────────────────────────── */
export default function Board() {
  const { state, tasks, columnOrder, moveTask, addColumn } = useTasks();
  const [activeTaskId, setActiveTaskId] = useState(null);
  const [showAddColumn, setShowAddColumn] = useState(false);
  const [newColTitle, setNewColTitle] = useState('');
  const [newColColor, setNewColColor] = useState('#388bfd');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  /* ── Find which column contains a task ── */
  const findColumnForTask = (taskId) => {
    return Object.values(state.columns).find(col => col.taskIds.includes(taskId))?.id ?? null;
  };

  /* ── Drag handlers ── */
  const handleDragStart = ({ active }) => setActiveTaskId(active.id);

  const handleDragEnd = ({ active, over }) => {
    setActiveTaskId(null);
    if (!over) return;

    const taskId = active.id;
    const sourceColId = active.data.current?.columnId ?? findColumnForTask(taskId);
    const destColId = over.data.current?.columnId ?? over.id;
    let destIndex;

    // If dropped onto a column (not a task), append to end
    if (state.columns[over.id]) {
      destIndex = state.columns[destColId].taskIds.length;
    } else {
      // dropped onto another task - insert at that position
      const destTaskIds = state.columns[destColId]?.taskIds ?? [];
      destIndex = destTaskIds.indexOf(over.id);
      if (destIndex === -1) destIndex = destTaskIds.length;
    }

    if (!sourceColId || !destColId) return;
    moveTask(taskId, sourceColId, destColId, destIndex);
  };

  /* ── Add column ── */
  const handleAddColumn = (e) => {
    e.preventDefault();
    const title = newColTitle.trim();
    if (!title) return;
    addColumn(title, newColColor);
    setNewColTitle('');
    setNewColColor('#388bfd');
    setShowAddColumn(false);
  };

  const activeTask = activeTaskId ? tasks[activeTaskId] : null;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="board-scroll">
        <div className="board">
          {columnOrder.map((colId) => (
            <Column key={colId} columnId={colId} />
          ))}

          {/* ── Add column ── */}
          <div className="add-column-container">
            {showAddColumn ? (
              <form className="add-column-form" onSubmit={handleAddColumn}>
                <input
                  id="new-col-title"
                  className="add-column-input"
                  placeholder="Column name…"
                  value={newColTitle}
                  onChange={e => setNewColTitle(e.target.value)}
                  autoFocus
                  maxLength={40}
                />
                <div className="add-column-row">
                  <label className="color-picker-label" htmlFor="new-col-color">Color</label>
                  <input
                    id="new-col-color"
                    type="color"
                    className="color-picker"
                    value={newColColor}
                    onChange={e => setNewColColor(e.target.value)}
                  />
                  <div className="add-column-actions">
                    <button
                      type="button"
                      id="cancel-add-col"
                      className="col-form-btn col-form-btn--cancel"
                      onClick={() => { setShowAddColumn(false); setNewColTitle(''); }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      id="confirm-add-col"
                      className="col-form-btn col-form-btn--confirm"
                    >
                      Add Column
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <button
                id="add-column-btn"
                className="add-column-btn"
                onClick={() => setShowAddColumn(true)}
              >
                <PlusIcon /> Add Column
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Drag overlay (ghost) ── */}
      <DragOverlay dropAnimation={{ duration: 200, easing: 'ease' }}>
        {activeTask ? (
          <div style={{ transform: 'rotate(3deg)', width: 'var(--column-width)' }}>
            <Task task={activeTask} isDragging />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

const PlusIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);
