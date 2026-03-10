import pc from 'picocolors';
import type { TodoItem, TodoType } from './extractor.ts';

const TYPE_COLORS: Record<TodoType, (s: string) => string> = {
  TODO: pc.cyan,
  FIXME: pc.red,
  HACK: pc.yellow,
  NOTE: pc.dim,
};

export function printTodos(items: TodoItem[]): void {
  console.log('');

  if (items.length === 0) {
    console.log(pc.green('  No TODOs found.'));
    console.log('');
    return;
  }

  console.log(pc.bold(`Found ${items.length} TODO${items.length !== 1 ? 's' : ''}:`));
  console.log('');

  // Group by file
  const byFile = new Map<string, TodoItem[]>();
  for (const item of items) {
    const list = byFile.get(item.filePath) ?? [];
    list.push(item);
    byFile.set(item.filePath, list);
  }

  for (const [filePath, fileItems] of byFile) {
    console.log(pc.dim(filePath));
    for (const item of fileItems) {
      const colorFn = TYPE_COLORS[item.type] ?? pc.white;
      const badge = colorFn(item.type.padEnd(6));
      console.log(`  :${item.line.toString().padStart(4)}  ${badge}  ${item.text}`);
    }
    console.log('');
  }

  console.log(pc.dim('Run with --sync --repo owner/repo to create GitHub Issues.'));
  console.log('');
}

export function printJson(items: TodoItem[]): void {
  console.log(JSON.stringify(items, null, 2));
}
