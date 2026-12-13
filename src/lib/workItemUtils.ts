import {
  STAGE_ORDER,
  type BoardMetrics,
  type OwnerType,
  type Priority,
  type Stage,
  type WorkItem,
} from '../types/workItem';

export function getNextStage(stage: Stage): Stage | null {
  const index = STAGE_ORDER.indexOf(stage);
  if (index === -1 || index >= STAGE_ORDER.length - 1) {
    return null;
  }
  return STAGE_ORDER[index + 1] ?? null;
}

export function createWorkItem(input: {
  id: string;
  title: string;
  priority: Priority;
  owner: OwnerType;
  stage?: Stage;
  createdAt?: string;
}): WorkItem {
  const trimmed = input.title.trim();
  if (!trimmed) {
    throw new Error('Work item title cannot be empty');
  }
  return {
    id: input.id,
    title: trimmed,
    stage: input.stage ?? 'spec',
    priority: input.priority,
    owner: input.owner,
    createdAt: input.createdAt ?? new Date().toISOString().slice(0, 10),
  };
}

export function filterWorkItems(
  items: readonly WorkItem[],
  stageFilter: Stage | 'all',
  query: string,
  priorityFilter: Priority | 'all' = 'all',
): WorkItem[] {
  const normalizedQuery = query.trim().toLowerCase();
  return items.filter((item) => {
    const matchesStage = stageFilter === 'all' || item.stage === stageFilter;
    const matchesPriority = priorityFilter === 'all' || item.priority === priorityFilter;
    const matchesQuery =
      normalizedQuery.length === 0 || item.title.toLowerCase().includes(normalizedQuery);
    return matchesStage && matchesPriority && matchesQuery;
  });
}

export function computeMetrics(items: readonly WorkItem[]): BoardMetrics {
  const total = items.length;
  if (total === 0) {
    return { total: 0, inFlight: 0, shipped: 0, agentSharePct: 0 };
  }
  const shipped = items.filter((item) => item.stage === 'shipped').length;
  const inFlight = total - shipped;
  const agentCount = items.filter((item) => item.owner === 'agent').length;
  const agentSharePct = Math.round((agentCount / total) * 100);
  return { total, inFlight, shipped, agentSharePct };
}

export const INITIAL_WORK_ITEMS: readonly WorkItem[] = [
  {
    id: 'item-1',
    title: 'Define spec & acceptance criteria for user onboarding',
    stage: 'spec',
    priority: 'P0',
    owner: 'human',
    createdAt: '2026-12-10',
  },
  {
    id: 'item-2',
    title: 'Auto-fix keyboard focus trap in settings modal',
    stage: 'build',
    priority: 'P1',
    owner: 'agent',
    createdAt: '2026-12-11',
  },
  {
    id: 'item-3',
    title: 'Run multi-agent panel review on dark-mode tokens PR',
    stage: 'review',
    priority: 'P1',
    owner: 'agent',
    createdAt: '2026-12-12',
  },
  {
    id: 'item-4',
    title: 'Extract post-merge testing rules into docs/testing.md',
    stage: 'shipped',
    priority: 'P2',
    owner: 'agent',
    createdAt: '2026-12-13',
  },
];
