#!/usr/bin/env node
import { resolve } from 'node:path';
import { Command } from 'commander';
import pc from 'picocolors';
import { extractTodos } from './extractor.ts';
import { printJson, printTodos } from './reporter.ts';
import { syncToGitHub } from './syncer.ts';

const program = new Command();

program
  .name('code-todo-github-sync')
  .description('Extract TODO/FIXME comments from source code and optionally sync to GitHub Issues')
  .version('1.0.0')
  .argument('<path>', 'directory to scan')
  .option('--json', 'output results as JSON')
  .option('--sync', 'sync TODOs to GitHub Issues (requires GITHUB_TOKEN env var)')
  .option('--repo <owner/repo>', 'GitHub repo to sync to (e.g. khadatkarrohit/my-project)')
  .action(async (targetPath: string, opts: { json?: boolean; sync?: boolean; repo?: string }) => {
    const resolvedPath = resolve(targetPath);
    const items = await extractTodos(resolvedPath);

    if (opts.sync) {
      if (!opts.repo) {
        console.error(pc.red('Error: --repo <owner/repo> is required when using --sync'));
        process.exit(1);
      }

      const token = process.env.GITHUB_TOKEN;
      if (!token) {
        console.error(pc.red('Error: GITHUB_TOKEN environment variable is not set'));
        console.error(pc.dim('  export GITHUB_TOKEN=your_token_here'));
        process.exit(1);
      }

      if (items.length === 0) {
        console.log(pc.green('No TODOs found. Nothing to sync.'));
        process.exit(0);
      }

      await syncToGitHub(items, opts.repo, token);
    } else if (opts.json) {
      printJson(items);
    } else {
      printTodos(items);
    }
  });

program.parse();
