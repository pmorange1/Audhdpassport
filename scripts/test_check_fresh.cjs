// Regression tests for scripts/check_fresh.sh, the PR check's "page is up to date" step.
// Each case builds a throwaway repo, breaks one thing, and checks that the step fails and that the
// log, the PR annotation and the PR check summary all name the exact fix. The clean case must pass.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync, execFileSync } = require('child_process');

const script = path.resolve(__dirname, 'check_fresh.sh');
const PAGE = 'frontend/index.html';
const COMMITTED = '<!doctype html><p>committed</p>\n';
const REBUILT = '<!doctype html><p>rebuilt from restyle sources</p>\n';
const FIX = {
  stale: 'npm run build && git add frontend/index.html && git commit -m "chore: rebuild frontend/index.html" && git push',
  build: 'npm run build',
  untracked: 'npm run build && git add frontend/index.html && git commit -m "chore: add built frontend/index.html" && git push',
  missingPage: 'git checkout -- frontend/index.html && npm run build',
  noGit: 'git clone https://github.com/pmorange1/Audhdpassport.git && cd Audhdpassport && bash scripts/check_fresh.sh',
};
FIX.missingFiles = (list) => `git fetch origin && git checkout origin/main -- ${list} && ${FIX.stale}`;

// Fake builds: write a page like build.cjs does, or fail the way a broken patch.py does.
const writePage = (html) => `node -e "require('fs').writeFileSync('${PAGE}', ${JSON.stringify(html).replace(/"/g, "'")})"`;
const BUILD_SAME = writePage(COMMITTED);
const BUILD_CHANGED = writePage(REBUILT);
const BUILD_BROKEN = `echo "SyntaxError: Unexpected token in restyle/views.js:42" >&2; exit 1`;

let failures = 0;
const fail = (name, msg) => { console.error(`FAIL [${name}]: ${msg}`); failures++; };

function makeRepo({ git = true, commitPage = true, skip = [] } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-fresh-'));
  const files = { 'build.cjs': '// build', 'restyle/patch.py': '# patch', 'restyle/original-index.html': '<html>' };
  for (const [f, body] of Object.entries(files)) {
    if (skip.includes(f)) continue;
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    fs.writeFileSync(path.join(dir, f), body);
  }
  fs.mkdirSync(path.join(dir, 'frontend'), { recursive: true });
  fs.writeFileSync(path.join(dir, PAGE), COMMITTED);
  if (git) {
    const g = (...a) => execFileSync('git', a, { cwd: dir, stdio: 'pipe' });
    g('init', '-q');
    g('config', 'user.email', 'test@example.com');
    g('config', 'user.name', 'test');
    g('add', '-A');
    if (!commitPage) g('rm', '-q', '--cached', PAGE);
    g('commit', '-qm', 'base');
  }
  return dir;
}

function run(dir, build) {
  const summary = path.join(os.tmpdir(), `check-fresh-summary-${process.pid}-${Math.random().toString(36).slice(2)}.md`);
  const env = { ...process.env, GITHUB_STEP_SUMMARY: summary, CHECK_FRESH_BUILD: build };
  delete env.GP_DIAGNOSTICS; // keep deliberately broken builds from emitting CI annotations
  // Keep a no-git case from finding an enclosing repo (the os tmpdir is never inside one in CI).
  env.GIT_CEILING_DIRECTORIES = path.dirname(dir);
  const r = spawnSync('bash', [script], { cwd: dir, encoding: 'utf8', env });
  const text = fs.existsSync(summary) ? fs.readFileSync(summary, 'utf8') : '';
  fs.rmSync(summary, { force: true });
  return { status: r.status, log: (r.stdout || '') + (r.stderr || ''), summary: text };
}

function expectFailure(name, result, { title, fix, logIncludes = [] }) {
  if (result.status !== 1) fail(name, `should exit 1, exited ${result.status}\n${result.log}`);
  if (!result.summary.includes(`## ${title}`)) fail(name, `summary is missing heading "## ${title}":\n${result.summary}`);
  if (!result.summary.includes('```bash\n' + fix + '\n```')) fail(name, `summary does not show the exact fix:\n  ${fix}\ngot:\n${result.summary}`);
  if (!result.log.includes(`::error file=${PAGE},title=${title}::`)) fail(name, 'log is missing the PR annotation');
  if (!result.log.includes('   ' + fix)) fail(name, 'log does not show the exact fix');
  for (const s of logIncludes) if (!result.log.includes(s)) fail(name, `log is missing "${s}"`);
}

const cases = [
  ['up to date', () => {
    const r = run(makeRepo(), BUILD_SAME);
    if (r.status !== 0) fail('up to date', `should pass, exited ${r.status}\n${r.log}`);
    if (r.summary.trim()) fail('up to date', 'wrote a summary on success');
    if (!r.log.includes(`${PAGE} is up to date.`)) fail('up to date', 'log is missing the success line');
  }],
  ['stale page', () => expectFailure('stale page', run(makeRepo(), BUILD_CHANGED),
    { title: `${PAGE} is stale`, fix: FIX.stale, logIncludes: ['1 file changed'] })],
  ['rebuild fails', () => expectFailure('rebuild fails', run(makeRepo(), BUILD_BROKEN),
    { title: 'Rebuild failed', fix: FIX.build, logIncludes: ['SyntaxError: Unexpected token in restyle/views.js:42', 'was not compared'] })],
  ['rebuild deletes page', () => expectFailure('rebuild deletes page', run(makeRepo(), `rm ${PAGE}`),
    { title: `${PAGE} is missing`, fix: FIX.missingPage })],
  ['page not committed', () => expectFailure('page not committed', run(makeRepo({ commitPage: false }), BUILD_SAME),
    { title: `${PAGE} is not committed`, fix: FIX.untracked })],
  ['missing patch.py', () => expectFailure('missing patch.py', run(makeRepo({ skip: ['restyle/patch.py'] }), BUILD_SAME),
    { title: 'Missing build files: restyle/patch.py', fix: FIX.missingFiles('restyle/patch.py') })],
  ['missing several build files', () => {
    const list = 'build.cjs restyle/original-index.html';
    expectFailure('missing several build files', run(makeRepo({ skip: ['build.cjs', 'restyle/original-index.html'] }), BUILD_SAME),
      { title: `Missing build files: ${list}`, fix: FIX.missingFiles(list) });
  }],
  ['not a git checkout', () => expectFailure('not a git checkout', run(makeRepo({ git: false }), BUILD_SAME),
    { title: 'Not a git checkout', fix: FIX.noGit, logIncludes: ['actions/checkout'] })],
];

const dirsBefore = new Set(fs.readdirSync(os.tmpdir()).filter((d) => d.startsWith('check-fresh-')));
for (const [, fn] of cases) fn();
for (const d of fs.readdirSync(os.tmpdir())) {
  if (d.startsWith('check-fresh-') && !dirsBefore.has(d)) fs.rmSync(path.join(os.tmpdir(), d), { recursive: true, force: true });
}

if (failures) { console.error(`check_fresh regression tests: ${failures} failure(s)`); process.exit(1); }
console.log(`check_fresh regression tests passed (${cases.length} cases: clean, stale, rebuild failure, missing page, uncommitted page, missing build files, no git)`);
