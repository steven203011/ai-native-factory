import { describe, expect, it, vi } from 'vitest';
import type { WorkItem } from '../types/workItem';
import { downloadWorkItemsCsv, escapeCsvCell, serializeWorkItemsToCsv } from './csvExport';

describe('csvExport', () => {
  it('escapes commas, double quotes, and newlines per RFC 4180', () => {
    expect(escapeCsvCell('Plain title')).toBe('Plain title');
    expect(escapeCsvCell('Fix auth, billing')).toBe('"Fix auth, billing"');
    expect(escapeCsvCell('Audit "dark" tokens')).toBe('"Audit ""dark"" tokens"');
    expect(escapeCsvCell('Line 1\nLine 2')).toBe('"Line 1\nLine 2"');
  });

  it('neutralizes spreadsheet formula injection including leading whitespace', () => {
    expect(escapeCsvCell('=HYPERLINK("https://evil.example")')).toBe(
      '"\'=HYPERLINK(""https://evil.example"")"',
    );
    expect(escapeCsvCell('+1+2')).toBe('"\'+1+2"');
    expect(escapeCsvCell('-urgent')).toBe('"\'-urgent"');
    expect(escapeCsvCell('@SUM(A1:A2)')).toBe('"\'@SUM(A1:A2)"');
    expect(escapeCsvCell('  =cmd|calc')).toBe('"\'  =cmd|calc"');
  });

  it('serializes work items with UTF-8 BOM, canonical keys, and CRLF line endings', () => {
    const items: WorkItem[] = [
      {
        id: 'item-1',
        title: 'Ship "v2", café 🚀',
        stage: 'spec',
        priority: 'P0',
        owner: 'human',
        createdAt: '2026-12-13',
      },
    ];

    const csv = serializeWorkItemsToCsv(items);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toBe(
      '\uFEFFid,title,stage,priority,owner,createdAt\r\nitem-1,"Ship ""v2"", café 🚀",spec,P0,human,2026-12-13\r\n',
    );
  });

  it('serializes an empty list as BOM plus header row', () => {
    expect(serializeWorkItemsToCsv([])).toBe('\uFEFFid,title,stage,priority,owner,createdAt\r\n');
  });

  it('triggers file download and always revokes the object URL', () => {
    const origCreate = Object.getOwnPropertyDescriptor(URL, 'createObjectURL');
    const origRevoke = Object.getOwnPropertyDescriptor(URL, 'revokeObjectURL');
    const createUrlMock = vi.fn(() => 'blob:mock-csv');
    const revokeUrlMock = vi.fn();

    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      writable: true,
      value: createUrlMock,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      writable: true,
      value: revokeUrlMock,
    });

    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    try {
      downloadWorkItemsCsv([]);
      expect(createUrlMock).toHaveBeenCalledTimes(1);
      expect(clickSpy).toHaveBeenCalledTimes(1);
      expect(revokeUrlMock).toHaveBeenCalledWith('blob:mock-csv');

      clickSpy.mockImplementationOnce(() => {
        throw new Error('click failed');
      });
      expect(() => downloadWorkItemsCsv([], 'custom.csv')).toThrow('click failed');
      expect(revokeUrlMock).toHaveBeenCalledTimes(2);
    } finally {
      clickSpy.mockRestore();
      if (origCreate) {
        Object.defineProperty(URL, 'createObjectURL', origCreate);
      } else {
        Reflect.deleteProperty(URL, 'createObjectURL');
      }
      if (origRevoke) {
        Object.defineProperty(URL, 'revokeObjectURL', origRevoke);
      } else {
        Reflect.deleteProperty(URL, 'revokeObjectURL');
      }
    }
  });
});
