import { describe, expect, it } from 'vitest';
import {
  INITIAL_WORK_ITEMS,
  computeMetrics,
  createWorkItem,
  filterWorkItems,
  getNextStage,
} from './workItemUtils';

describe('workItemUtils', () => {
  it('advances stages in order and returns null at shipped', () => {
    expect(getNextStage('spec')).toBe('build');
    expect(getNextStage('build')).toBe('review');
    expect(getNextStage('review')).toBe('shipped');
    expect(getNextStage('shipped')).toBeNull();
  });

  it('creates a trimmed work item with defaults', () => {
    const item = createWorkItem({
      id: 'item-99',
      title: '  Add telemetry guardrails  ',
      priority: 'P0',
      owner: 'agent',
      createdAt: '2026-12-13',
    });

    expect(item).toEqual({
      id: 'item-99',
      title: 'Add telemetry guardrails',
      stage: 'spec',
      priority: 'P0',
      owner: 'agent',
      createdAt: '2026-12-13',
    });
  });

  it('throws when creating a work item with a blank title', () => {
    expect(() =>
      createWorkItem({
        id: 'item-bad',
        title: '   ',
        priority: 'P1',
        owner: 'human',
      }),
    ).toThrow('Work item title cannot be empty');
  });

  it('filters by stage and case-insensitive search query', () => {
    const byStage = filterWorkItems(INITIAL_WORK_ITEMS, 'review', '');
    expect(byStage).toHaveLength(1);
    expect(byStage[0]?.id).toBe('item-3');

    const byQuery = filterWorkItems(INITIAL_WORK_ITEMS, 'all', 'DARK-MODE');
    expect(byQuery).toHaveLength(1);
    expect(byQuery[0]?.id).toBe('item-3');
  });

  it('computes accurate metrics including empty list edge case', () => {
    expect(computeMetrics([])).toEqual({
      total: 0,
      inFlight: 0,
      shipped: 0,
      agentSharePct: 0,
    });

    expect(computeMetrics(INITIAL_WORK_ITEMS)).toEqual({
      total: 4,
      inFlight: 3,
      shipped: 1,
      agentSharePct: 75,
    });
  });
});
