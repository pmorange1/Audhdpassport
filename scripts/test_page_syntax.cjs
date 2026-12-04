// Regression tests for the built-page syntax check (scripts/page_syntax.cjs, run by build.cjs).
// Unit cases pin the exact line numbers on small pages; the end-to-end case breaks a real restyle/
// source in a throwaway copy of the repo and checks that `node build.cjs` fails, points at the right
// line of frontend/index.html, and says how to fix it.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { checkPageScripts, formatFailures } = require('./page_syntax.cjs');

const root = path.resolve(__dirname, '..');
let failures = 0;
const fail = (name, msg) => { console.error(`FAIL [${name}]: ${msg}`); failures++; };
const eq = (name, what, got, want) => { if (got !== want) fail(name, `${what}: expected ${JSON.stringify(want)}, got ${JSON.stringify(got)}`); };

// 1. A valid page passes. JSON data blocks and external scripts are not parsed as JavaScript.
{
  const html = [
    '<!doctype html><html><head>',            // 1
    '<script src="/sw.js"></script>',          // 2
    '<script type="application/json">{ not: js, </script>', // 3
    '<script>',                                // 4
    'const a = 1;',                            // 5
    '</script>',                               // 6
    '<script type="text/javascript">let b = 2;</script>', // 7
    '</head></html>',
  ].join('\n');
  const r = checkPageScripts(html);
  eq('valid page', 'failure count', r.length, 0);
}

// 2. Malformed code in the second script: exact page line, script number, start line, code and message.
{
  const html = [
    '<!doctype html><html><body>',  // 1
    '<script>',                     // 2
    'const ok = true;',             // 3
    '</script>',                    // 4
    '<p>between</p>',               // 5
    '<script>',                     // 6  (code starts on this line, right after the tag)
    'const fine = 1;',              // 7
    'const broken = ;',             // 8  <- error
    'const after = 3;',             // 9
    '</script>',
    '</body></html>',
  ].join('\n');
  const r = checkPageScripts(html);
  eq('second script', 'failure count', r.length, 1);
  if (r[0]) {
    eq('second script', 'script number', r[0].script, 2);
    eq('second script', 'script start line', r[0].scriptLine, 6);
    eq('second script', 'error line', r[0].line, 8);
    eq('second script', 'code', r[0].code, 'const broken = ;');
    if (!/Unexpected token/.test(r[0].message)) fail('second script', `message should name the bad token, got "${r[0].message}"`);
    const text = formatFailures(r);
    for (const s of [
      'BUILD FAILED',
      'frontend/index.html line 8 (inline script #2, which starts on line 6)',
      '> const broken = ;',
      'node scripts/syntax.cjs',
      'npm run build',
    ]) if (!text.includes(s)) fail('second script', `message is missing "${s}":\n${text}`);
  }
}

// 3. Error on the same line as the opening tag, and two broken scripts reported together.
{
  const html = [
    '<html>',                                   // 1
    '<script>function ( {}</script>',           // 2 <- error, same line as tag
    '<script>',                                 // 3
    'if (x {',                                  // 4 <- error
    '</script>',
  ].join('\n');
  const r = checkPageScripts(html);
  eq('inline + multiple', 'failure count', r.length, 2);
  if (r.length === 2) {
    eq('inline + multiple', 'first error line', r[0].line, 2);
    eq('inline + multiple', 'second error line', r[1].line, 4);
    if (!formatFailures(r).includes('2 JavaScript syntax errors')) fail('inline + multiple', 'summary should count both errors');
  }
}

// 4. End to end: a malformed restyle/ source makes the real build fail at the right page line.
const hasPython = spawnSync('python3', ['--version']).status === 0;
if (!hasPython) {
  console.log('test_page_syntax: python3 not found, skipping the end-to-end build case');
} else {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'page-syntax-'));
  try {
    const skip = new Set(['.git', 'node_modules', 'dist']);
    fs.cpSync(root, dir, { recursive: true, filter: (src) => !skip.has(path.basename(src)) });
    const marker = 'const __gp_build_regression_marker__ = ;';
    fs.appendFileSync(path.join(dir, 'restyle', 'views.js'), `\n${marker}\n`);
    const r = spawnSync(process.execPath, ['build.cjs'], { cwd: dir, encoding: 'utf8' });
    const out = (r.stdout || '') + (r.stderr || '');
    const name = 'end-to-end build';
    if (r.status !== 1) fail(name, `build should exit 1, exited ${r.status}\n${out.slice(-2000)}`);
    if (out.includes('Prepared production build')) fail(name, 'build still prepared dist/');
    if (fs.existsSync(path.join(dir, 'dist'))) fail(name, 'dist/ was created for a broken page');
    const m = out.match(/frontend\/index\.html line (\d+) \(inline script #(\d+), which starts on line (\d+)\): (.+)/);
    if (!m) {
      fail(name, `build output does not name the page line:\n${out.slice(-2000)}`);
    } else {
      const pageLines = fs.readFileSync(path.join(dir, 'frontend', 'index.html'), 'utf8').split('\n');
      eq(name, 'reported line holds the malformed code', (pageLines[Number(m[1]) - 1] || '').trim(), marker);
      if (Number(m[3]) > Number(m[1])) fail(name, 'script start line is after the error line');
      if (!/Unexpected token/.test(m[4])) fail(name, `message should name the bad token, got "${m[4]}"`);
    }
    for (const s of [`> ${marker}`, 'node scripts/syntax.cjs', 'npm run build', 'nothing was deployed']) {
      if (!out.includes(s)) fail(name, `build output is missing "${s}"`);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

if (failures) { console.error(`page syntax regression tests: ${failures} failure(s)`); process.exit(1); }
console.log('page syntax regression tests passed (valid page, exact error lines, multiple errors, end-to-end broken build)');
