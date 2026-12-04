// Regression test for scripts/check_fresh.sh (the PR check's stale-page step).
// Builds a throwaway git repo, makes frontend/index.html stale, and checks that the step fails
// and that the PR check summary shows the exact rebuild command. Also checks the clean case passes.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync, execFileSync } = require('child_process');

const EXPECTED_FIX =
  'npm run build && git add frontend/index.html && git commit -m "chore: rebuild frontend/index.html" && git push';
const script = path.resolve(__dirname, 'check_fresh.sh');
let failures = 0;
const fail = (msg) => { console.error('FAIL: ' + msg); failures++; };

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-fresh-'));
const git = (...args) => execFileSync('git', args, { cwd: dir, stdio: 'pipe' });
try {
  git('init', '-q');
  git('config', 'user.email', 'test@example.com');
  git('config', 'user.name', 'test');
  fs.mkdirSync(path.join(dir, 'frontend'));
  const page = path.join(dir, 'frontend', 'index.html');
  fs.writeFileSync(page, '<!doctype html><p>committed</p>\n');
  git('add', '-A');
  git('commit', '-qm', 'base');

  const run = (summary) => spawnSync('bash', [script], {
    cwd: dir, encoding: 'utf8', env: { ...process.env, GITHUB_STEP_SUMMARY: summary },
  });

  // Clean: committed page matches the build, so the step passes and writes no summary.
  const cleanSummary = path.join(dir, 'clean-summary.md');
  const clean = run(cleanSummary);
  if (clean.status !== 0) fail(`clean page should pass, exited ${clean.status}\n${clean.stdout}${clean.stderr}`);
  if (fs.existsSync(cleanSummary) && fs.readFileSync(cleanSummary, 'utf8').trim()) fail('clean page wrote a summary');

  // Stale: the rebuild produced a different page than the one committed.
  fs.writeFileSync(page, '<!doctype html><p>rebuilt from restyle sources</p>\n');
  const staleSummary = path.join(dir, 'stale-summary.md');
  const stale = run(staleSummary);
  if (stale.status !== 1) fail(`stale page should exit 1, exited ${stale.status}`);
  const summary = fs.existsSync(staleSummary) ? fs.readFileSync(staleSummary, 'utf8') : '';
  if (!summary.includes('## frontend/index.html is stale')) fail('summary is missing its heading');
  if (!summary.includes('```bash\n' + EXPECTED_FIX + '\n```')) fail(`summary does not show the exact rebuild command:\n${summary}`);
  if (!stale.stdout.includes('::error file=frontend/index.html,')) fail('log is missing the file annotation');
  if (!stale.stdout.includes('   ' + EXPECTED_FIX)) fail('log does not show the exact rebuild command');
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}

if (failures) { console.error(`check_fresh regression test: ${failures} failure(s)`); process.exit(1); }
console.log('check_fresh regression test passed (clean passes, stale fails with the exact fix command)');
