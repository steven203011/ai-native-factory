import type { WorkItem } from '../types/workItem';

const CSV_HEADER = 'id,title,stage,priority,owner,createdAt';
const UTF8_BOM = '\uFEFF';
const FORMULA_PREFIX_PATTERN = /^[\t\r ]*[=+\-@\t\r]/;
const NEEDS_QUOTING_PATTERN = /[",\r\n]/;

export function escapeCsvCell(value: string): string {
  const neutralized = FORMULA_PREFIX_PATTERN.test(value) ? `'${value}` : value;
  if (neutralized !== value || NEEDS_QUOTING_PATTERN.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

export function serializeWorkItemsToCsv(items: readonly WorkItem[]): string {
  const rows = items.map((item) =>
    [item.id, item.title, item.stage, item.priority, item.owner, item.createdAt]
      .map(escapeCsvCell)
      .join(','),
  );
  return `${UTF8_BOM}${[CSV_HEADER, ...rows].join('\r\n')}\r\n`;
}

export function downloadWorkItemsCsv(
  items: readonly WorkItem[],
  filename = 'factory-board-items.csv',
): void {
  const csvContent = serializeWorkItemsToCsv(items);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';

  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
