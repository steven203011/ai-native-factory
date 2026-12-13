import { useState, type FormEvent } from 'react';
import type { OwnerType, Priority } from '../../types/workItem';

type NewItemFormProps = {
  onSubmit: (payload: { title: string; priority: Priority; owner: OwnerType }) => void;
};

export function NewItemForm({ onSubmit }: NewItemFormProps) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('P1');
  const [owner, setOwner] = useState<OwnerType>('agent');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Please enter a feature or bug title before submitting.');
      return;
    }
    onSubmit({ title: trimmed, priority, owner });
    setTitle('');
    setError(null);
  }

  return (
    <section className="panel" aria-label="Add new work item">
      <form className="intake-form" onSubmit={handleSubmit} noValidate>
        <input
          type="text"
          className="input"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            if (error) setError(null);
          }}
          placeholder="Describe a feature idea or bug (e.g., Add CSV export for metrics)"
          aria-label="Work item title"
        />
        <select
          className="select"
          value={priority}
          onChange={(event) => setPriority(event.target.value as Priority)}
          aria-label="Priority"
        >
          <option value="P0">P0 · Critical</option>
          <option value="P1">P1 · High</option>
          <option value="P2">P2 · Normal</option>
        </select>
        <select
          className="select"
          value={owner}
          onChange={(event) => setOwner(event.target.value as OwnerType)}
          aria-label="Executor"
        >
          <option value="agent">Agent</option>
          <option value="human">Human</option>
        </select>
        <button type="submit" className="button button--primary">
          + Add to Spec
        </button>
      </form>
      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}
