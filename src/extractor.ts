import { readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';

export type TodoType = 'TODO' | 'FIXME' | 'HACK' | 'NOTE';

export interface TodoItem {
  filePath: string;
  line: number;
  type: TodoType;
  text: string;
}

const TODO_REGEX = /\/\/\s*(TODO|FIXME|HACK|NOTE)[:\s]+(.*)/i;
const BLOCK_COMMENT_REGEX = /\/\*\*?\s*(TODO|FIXME|HACK|NOTE)[:\s]+(.*?)\*\//gi;

const ALLOWED_EXTENSIONS = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs',
  '.py', '.rb', '.go', '.java', '.swift', '.kt',
]);
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next', 'coverage']);

export async function extractTodos(rootPath: string): Promise<TodoItem[]> {
  const results: TodoItem[] = [];
  walkDir(rootPath, results);
  return results;
}

function walkDir(dirPath: string, results: TodoItem[]): void {
  let entries;
  try {
    entries = readdirSync(dirPath);
  } catch {
    return;
  }

  for (const entry of entries) {
    if (SKIP_DIRS.has(entry)) continue;
    const fullPath = join(dirPath, entry);
    let stat;
    try {
      stat = statSync(fullPath);
    } catch {
      continue;
    }
    if (stat.isDirectory()) {
      walkDir(fullPath, results);
    } else if (stat.isFile() && ALLOWED_EXTENSIONS.has(extname(entry))) {
      extractFromFile(fullPath, results);
    }
  }
}

function extractFromFile(filePath: string, results: TodoItem[]): void {
  let content: string;
  try {
    content = readFileSync(filePath, 'utf8');
  } catch {
    return;
  }

  const lines = content.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const match = line.match(TODO_REGEX);
    if (match) {
      results.push({
        filePath,
        line: i + 1,
        type: match[1].toUpperCase() as TodoType,
        text: match[2].trim(),
      });
    }
  }
}
