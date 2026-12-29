// Turns a fresh copy of the template into a project of its own, then deletes itself.
// Run it once with `pnpm run init`.
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';

const TEMPLATE_REPO = 'shadowgate15/sveltekit-template';
const TEMPLATE_NAME = 'sveltekit-template';

const NAMED_FILES = [
  'CLAUDE.md',
  'README.md',
  'docs/agents/issue-tracker.md',
  'src/routes/+page.svelte',
];

const LABELS: Record<string, string> = {
  'wayfinder:map': '5319e7',
  'wayfinder:research': '1d76db',
  'wayfinder:grilling': 'd93f0b',
  'wayfinder:prototype': '0e8a16',
  'wayfinder:task': 'fbca04',
  'needs-info': 'd876e3',
  'needs-triage': 'ededed',
  'ready-for-agent': '0e8a16',
  'ready-for-human': '1d76db',
};

const run = (command: string, args: string[]) =>
  execFileSync(command, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

/** The `owner/name` the `origin` remote points at. */
function originRepo(): string {
  let url: string;
  try {
    url = run('git', ['remote', 'get-url', 'origin']);
  } catch {
    throw new Error('no `origin` remote; add the GitHub repo as `origin` first');
  }
  const match = /[:/]([^/:]+\/[^/]+?)(?:\.git)?\/?$/.exec(url);
  if (!match) throw new Error(`cannot read owner/name from the origin remote: ${url}`);
  return match[1];
}

function renameProject(repo: string) {
  const name = repo.split('/')[1];
  for (const file of NAMED_FILES) {
    const text = readFileSync(file, 'utf8')
      .replace(/<!-- template:start -->[\s\S]*<!-- template:end -->\n\n/, '')
      .replaceAll(TEMPLATE_REPO, () => repo)
      .replaceAll(TEMPLATE_NAME, () => name);
    writeFileSync(file, text);
  }

  const manifest = JSON.parse(readFileSync('package.json', 'utf8')) as {
    name: string;
    scripts: Record<string, string>;
  };
  manifest.name = name.toLowerCase();
  delete manifest.scripts.init;
  writeFileSync('package.json', `${JSON.stringify(manifest, null, 2)}\n`);
}

function createLabels(repo: string) {
  try {
    const listed = run('gh', ['label', 'list', '--repo', repo, '--limit', '200', '--json', 'name']);
    const existing = new Set((JSON.parse(listed) as { name: string }[]).map(({ name }) => name));
    for (const [label, color] of Object.entries(LABELS)) {
      if (existing.has(label)) continue;
      run('gh', ['label', 'create', label, '--repo', repo, '--color', color]);
      console.log(`init: created label ${label}`);
    }
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    const commands = Object.entries(LABELS).map(
      ([label, color]) => `  gh label create ${label} --repo ${repo} --color ${color} --force`,
    );
    console.warn(`init: could not create every issue label: ${reason}`);
    console.warn(`init: create them by hand with:\n${commands.join('\n')}`);
  }
}

try {
  const repo = originRepo();
  if (repo === TEMPLATE_REPO) throw new Error('this is the template itself, not a copy of it');
  renameProject(repo);
  createLabels(repo);
  rmSync('LICENSE', { force: true });
  rmSync('scripts/init.ts');
  console.log(`init: this is now ${repo}. Review the changes, commit them, and fill in the TODO`);
  console.log('init: in CLAUDE.md.');
} catch (error) {
  console.error(`init: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
