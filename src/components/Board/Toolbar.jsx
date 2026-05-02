import React, { useState } from 'react';
import { useTasks } from '../../hooks/useTasks';
import { PRIORITIES, LABELS, priorityMeta, labelMeta } from '../../utils/helpers';
import './Toolbar.css';

export default function Toolbar() {
  const { state, setSearch, setFilter, resetFilters, resetBoard } = useTasks();
  const [showFilters, setShowFilters] = useState(false);

  const hasActiveFilter = state.filterPriority || state.filterLabel || state.searchQuery;

  const totalTasks   = Object.keys(state.tasks).length;
  const doneTasks    = Object.values(state.columns).find(c => c.title === 'Done')?.taskIds.length ?? 0;
  const urgentTasks  = Object.values(state.tasks).filter(t => t.priority === 'urgent').length;

  return (
    <header className="toolbar">
      {/* ── Brand ── */}
      <div className="toolbar-brand">
        <span className="brand-icon">⬛</span>
        <div>
          <h1 className="brand-title">KanFlow</h1>
          <p className="brand-sub">Project Board</p>
        </div>
      </div>

      {/* ── Stats ── */}
      <div className="toolbar-stats">
        <Stat label="Total" value={totalTasks} />
        <Stat label="Done" value={doneTasks} color="var(--accent-green)" />
        {urgentTasks > 0 && <Stat label="Urgent" value={urgentTasks} color="var(--accent-red)" />}
      </div>

      {/* ── Search ── */}
      <div className="toolbar-search">
        <SearchIcon />
        <input
          id="search-tasks"
          type="text"
          className="search-input"
          placeholder="Search tasks…"
          value={state.searchQuery}
          onChange={e => setSearch(e.target.value)}
          aria-label="Search tasks"
        />
        {state.searchQuery && (
          <button className="search-clear" onClick={() => setSearch('')} aria-label="Clear search">
            <XIcon />
          </button>
        )}
      </div>

      {/* ── Filter toggle ── */}
      <div className="toolbar-right">
        <div className="filter-wrapper">
          <button
            id="filter-toggle-btn"
            className={`toolbar-btn ${hasActiveFilter ? 'toolbar-btn--active' : ''}`}
            onClick={() => setShowFilters(p => !p)}
            aria-expanded={showFilters}
          >
            <FilterIcon />
            Filters
            {hasActiveFilter && <span className="filter-badge" />}
          </button>

          {showFilters && (
            <div className="filter-dropdown">
              {/* Priority */}
              <div className="filter-group">
                <label className="filter-label">Priority</label>
                <div className="filter-chips">
                  {PRIORITIES.map(p => (
                    <button
                      key={p}
                      id={`filter-priority-${p}`}
                      className={`filter-chip ${state.filterPriority === p ? 'filter-chip--active' : ''}`}
                      onClick={() => setFilter({ filterPriority: state.filterPriority === p ? '' : p })}
                    >
                      {priorityMeta[p].icon} {priorityMeta[p].label}
                    </button>
                  ))}
                </div>
              </div>
              {/* Label */}
              <div className="filter-group">
                <label className="filter-label">Label</label>
                <div className="filter-chips">
                  {LABELS.map(l => (
                    <button
                      key={l}
                      id={`filter-label-${l}`}
                      className={`filter-chip ${state.filterLabel === l ? 'filter-chip--active' : ''}`}
                      onClick={() => setFilter({ filterLabel: state.filterLabel === l ? '' : l })}
                    >
                      {labelMeta[l].label}
                    </button>
                  ))}
                </div>
              </div>
              {hasActiveFilter && (
                <button id="clear-filters-btn" className="clear-filters-btn" onClick={resetFilters}>
                  Clear all filters
                </button>
              )}
            </div>
          )}
        </div>

        <button
          id="reset-board-btn"
          className="toolbar-btn toolbar-btn--danger"
          onClick={() => { if (window.confirm('Reset board to default? All changes will be lost.')) resetBoard(); }}
          title="Reset board"
        >
          <ResetIcon />
          Reset
        </button>
      </div>
    </header>
  );
}

const Stat = ({ label, value, color }) => (
  <div className="stat-chip">
    <span className="stat-value" style={color ? { color } : {}}>{value}</span>
    <span className="stat-label">{label}</span>
  </div>
);

/* ─── Icons ───────────────────────────────────────────────────────── */
const SearchIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);

const XIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

const FilterIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
  </svg>
);

const ResetIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.51"/>
  </svg>
);
