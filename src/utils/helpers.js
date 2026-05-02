import { v4 as uuidv4 } from 'uuid';

/* ─── ID Generation ───────────────────────────────────────────────── */
export const generateId = () => uuidv4();

/* ─── localStorage helpers ────────────────────────────────────────── */
const STORAGE_KEY = 'kanban_board_state';

export const loadState = () => {
  try {
    const serialized = localStorage.getItem(STORAGE_KEY);
    return serialized ? JSON.parse(serialized) : null;
  } catch {
    return null;
  }
};

export const saveState = (state) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
};

/* ─── Date helpers ────────────────────────────────────────────────── */
export const formatDate = (isoString) => {
  if (!isoString) return '';
  const d = new Date(isoString);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export const isOverdue = (dueDateISO) => {
  if (!dueDateISO) return false;
  return new Date(dueDateISO) < new Date();
};

/* ─── Priority helpers ────────────────────────────────────────────── */
export const PRIORITIES = ['urgent', 'high', 'medium', 'low'];

export const priorityMeta = {
  urgent: { label: 'Urgent', color: 'var(--priority-urgent)', icon: '🔴' },
  high:   { label: 'High',   color: 'var(--priority-high)',   icon: '🟠' },
  medium: { label: 'Medium', color: 'var(--priority-medium)', icon: '🔵' },
  low:    { label: 'Low',    color: 'var(--priority-low)',    icon: '🟢' },
};

/* ─── Label helpers ───────────────────────────────────────────────── */
export const LABELS = ['feature', 'bug', 'design', 'research', 'docs'];

export const labelMeta = {
  feature:  { label: 'Feature',  color: 'var(--label-feature)'  },
  bug:      { label: 'Bug',      color: 'var(--label-bug)'      },
  design:   { label: 'Design',   color: 'var(--label-design)'   },
  research: { label: 'Research', color: 'var(--label-research)' },
  docs:     { label: 'Docs',     color: 'var(--label-docs)'     },
};

/* ─── Default board state ─────────────────────────────────────────── */
export const getDefaultState = () => {
  const ids = {
    todo: generateId(),
    inProgress: generateId(),
    review: generateId(),
    done: generateId(),

    t1: generateId(), t2: generateId(), t3: generateId(),
    t4: generateId(), t5: generateId(), t6: generateId(),
    t7: generateId(),
  };

  return {
    columns: {
      [ids.todo]: {
        id: ids.todo,
        title: 'To Do',
        color: '#388bfd',
        taskIds: [ids.t1, ids.t2, ids.t3],
      },
      [ids.inProgress]: {
        id: ids.inProgress,
        title: 'In Progress',
        color: '#d29922',
        taskIds: [ids.t4, ids.t5],
      },
      [ids.review]: {
        id: ids.review,
        title: 'In Review',
        color: '#a371f7',
        taskIds: [ids.t6],
      },
      [ids.done]: {
        id: ids.done,
        title: 'Done',
        color: '#3fb950',
        taskIds: [ids.t7],
      },
    },
    columnOrder: [ids.todo, ids.inProgress, ids.review, ids.done],
    tasks: {
      [ids.t1]: {
        id: ids.t1,
        title: 'Define project scope and goals',
        description: 'Outline key deliverables, milestones, and success metrics for the project.',
        priority: 'high',
        labels: ['research'],
        dueDate: new Date(Date.now() + 3 * 86400000).toISOString(),
        createdAt: new Date().toISOString(),
      },
      [ids.t2]: {
        id: ids.t2,
        title: 'Design system setup',
        description: 'Create color palette, typography scale, spacing tokens, and component library.',
        priority: 'medium',
        labels: ['design'],
        dueDate: new Date(Date.now() + 5 * 86400000).toISOString(),
        createdAt: new Date().toISOString(),
      },
      [ids.t3]: {
        id: ids.t3,
        title: 'Fix authentication bug',
        description: 'Users are unable to reset passwords via email link on mobile devices.',
        priority: 'urgent',
        labels: ['bug'],
        dueDate: new Date(Date.now() - 1 * 86400000).toISOString(),
        createdAt: new Date().toISOString(),
      },
      [ids.t4]: {
        id: ids.t4,
        title: 'Build Kanban drag-and-drop',
        description: 'Implement smooth drag-and-drop interactions using @dnd-kit library.',
        priority: 'high',
        labels: ['feature'],
        dueDate: new Date(Date.now() + 2 * 86400000).toISOString(),
        createdAt: new Date().toISOString(),
      },
      [ids.t5]: {
        id: ids.t5,
        title: 'Write API documentation',
        description: 'Document all REST endpoints with request/response examples in OpenAPI format.',
        priority: 'low',
        labels: ['docs'],
        dueDate: new Date(Date.now() + 7 * 86400000).toISOString(),
        createdAt: new Date().toISOString(),
      },
      [ids.t6]: {
        id: ids.t6,
        title: 'Performance audit & optimization',
        description: 'Analyze bundle size, lazy load routes, and optimize image delivery.',
        priority: 'medium',
        labels: ['feature', 'research'],
        dueDate: new Date(Date.now() + 4 * 86400000).toISOString(),
        createdAt: new Date().toISOString(),
      },
      [ids.t7]: {
        id: ids.t7,
        title: 'Deploy to production',
        description: 'Set up CI/CD pipeline and deploy the app to the cloud hosting provider.',
        priority: 'high',
        labels: ['feature'],
        dueDate: new Date(Date.now() - 2 * 86400000).toISOString(),
        createdAt: new Date().toISOString(),
      },
    },
    searchQuery: '',
    filterPriority: '',
    filterLabel: '',
  };
};
