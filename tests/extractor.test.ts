import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { describe, it, before, after } from 'node:test';
import { extractTodos } from '../src/extractor.ts';

const testDir = join(tmpdir(), 'todo-extractor-test');

before(() => {
  mkdirSync(testDir, { recursive: true });
  writeFileSync(
    join(testDir, 'sample.ts'),
    `
// TODO: Add rate limiting
const x = 1;
// FIXME: This breaks on empty tokens
function auth() {
  // HACK: Temporary workaround
  return true;
}
// NOTE: This is intentional
const safe = 'hello'; // normal comment
`
  );
});

after(() => {
  rmSync(testDir, { recursive: true, force: true });
});

describe('extractTodos', () => {
  it('finds TODO comments', async () => {
    const items = await extractTodos(testDir);
    assert.ok(items.some((i) => i.type === 'TODO' && i.text === 'Add rate limiting'));
  });

  it('finds FIXME comments', async () => {
    const items = await extractTodos(testDir);
    assert.ok(items.some((i) => i.type === 'FIXME'));
  });

  it('finds HACK comments', async () => {
    const items = await extractTodos(testDir);
    assert.ok(items.some((i) => i.type === 'HACK'));
  });

  it('finds NOTE comments', async () => {
    const items = await extractTodos(testDir);
    assert.ok(items.some((i) => i.type === 'NOTE'));
  });

  it('records correct line numbers', async () => {
    const items = await extractTodos(testDir);
    const todo = items.find((i) => i.type === 'TODO' && i.text === 'Add rate limiting');
    assert.ok(todo);
    assert.equal(todo.line, 2);
  });

  it('does not flag normal comments', async () => {
    const items = await extractTodos(testDir);
    assert.ok(!items.some((i) => i.text === 'normal comment'));
  });

  it('returns correct file path', async () => {
    const items = await extractTodos(testDir);
    assert.ok(items.every((i) => i.filePath.includes('sample.ts')));
  });
});
