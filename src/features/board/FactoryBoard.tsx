import { useState } from 'react';
import { MetricsBar } from '../../components/MetricsBar';
import { WorkItemCard } from '../../components/WorkItemCard';
import { downloadWorkItemsCsv } from '../../lib/csvExport';
import {
  INITIAL_WORK_ITEMS,
  computeMetrics,
  createWorkItem,
  filterWorkItems,
  getNextStage,
} from '../../lib/workItemUtils';
import {
  STAGE_LABELS,
  STAGE_ORDER,
  type OwnerType,
  type Priority,
  type Stage,
  type WorkItem,
} from '../../types/workItem';
import { NewItemForm } from './NewItemForm';

type PriorityFilter = Priority | 'all';

function isPriorityFilter(value: string): value is PriorityFilter {
  return value === 'all' || value === 'P0' || value === 'P1' || value === 'P2';
}

export function FactoryBoard() {
  const [items, setItems] = useState<WorkItem[]>(() => [...INITIAL_WORK_ITEMS]);
  const [stageFilter, setStageFilter] = useState<Stage | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all');
  const [query, setQuery] = useState('');
  const [nextId, setNextId] = useState(INITIAL_WORK_ITEMS.length + 1);

  const metrics = computeMetrics(items);
  const visibleItems = filterWorkItems(items, stageFilter, query, priorityFilter);

  function handleAdd(payload: { title: string; priority: Priority; owner: OwnerType }) {
    const newItem = createWorkItem({
      id: `item-${nextId}`,
      title: payload.title,
      priority: payload.priority,
      owner: payload.owner,
    });
    setItems((prev) => [newItem, ...prev]);
    setNextId((prev) => prev + 1);
  }

  function handleAdvance(id: string) {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextStage = getNextStage(item.stage);
        return nextStage ? { ...item, stage: nextStage } : item;
      }),
    );
  }

  function handleDelete(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <main>
      <MetricsBar metrics={metrics} />
      <NewItemForm onSubmit={handleAdd} />

      <div className="toolbar">
        <div className="filter-tabs" role="group" aria-label="Filter by stage">
          <button
            type="button"
            className="tab-button"
            aria-pressed={stageFilter === 'all'}
            onClick={() => setStageFilter('all')}
          >
            All ({items.length})
          </button>
          {STAGE_ORDER.map((stage) => (
            <button
              key={stage}
              type="button"
              className="tab-button"
              aria-pressed={stageFilter === stage}
              onClick={() => setStageFilter(stage)}
            >
              {STAGE_LABELS[stage]}
            </button>
          ))}
        </div>

        <div className="toolbar-controls">
          <select
            className="select"
            value={priorityFilter}
            onChange={(event) => {
              const next = event.target.value;
              if (isPriorityFilter(next)) {
                setPriorityFilter(next);
              }
            }}
            aria-label="Filter by priority"
          >
            <option value="all">All Priorities</option>
            <option value="P0">P0</option>
            <option value="P1">P1</option>
            <option value="P2">P2</option>
          </select>

          <input
            type="search"
            className="input toolbar-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search work items..."
            aria-label="Search work items"
          />

          <button
            type="button"
            className="button"
            disabled={visibleItems.length === 0}
            onClick={() => downloadWorkItemsCsv(visibleItems)}
            aria-label={`Export ${visibleItems.length} visible work items as CSV`}
          >
            Export CSV ({visibleItems.length})
          </button>
        </div>
      </div>

      {visibleItems.length > 0 ? (
        <ul className="item-list">
          {visibleItems.map((item) => (
            <WorkItemCard
              key={item.id}
              item={item}
              onAdvance={handleAdvance}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      ) : (
        <div className="empty-state" role="status">
          No work items match your current filter.
        </div>
      )}
    </main>
  );
}
