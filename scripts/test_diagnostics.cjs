// Regression tests for the machine-readable build diagnostics (scripts/diagnostics.cjs, wired into
// build.cjs via --diagnostics=gnu|json|github or GP_DIAGNOSTICS). Unit cases pin each format exactly;
// end-to-end cases break real sources in a throwaway copy of the repo and check that stdout holds only
// diagnostics pointing at the exact source file, line and column of the bad character.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const D = require('./diagnostics.cjs');

const root = path.resolve(__dirname, '..');
let failures = 0;
const fail = (name, msg) => { console.error(`FAIL [${name}]: ${msg}`); failures++; };
const eq = (name, what, got, want) => {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g !== w) fail(name, `${what}: expected ${w}, got ${g}`);
};
// What editors parse. VS Code's $gcc problem matcher, and the file:line:col: form vim's default
// errorformat and Emacs compilation-mode read.
const GCC = /^(.*?):(\d+):(\d*):?\s+(?:fatal\s+)?(warning|error|note):\s+(.*)$/;
const STRICT = /^([^:\s][^:]*):(\d+):(\d+): (error|note): (.+)$/;

// 1. Picking the format.
{
  const n = 'parseMode';
  eq(n, 'off by default', D.parseMode([], {}), { format: null });
  eq(n, '--diagnostics=json', D.parseMode(['--diagnostics=json'], {}), { format: 'json' });
  eq(n, '--diagnostics github', D.parseMode(['--diagnostics', 'github'], {}), { format: 'github' });
  eq(n, 'bare flag means gnu', D.parseMode(['--diagnostics'], {}), { format: 'gnu' });
  eq(n, 'bare flag before another flag', D.parseMode(['--diagnostics', '--x'], {}), { format: 'gnu' });
  eq(n, 'env', D.parseMode([], { GP_DIAGNOSTICS: 'JSON' }), { format: 'json' });
  eq(n, 'flag beats env', D.parseMode(['--diagnostics=gnu'], { GP_DIAGNOSTICS: 'json' }), { format: 'gnu' });
  eq(n, 'off', D.parseMode(['--diagnostics=off'], { GP_DIAGNOSTICS: 'json' }), { format: null });
  const bad = D.parseMode(['--diagnostics=xml'], {});
  if (!bad.error || !bad.error.includes('gnu, json, github')) fail(n, `unknown format should list the valid ones, got ${JSON.stringify(bad)}`);
}

// 2. Building diagnostics from page syntax failures: 1-based positions in the source, the page position
//    kept alongside, injections carry their replacement's start line, untraceable code stays on the page.
const failure = (line, column, code) => ({ script: 1, scriptLine: 1, line, column, message: "Unexpected token ';'", code });
{
  const n = 'syntaxDiagnostics';
  const sources = { 'restyle/views.js': 'function a(){\n    const x = ;\n}' };
  const page = '<script>\nfunction a(){\nconst x = ;\n}';
  const [d] = D.syntaxDiagnostics([failure(3, 'const x = ;'.indexOf(';'))], sources, 'frontend/index.html', page);
  eq(n, 'source position', [d.file, d.line, d.column, d.endLine, d.endColumn], ['restyle/views.js', 2, 15, 2, 16]);
  eq(n, 'page position', d.page, { file: 'frontend/index.html', line: 3, column: 11 });
  eq(n, 'fields', [d.severity, d.code, d.source, d.message], ['error', 'js-syntax', 'source', "Unexpected token ';'"]);
  eq(n, 'source character', sources[d.file].split('\n')[d.line - 1][d.column - 1], ';');

  const py = "import sys\nrep('a();b();',\n    'a();bad(;b();')";
  const inj = { 'restyle/original-index.html': 'go();a();b();', 'restyle/patch.py': py };
  const line = 'go();a();bad(;b();';
  const [di] = D.syntaxDiagnostics([failure(1, line.indexOf('(;') + 1)], inj, 'frontend/index.html', line);
  eq(n, 'mid-line injection', [di.file, di.line, di.source, di.statementLine], ['restyle/patch.py', 3, 'injection', 2]);
  eq(n, 'injection character', py.split('\n')[di.line - 1][di.column - 1], ';');

  const dup = { 'restyle/views.js': 'return go(;', 'restyle/fixes.js': 'return go(;' };
  const [dd] = D.syntaxDiagnostics([failure(1, 10)], dup, 'frontend/index.html', 'return go(;');
  eq(n, 'ambiguous match lists the other file as related', [dd.file, dd.related.map((r) => [r.file, r.line, r.column])], ['restyle/views.js', [['restyle/fixes.js', 1, 11]]]);

  const [du] = D.syntaxDiagnostics([failure(7, 4)], { 'restyle/views.js': 'var a;' }, 'frontend/index.html', '\n\n\n\n\n\nnothing ( like it');
  eq(n, 'untraceable stays on the page', [du.file, du.line, du.column, du.source], ['frontend/index.html', 7, 5, null]);
  const [dn] = D.syntaxDiagnostics([failure(2, null)], sources, 'frontend/index.html', page.replace('const x = ;', '    const x = ;').split('\n').slice(1).join('\n'));
  eq(n, 'no column', [dn.line, dn.column, dn.endColumn], [2, null, null]);
}

// 3. gnu: exact text, readable by the editor regexes, notes for related matches, no column when unknown.
{
  const n = 'gnu';
  const d = { file: 'restyle/views.js', line: 121, column: 29, severity: 'error', code: 'js-syntax', message: "Unexpected token ';'", source: 'source',
    page: { file: 'frontend/index.html', line: 2245, column: 29 }, related: [{ file: 'restyle/fixes.js', line: 9, column: 3, message: 'also matches this source line' }] };
  const text = D.formatGnu([d, { ...D.buildDiagnostic({ file: 'restyle/patch.py', code: 'patch-failed', message: 'restyle/patch.py failed:\nValueError: boom' }) }]);
  eq(n, 'text', text.split('\n'), [
    "restyle/views.js:121:29: error: Unexpected token ';' [js-syntax; built page frontend/index.html:2245:29]",
    'restyle/fixes.js:9:3: note: also matches this source line',
    'restyle/patch.py: error: restyle/patch.py failed: ValueError: boom [patch-failed]',
  ]);
  const m = text.split('\n')[0].match(GCC);
  eq(n, '$gcc matcher fields', m && m.slice(1, 5), ['restyle/views.js', '121', '29', 'error']);
  if (!STRICT.test(text.split('\n')[1])) fail(n, 'note line should be file:line:col: note: ...');
  const inj = { ...d, source: 'injection', statementLine: 117, related: [] };
  if (!D.formatGnu([inj]).includes('replacement starts on line 117')) fail(n, 'injection should name the replacement start');
  eq(n, 'no diagnostics, no output', D.formatGnu([]), '');
}

// 4. json: one parseable line, stable fields, ok on success.
{
  const n = 'json';
  eq(n, 'success', JSON.parse(D.formatJson([])), { version: 1, ok: true, diagnostics: [] });
  const d = D.buildDiagnostic({ file: 'frontend/index.html', code: 'page-missing', message: 'gone' });
  const text = D.formatJson([d]);
  if (text.includes('\n')) fail(n, 'json should be a single line');
  const o = JSON.parse(text);
  eq(n, 'failure', [o.ok, o.diagnostics.length, Object.keys(o.diagnostics[0]).sort()],
    [false, 1, ['code', 'column', 'endColumn', 'endLine', 'file', 'line', 'message', 'page', 'related', 'severity', 'source']]);
}

// 5. github: workflow-command escaping for data and properties.
{
  const n = 'github';
  const d = { file: 'restyle/a,b:c.js', line: 3, column: 7, severity: 'error', code: 'js-syntax', message: '100% broken\nsecond line', source: 'source',
    page: { file: 'frontend/index.html', line: 9, column: 7 }, related: [] };
  eq(n, 'escaped', D.formatGithub([d]),
    '::error file=restyle/a%2Cb%3Ac.js,line=3,col=7,title=JavaScript syntax error::100%25 broken%0Asecond line (built page frontend/index.html:9:7)');
  eq(n, 'no line or column', D.formatGithub([D.buildDiagnostic({ file: 'restyle/patch.py', code: 'patch-failed', message: 'x' })]),
    '::error file=restyle/patch.py,title=Build failed::x');
}

// 6. Python tracebacks: the innermost patch.py frame and the exception line.
{
  const n = 'pythonTraceback';
  const tb = 'Traceback (most recent call last):\n  File "/x/restyle/patch.py", line 12, in <module>\n    go()\n  File "/x/restyle/patch.py", line 40, in go\n    raise ValueError("boom")\nValueError: boom\n';
  eq(n, 'parsed', D.pythonTraceback(tb), { line: 40, message: 'ValueError: boom' });
  eq(n, 'empty', D.pythonTraceback(''), { line: null, message: 'restyle/patch.py failed' });
}

// 7. End to end on a throwaway copy of the repo.
const hasPython = spawnSync('python3', ['--version']).status === 0;
const env = { ...process.env };
delete env.GP_DIAGNOSTICS;
function withRepo(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'diag-'));
  try {
    const skip = new Set(['.git', 'node_modules', 'dist']);
    fs.cpSync(root, dir, { recursive: true, filter: (src) => !skip.has(path.basename(src)) });
    fn(dir);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
const build = (dir, args, extraEnv = {}) => spawnSync(process.execPath, ['build.cjs', ...args], { cwd: dir, encoding: 'utf8', env: { ...env, ...extraEnv } });
const edit = (dir, rel, fn) => { const f = path.join(dir, rel); const lines = fs.readFileSync(f, 'utf8').split('\n'); const r = fn(lines); fs.writeFileSync(f, lines.join('\n')); return r; };
const beforeWrite = (lines) => lines.findIndex((l) => l.startsWith('Path(sys.argv[2]).write_text'));
const srcChar = (dir, d) => (fs.readFileSync(path.join(dir, d.file), 'utf8').split('\n')[d.line - 1] || '')[d.column - 1];
const pageChar = (dir, d) => (fs.readFileSync(path.join(dir, d.page.file), 'utf8').split('\n')[d.page.line - 1] || '')[d.page.column - 1];

if (!hasPython) {
  console.log('test_diagnostics: python3 not found, skipping the end-to-end build cases');
} else {
  withRepo((dir) => {
    // a) Clean build: json reports ok, gnu and github print nothing, unknown formats exit 2.
    let r = build(dir, ['--diagnostics=json']);
    eq('e2e clean', 'json exit', r.status, 0);
    eq('e2e clean', 'json stdout', r.stdout, '{"version":1,"ok":true,"diagnostics":[]}\n');
    if (!r.stderr.includes('Prepared production build')) fail('e2e clean', 'build log should move to stderr');
    r = build(dir, ['--diagnostics=gnu']);
    eq('e2e clean', 'gnu stdout', [r.status, r.stdout], [0, '']);
    r = build(dir, ['--diagnostics=xml']);
    eq('e2e clean', 'unknown format exit', r.status, 2);
    if (!r.stderr.includes('Use one of: gnu, json, github')) fail('e2e clean', 'unknown format should say which formats exist');
    r = build(dir, []);
    if (!r.stdout.includes('Prepared production build')) fail('e2e clean', 'without diagnostics the build log stays on stdout');
  });

  withRepo((dir) => {
    // b) Broken restyle/views.js line, gnu: stdout is exactly one editor-readable line at the bad character.
    edit(dir, 'restyle/views.js', (l) => l.splice(120, 0, 'const __diag_views__ = ;'));
    const r = build(dir, ['--diagnostics=gnu']);
    const n = 'e2e gnu views.js';
    eq(n, 'exit', r.status, 1);
    if (fs.existsSync(path.join(dir, 'dist'))) fail(n, 'dist/ was created for a broken page');
    const lines = r.stdout.trim().split('\n');
    eq(n, 'one diagnostic line', lines.length, 1);
    const m = lines[0].match(STRICT);
    if (!m) fail(n, `not file:line:col: error: form: ${lines[0]}`);
    else {
      eq(n, 'position', [m[1], m[2], m[3], m[4]], ['restyle/views.js', '121', String('const __diag_views__ = ;'.indexOf(';') + 1), 'error']);
      if (!/built page frontend\/index\.html:\d+:\d+/.test(m[5])) fail(n, 'should name the built-page position too');
    }
    if (!r.stderr.includes('BUILD FAILED') || r.stdout.includes('BUILD FAILED')) fail(n, 'the human report belongs on stderr only');
  });

  withRepo((dir) => {
    // c) Injection spliced into the middle of a real base line, json: file, line and column land on the
    //    bad character in patch.py, and the page position on the same character in the built page.
    const marker = '__diag_mid__(;';
    const at = edit(dir, 'restyle/patch.py', (l) => { const i = beforeWrite(l); l.splice(i, 0, `rep('function render(){syncOff();', 'function render(){syncOff();${marker}')`); return i + 1; });
    const r = build(dir, ['--diagnostics=json']);
    const n = 'e2e json mid-line injection';
    eq(n, 'exit', r.status, 1);
    let o = null;
    try { o = JSON.parse(r.stdout); } catch (e) { fail(n, `stdout is not JSON: ${r.stdout.slice(0, 300)}`); }
    if (o) {
      eq(n, 'ok', o.ok, false);
      const d = o.diagnostics[0] || {};
      eq(n, 'source', [d.file, d.line, d.source, d.code, d.severity], ['restyle/patch.py', at, 'injection', 'js-syntax', 'error']);
      eq(n, 'source column is the bad ;', srcChar(dir, d), ';');
      eq(n, 'exact source column', d.column, fs.readFileSync(path.join(dir, 'restyle/patch.py'), 'utf8').split('\n')[at - 1].indexOf(marker) + marker.length);
      eq(n, 'page column is the bad ;', d.page && pageChar(dir, d), ';');
      eq(n, 'end column', d.endColumn, d.column + 1);
    }
  });

  withRepo((dir) => {
    // d) Broken restyle/fixes.js through GP_DIAGNOSTICS=github: an annotation on the exact source line and column.
    edit(dir, 'restyle/fixes.js', (l) => l.splice(200, 0, 'const __diag_fixes__ = ;'));
    const r = build(dir, [], { GP_DIAGNOSTICS: 'github' });
    const n = 'e2e github fixes.js';
    eq(n, 'exit', r.status, 1);
    const col = 'const __diag_fixes__ = ;'.indexOf(';') + 1;
    const want = `::error file=restyle/fixes.js,line=201,col=${col},title=JavaScript syntax error::Unexpected token ';' (built page frontend/index.html:`;
    if (!r.stdout.startsWith(want)) fail(n, `expected stdout to start with ${want}\ngot ${r.stdout.slice(0, 300)}`);
    eq(n, 'one annotation', r.stdout.trim().split('\n').length, 1);
  });

  withRepo((dir) => {
    // e) restyle/patch.py itself crashes: the diagnostic points at the line that raised.
    const at = edit(dir, 'restyle/patch.py', (l) => { const i = beforeWrite(l); l.splice(i, 0, 'raise ValueError("diag boom")'); return i + 1; });
    const r = build(dir, ['--diagnostics=gnu']);
    const n = 'e2e patch.py crash';
    eq(n, 'exit', r.status, 1);
    eq(n, 'stdout', r.stdout, `restyle/patch.py:${at}: error: restyle/patch.py failed: ValueError: diag boom [patch-failed]\n`);
    if (!r.stderr.includes('Traceback')) fail(n, 'the Python traceback should still reach stderr');
  });
}

if (failures) { console.error(`diagnostics regression tests: ${failures} failure(s)`); process.exit(1); }
console.log('diagnostics regression tests passed (format selection; gnu, json, github output and escaping; source/page positions, injections, related matches, untraceable code; tracebacks; end-to-end: clean, views.js gnu, mid-line injection json, fixes.js github, patch.py crash)');
