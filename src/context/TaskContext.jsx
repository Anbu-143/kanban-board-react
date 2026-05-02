import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { generateId, loadState, saveState, getDefaultState } from '../utils/helpers';

/* ─── Context ─────────────────────────────────────────────────────── */
const TaskContext = createContext(null);

/* ─── Action types ────────────────────────────────────────────────── */
export const ACTIONS = {
  ADD_TASK:        'ADD_TASK',
  UPDATE_TASK:     'UPDATE_TASK',
  DELETE_TASK:     'DELETE_TASK',
  MOVE_TASK:       'MOVE_TASK',
  REORDER_TASK:    'REORDER_TASK',
  ADD_COLUMN:      'ADD_COLUMN',
  DELETE_COLUMN:   'DELETE_COLUMN',
  UPDATE_COLUMN:   'UPDATE_COLUMN',
  SET_SEARCH:      'SET_SEARCH',
  SET_FILTER:      'SET_FILTER',
  RESET_FILTERS:   'RESET_FILTERS',
  RESET_BOARD:     'RESET_BOARD',
};

/* ─── Reducer ─────────────────────────────────────────────────────── */
function reducer(state, action) {
  switch (action.type) {

    case ACTIONS.ADD_TASK: {
      const { columnId, task } = action.payload;
      const newTask = { ...task, id: generateId(), createdAt: new Date().toISOString() };
      return {
        ...state,
        tasks: { ...state.tasks, [newTask.id]: newTask },
        columns: {
          ...state.columns,
          [columnId]: {
            ...state.columns[columnId],
            taskIds: [...state.columns[columnId].taskIds, newTask.id],
          },
        },
      };
    }

    case ACTIONS.UPDATE_TASK: {
      const { taskId, updates } = action.payload;
      return {
        ...state,
        tasks: {
          ...state.tasks,
          [taskId]: { ...state.tasks[taskId], ...updates },
        },
      };
    }

    case ACTIONS.DELETE_TASK: {
      const { taskId, columnId } = action.payload;
      const { [taskId]: _removed, ...remainingTasks } = state.tasks;
      return {
        ...state,
        tasks: remainingTasks,
        columns: {
          ...state.columns,
          [columnId]: {
            ...state.columns[columnId],
            taskIds: state.columns[columnId].taskIds.filter(id => id !== taskId),
          },
        },
      };
    }

    case ACTIONS.MOVE_TASK: {
      const { taskId, sourceColumnId, destinationColumnId, destinationIndex } = action.payload;

      if (sourceColumnId === destinationColumnId) {
        // reorder within same column
        const col = state.columns[sourceColumnId];
        const newTaskIds = [...col.taskIds];
        const fromIndex = newTaskIds.indexOf(taskId);
        newTaskIds.splice(fromIndex, 1);
        newTaskIds.splice(destinationIndex, 0, taskId);
        return {
          ...state,
          columns: {
            ...state.columns,
            [sourceColumnId]: { ...col, taskIds: newTaskIds },
          },
        };
      }

      // move across columns
      const sourceCol = state.columns[sourceColumnId];
      const destCol   = state.columns[destinationColumnId];
      const sourceTaskIds = sourceCol.taskIds.filter(id => id !== taskId);
      const destTaskIds   = [...destCol.taskIds];
      destTaskIds.splice(destinationIndex, 0, taskId);

      return {
        ...state,
        columns: {
          ...state.columns,
          [sourceColumnId]: { ...sourceCol, taskIds: sourceTaskIds },
          [destinationColumnId]: { ...destCol, taskIds: destTaskIds },
        },
      };
    }

    case ACTIONS.ADD_COLUMN: {
      const newCol = {
        id: generateId(),
        title: action.payload.title,
        color: action.payload.color || '#388bfd',
        taskIds: [],
      };
      return {
        ...state,
        columns: { ...state.columns, [newCol.id]: newCol },
        columnOrder: [...state.columnOrder, newCol.id],
      };
    }

    case ACTIONS.DELETE_COLUMN: {
      const { columnId } = action.payload;
      const col = state.columns[columnId];
      const remainingTasks = { ...state.tasks };
      col.taskIds.forEach(id => delete remainingTasks[id]);
      const { [columnId]: _col, ...remainingCols } = state.columns;
      return {
        ...state,
        columns: remainingCols,
        columnOrder: state.columnOrder.filter(id => id !== columnId),
        tasks: remainingTasks,
      };
    }

    case ACTIONS.UPDATE_COLUMN: {
      const { columnId, updates } = action.payload;
      return {
        ...state,
        columns: {
          ...state.columns,
          [columnId]: { ...state.columns[columnId], ...updates },
        },
      };
    }

    case ACTIONS.SET_SEARCH:
      return { ...state, searchQuery: action.payload };

    case ACTIONS.SET_FILTER:
      return { ...state, ...action.payload };

    case ACTIONS.RESET_FILTERS:
      return { ...state, searchQuery: '', filterPriority: '', filterLabel: '' };

    case ACTIONS.RESET_BOARD:
      return getDefaultState();

    default:
      return state;
  }
}

/* ─── Provider ────────────────────────────────────────────────────── */
export function TaskProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, () => {
    const saved = loadState();
    return saved ?? getDefaultState();
  });

  // Persist to localStorage on every state change
  useEffect(() => {
    saveState(state);
  }, [state]);

  return (
    <TaskContext.Provider value={{ state, dispatch }}>
      {children}
    </TaskContext.Provider>
  );
}

/* ─── Hook ────────────────────────────────────────────────────────── */
export function useTaskContext() {
  const context = useContext(TaskContext);
  if (!context) throw new Error('useTaskContext must be used within TaskProvider');
  return context;
}
