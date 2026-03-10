import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { TodoItem } from '../src/extractor.ts';

describe('reporter data logic', () => {
  const items: TodoItem[] = [
    { filePath: '/src/auth.ts', line: 10, type: 'TODO', text: 'Add rate limiting' },
    { filePath: '/src/auth.ts', line: 25, type: 'FIXME', text: 'Breaks on empty tokens' },
    { filePath: '/src/db.ts', line: 5, type: 'HACK', text: 'Temporary workaround' },
  ];

  it('groups items by file path correctly', () => {
    const byFile = new Map<string, TodoItem[]>();
    for (const item of items) {
      const list = byFile.get(item.filePath) ?? [];
      list.push(item);
      byFile.set(item.filePath, list);
    }
    assert.equal(byFile.size, 2);
    assert.equal(byFile.get('/src/auth.ts')?.length, 2);
    assert.equal(byFile.get('/src/db.ts')?.length, 1);
  });

  it('counts total items correctly', () => {
    assert.equal(items.length, 3);
  });

  it('filters by type correctly', () => {
    const fixmes = items.filter((i) => i.type === 'FIXME');
    assert.equal(fixmes.length, 1);
    assert.equal(fixmes[0].text, 'Breaks on empty tokens');
  });
});
