// One build for Vercel, the GitHub Action and the preview.
// restyle/patch.py stitches the sources, restyle/slim.js strips comments/whitespace (AST-verified),
// the result is written to frontend/index.html, then dist/ is assembled from it plus frontend/public.
//
// `node build.cjs --diagnostics=gnu|json|github` (or GP_DIAGNOSTICS=...) prints build errors to stdout
// as file:line:column diagnostics for editors and CI; everything else goes to stderr. See
// scripts/diagnostics.cjs.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');

const cwd = process.cwd();
const isFrontendDir = fs.existsSync(path.join(cwd, 'index.html')) && fs.existsSync(path.join(cwd, 'public'));
const repoRoot = isFrontendDir ? path.resolve(cwd, '..') : cwd;
const frontendDir = path.join(repoRoot, 'frontend');
const restyleDir = path.join(repoRoot, 'restyle');
const page = path.join(frontendDir, 'index.html');

const diag = require(path.join(repoRoot, 'scripts', 'diagnostics.cjs'));
const mode = diag.parseMode(process.argv.slice(2), process.env);
if (mode.error) { console.error(mode.error); process.exit(2); }
const format = mode.format;
// In diagnostics mode stdout carries only the diagnostics.
if (format) console.log = (...a) => console.error(...a);
const childStdio = format ? ['ignore', 2, 2] : 'inherit';
const emit = (diags) => {
  if (!format) return;
  const text = diag.formatDiagnostics(format, diags);
  if (text) fs.writeSync(1, text + '\n');
};
const fail = (diags, ...lines) => { for (const l of lines) console.error(l); emit(diags); process.exit(1); };

// Only a missing python3 may fall back to the committed page. Any other failure stops the build, so a
// broken patch can never deploy a stale page while still reporting success.
const tmp = path.join(os.tmpdir(), 'gp-build.html');
let built = false;
{
  // stderr is captured (and passed through) so a Python traceback can become a diagnostic.
  const r = spawnSync('python3', ['patch.py', 'original-index.html', tmp], { cwd: restyleDir, stdio: format ? ['ignore', 2, 'pipe'] : 'inherit', encoding: 'utf8' });
  if (r.stderr) process.stderr.write(r.stderr);
  if (r.error && r.error.code === 'ENOENT') {
    console.log('python3 not available, serving the committed frontend/index.html');
  } else if (r.error || r.status !== 0) {
    const tb = diag.pythonTraceback(r.stderr);
    fail([diag.buildDiagnostic({ file: 'restyle/patch.py', line: tb.line, code: 'patch-failed', message: `restyle/patch.py failed: ${tb.message}` })],
      'BUILD FAILED: restyle/patch.py reported an error (see above). Nothing was deployed.');
  } else {
    built = true;
  }
}
if (built) {
  try {
    execFileSync(process.execPath, ['--expose-internals', 'slim.js', tmp, page], { cwd: restyleDir, stdio: childStdio });
  } catch (err) {
    console.log('slim.js unavailable, using the unslimmed build');
    fs.copyFileSync(tmp, page);
  }
}
if (!fs.existsSync(page) || fs.statSync(page).size < 400000) {
  fail([diag.buildDiagnostic({ file: 'frontend/index.html', code: 'page-missing', message: 'frontend/index.html is missing or too small to be the app.' })],
    'BUILD FAILED: frontend/index.html is missing or too small to be the app.');
}

// Syntax-check every inline script in the built page. slim.js falls back to the unslimmed page when
// it can't parse it, so without this a syntax error in a restyle/ source would still "build".
{
  const { checkPageScripts, loadSources, formatFailures } = require(path.join(repoRoot, 'scripts', 'page_syntax.cjs'));
  const html = fs.readFileSync(page, 'utf8');
  const failures = checkPageScripts(html);
  if (failures.length) {
    let sources = null;
    try { sources = loadSources(restyleDir); } catch (e) { /* report without attribution */ }
    fail(diag.syntaxDiagnostics(failures, sources, 'frontend/index.html', html), formatFailures(failures, sources, 'frontend/index.html', html));
  }
}

const dist = path.join(cwd, 'dist');
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });
fs.copyFileSync(page, path.join(dist, 'index.html'));
fs.copyFileSync(page, path.join(dist, 'globetrotter-passport-index.html'));
const publicDir = path.join(frontendDir, 'public');
for (const file of fs.readdirSync(publicDir)) {
  const src = path.join(publicDir, file);
  if (fs.statSync(src).isFile()) fs.copyFileSync(src, path.join(dist, file));
}
console.log(`Prepared production build in ${dist} (${fs.readdirSync(dist).length} files)`);
emit([]);
