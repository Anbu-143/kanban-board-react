import { useCallback } from 'react';
import { useTaskContext, ACTIONS } from '../context/TaskContext';

export function useTasks(columnId) {
  const { state, dispatch } = useTaskContext();

  const addTask = useCallback((task) => {
    dispatch({ type: ACTIONS.ADD_TASK, payload: { columnId, task } });
  }, [dispatch, columnId]);

  const updateTask = useCallback((taskId, updates) => {
    dispatch({ type: ACTIONS.UPDATE_TASK, payload: { taskId, updates } });
  }, [dispatch]);

  const deleteTask = useCallback((taskId) => {
    dispatch({ type: ACTIONS.DELETE_TASK, payload: { taskId, columnId } });
  }, [dispatch, columnId]);

  const moveTask = useCallback((taskId, sourceColumnId, destinationColumnId, destinationIndex) => {
    dispatch({
      type: ACTIONS.MOVE_TASK,
      payload: { taskId, sourceColumnId, destinationColumnId, destinationIndex },
    });
  }, [dispatch]);

  const addColumn = useCallback((title, color) => {
    dispatch({ type: ACTIONS.ADD_COLUMN, payload: { title, color } });
  }, [dispatch]);

  const deleteColumn = useCallback((colId) => {
    dispatch({ type: ACTIONS.DELETE_COLUMN, payload: { columnId: colId } });
  }, [dispatch]);

  const updateColumn = useCallback((colId, updates) => {
    dispatch({ type: ACTIONS.UPDATE_COLUMN, payload: { columnId: colId, updates } });
  }, [dispatch]);

  const setSearch = useCallback((query) => {
    dispatch({ type: ACTIONS.SET_SEARCH, payload: query });
  }, [dispatch]);

  const setFilter = useCallback((filters) => {
    dispatch({ type: ACTIONS.SET_FILTER, payload: filters });
  }, [dispatch]);

  const resetFilters = useCallback(() => {
    dispatch({ type: ACTIONS.RESET_FILTERS });
  }, [dispatch]);

  const resetBoard = useCallback(() => {
    dispatch({ type: ACTIONS.RESET_BOARD });
  }, [dispatch]);

  // Derive filtered tasks for the given column
  const column = columnId ? state.columns[columnId] : null;
  const filteredTaskIds = column
    ? column.taskIds.filter((id) => {
        const task = state.tasks[id];
        if (!task) return false;
        const q = state.searchQuery.toLowerCase();
        if (q && !task.title.toLowerCase().includes(q) && !task.description?.toLowerCase().includes(q)) return false;
        if (state.filterPriority && task.priority !== state.filterPriority) return false;
        if (state.filterLabel && !task.labels?.includes(state.filterLabel)) return false;
        return true;
      })
    : [];

  return {
    state,
    column,
    filteredTaskIds,
    tasks: state.tasks,
    columns: state.columns,
    columnOrder: state.columnOrder,
    addTask,
    updateTask,
    deleteTask,
    moveTask,
    addColumn,
    deleteColumn,
    updateColumn,
    setSearch,
    setFilter,
    resetFilters,
    resetBoard,
  };
}
