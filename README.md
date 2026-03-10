# code-todo-github-sync

CLI tool to scan source code for TODO, FIXME, HACK, and NOTE comments and print a report or sync them as GitHub Issues.

## Usage

```bash
# Print all TODOs found in the project
npx code-todo-github-sync ./src

# Output as JSON
npx code-todo-github-sync ./src --json

# Sync to GitHub Issues (requires GITHUB_TOKEN)
export GITHUB_TOKEN=your_token
npx code-todo-github-sync ./src --sync --repo owner/repo-name
```

## Sample output

```
Found 5 TODOs:

src/api/auth.ts
  :  23  TODO    Add rate limiting
  :  45  FIXME   This breaks on empty tokens

src/utils/format.ts
  :  12  TODO    Handle timezone conversion

src/db/queries.ts
  :  67  FIXME   N+1 query problem here

Run with --sync --repo owner/repo to create GitHub Issues.
```

## Options

| Flag | Description |
|------|-------------|
| `--json` | Output results as JSON |
| `--sync` | Sync TODOs to GitHub Issues |
| `--repo <owner/repo>` | GitHub repo to create issues in |

## Detected comment types

- `TODO` — something to implement
- `FIXME` — known bug or broken behavior
- `HACK` — workaround that should be cleaned up
- `NOTE` — important note for future developers

## GitHub sync

When using `--sync`, each TODO is created as a GitHub Issue with:
- Title: `TODO: Add rate limiting`
- Body: file path and line number
- Label: `todo`

Requires `GITHUB_TOKEN` environment variable with `repo` scope.

## Local development

```bash
git clone https://github.com/khadatkarrohit/code-todo-github-sync
cd code-todo-github-sync
npm install
node --import tsx/esm src/index.ts ./src
npm test
```
