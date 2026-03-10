import pc from 'picocolors';
import type { TodoItem } from './extractor.ts';

interface GitHubIssuePayload {
  title: string;
  body: string;
  labels: string[];
}

async function createIssue(
  repo: string,
  token: string,
  payload: GitHubIssuePayload
): Promise<{ number: number; html_url: string }> {
  const response = await fetch(`https://api.github.com/repos/${repo}/issues`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`GitHub API error ${response.status}: ${text}`);
  }

  return response.json() as Promise<{ number: number; html_url: string }>;
}

export async function syncToGitHub(items: TodoItem[], repo: string, token: string): Promise<void> {
  console.log('');
  console.log(pc.bold(`Syncing ${items.length} item${items.length !== 1 ? 's' : ''} to GitHub Issues (${repo})...`));
  console.log('');

  let created = 0;
  let failed = 0;

  for (const item of items) {
    const title = `${item.type}: ${item.text}`;
    const body = `Found in \`${item.filePath}\` at line ${item.line}.\n\n**Type:** \`${item.type}\`\n**File:** \`${item.filePath}:${item.line}\``;

    try {
      const issue = await createIssue(repo, token, {
        title,
        body,
        labels: ['todo'],
      });
      console.log(pc.green(`  ✓ Created issue #${issue.number}: ${title}`));
      created++;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.log(pc.red(`  ✗ Failed: ${title} — ${msg}`));
      failed++;
    }
  }

  console.log('');
  console.log(`${pc.green(`${created} created`)}${failed > 0 ? `, ${pc.red(`${failed} failed`)}` : ''}.`);
  console.log('');
}
