export type Stage = 'spec' | 'build' | 'review' | 'shipped';

export type Priority = 'P0' | 'P1' | 'P2';

export type OwnerType = 'human' | 'agent';

export type WorkItem = {
  id: string;
  title: string;
  stage: Stage;
  priority: Priority;
  owner: OwnerType;
  createdAt: string;
};

export type BoardMetrics = {
  total: number;
  inFlight: number;
  shipped: number;
  agentSharePct: number;
};

export const STAGE_ORDER: readonly Stage[] = ['spec', 'build', 'review', 'shipped'];

export const STAGE_LABELS: Record<Stage, string> = {
  spec: '1. Spec & Plan',
  build: '2. Build & Test',
  review: '3. Multi-Agent Review',
  shipped: '4. Shipped & Learned',
};
