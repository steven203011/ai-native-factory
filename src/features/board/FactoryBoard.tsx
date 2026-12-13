import { useState } from 'react';
import { MetricsBar } from '../../components/MetricsBar';
import { WorkItemCard } from '../../components/WorkItemCard';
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

export function FactoryBoard() {
  const [items, setItems] = useState<WorkItem[]>(() => [...INITIAL_WORK_ITEMS]);
  const [stageFilter, setStageFilter] = useState<Stage | 'all'>('all');
  const [query, setQuery] = useState('');
  const [nextId, setNextId] = useState(INITIAL_WORK_ITEMS.length + 1);

  const metrics = computeMetrics(items);
  const visibleItems = filterWorkItems(items, stageFilter, query);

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

        <input
          type="search"
          className="input"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search work items..."
          aria-label="Search work items"
        />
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
