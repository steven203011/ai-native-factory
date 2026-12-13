import { getNextStage } from '../lib/workItemUtils';
import { STAGE_LABELS, type WorkItem } from '../types/workItem';

type WorkItemCardProps = {
  item: WorkItem;
  onAdvance: (id: string) => void;
  onDelete: (id: string) => void;
};

export function WorkItemCard({ item, onAdvance, onDelete }: WorkItemCardProps) {
  const nextStage = getNextStage(item.stage);

  return (
    <li className="item-card" data-testid={`work-item-${item.id}`}>
      <div className="item-main">
        <h3 className="item-title">{item.title}</h3>
        <div className="item-meta">
          <span className={`badge badge--${item.priority}`}>{item.priority}</span>
          <span className={`badge badge--${item.owner}`}>
            {item.owner === 'agent' ? 'Agent' : 'Human'}
          </span>
          <span>{STAGE_LABELS[item.stage]}</span>
          <span>• {item.createdAt}</span>
        </div>
      </div>
      <div className="item-actions">
        {nextStage ? (
          <button
            type="button"
            className="button"
            onClick={() => onAdvance(item.id)}
            aria-label={`Advance "${item.title}" to ${STAGE_LABELS[nextStage]}`}
          >
            Advance →
          </button>
        ) : null}
        <button
          type="button"
          className="button button--ghost button--danger"
          onClick={() => onDelete(item.id)}
          aria-label={`Remove "${item.title}"`}
        >
          Remove
        </button>
      </div>
    </li>
  );
}
