import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../../App';
import * as csvExport from '../../lib/csvExport';

describe('AI-Native Factory Board', () => {
  it('renders initial metrics and work items', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'AI-Native Factory Board' })).toBeInTheDocument();
    expect(screen.getByTestId('metric-total')).toHaveTextContent('4');
    expect(screen.getByTestId('metric-inflight')).toHaveTextContent('3');
    expect(screen.getByTestId('metric-shipped')).toHaveTextContent('1');
    expect(screen.getByTestId('metric-agent-share')).toHaveTextContent('75%');
  });

  it('validates empty submissions and adds a new work item', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: '+ Add to Spec' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Please enter a feature or bug title');

    const titleInput = screen.getByLabelText('Work item title');
    await user.type(titleInput, 'Ship automated release notes');
    await user.selectOptions(screen.getByLabelText('Priority'), 'P0');
    await user.selectOptions(screen.getByLabelText('Executor'), 'human');
    await user.click(screen.getByRole('button', { name: '+ Add to Spec' }));

    expect(screen.getByText('Ship automated release notes')).toBeInTheDocument();
    expect(screen.getByTestId('metric-total')).toHaveTextContent('5');
  });

  it('advances a work item stage and deletes items', async () => {
    const user = userEvent.setup();
    render(<App />);

    const advanceBtn = screen.getByRole('button', {
      name: /Advance "Run multi-agent panel review on dark-mode tokens PR"/,
    });
    await user.click(advanceBtn);
    expect(screen.getByTestId('metric-shipped')).toHaveTextContent('2');

    const removeBtn = screen.getByRole('button', {
      name: /Remove "Extract post-merge testing rules into docs\/testing.md"/,
    });
    await user.click(removeBtn);
    expect(screen.getByTestId('metric-total')).toHaveTextContent('3');
  });

  it('filters by stage, searches, shows empty state, and toggles theme', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: '1. Spec & Plan' }));
    expect(screen.getAllByRole('listitem')).toHaveLength(1);

    await user.type(screen.getByLabelText('Search work items'), 'nonexistent-xyz');
    expect(screen.getByRole('status')).toHaveTextContent(
      'No work items match your current filter.',
    );

    const themeButton = screen.getByRole('button', { name: 'Switch to dark theme' });
    await user.click(themeButton);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument();
  });

  it('filters by priority, updates visible export count, disables on empty, and exports filtered CSV', async () => {
    const user = userEvent.setup();
    const exportSpy = vi.spyOn(csvExport, 'downloadWorkItemsCsv').mockImplementation(() => {});

    try {
      render(<App />);

      const exportButton = screen.getByRole('button', {
        name: /Export 4 visible work items as CSV/,
      });
      expect(exportButton).toBeEnabled();

      await user.selectOptions(screen.getByLabelText('Filter by priority'), 'P1');
      expect(screen.getAllByRole('listitem')).toHaveLength(2);
      expect(screen.getByTestId('metric-total')).toHaveTextContent('4');

      const filteredExportButton = screen.getByRole('button', {
        name: /Export 2 visible work items as CSV/,
      });
      await user.click(filteredExportButton);
      expect(exportSpy).toHaveBeenCalledTimes(1);
      expect(exportSpy.mock.calls[0]?.[0].map((item) => item.id)).toEqual(['item-2', 'item-3']);

      await user.click(screen.getByRole('button', { name: '1. Spec & Plan' }));
      expect(screen.getByRole('status')).toHaveTextContent(
        'No work items match your current filter.',
      );
      expect(
        screen.getByRole('button', { name: /Export 0 visible work items as CSV/ }),
      ).toBeDisabled();
    } finally {
      exportSpy.mockRestore();
    }
  });
});
