// Regression tests for the built-page syntax check (scripts/page_syntax.cjs, run by build.cjs).
// Unit cases pin the exact line numbers on small pages; the end-to-end case breaks a real restyle/
// source in a throwaway copy of the repo and checks that `node build.cjs` fails, points at the right
// line of frontend/index.html, and says how to fix it.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { checkPageScripts, attributeLine, formatFailures } = require('./page_syntax.cjs');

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

// 3b. The bad token's column is reported in page coordinates, including on a <script> tag's own line.
{
  const tagLine = '<p>x</p><script>let ok = 1; let bad = ;</script>';
  const r1 = checkPageScripts(tagLine);
  eq('column on tag line', 'column', r1[0] && r1[0].column, tagLine.lastIndexOf(';', tagLine.indexOf('</script>')));
  const r2 = checkPageScripts('<script>\nlet a = 1;\n  let b = ;\n</script>');
  eq('column on later line', 'column', r2[0] && r2[0].column, '  let b = ;'.indexOf(';'));
}

// 4. Source attribution on small, hand-built sources.
{
  const page = (...lines) => lines;
  // a) A line unique to one module.
  {
    const sources = { 'restyle/views.js': 'function a(){\n  const x = ;\n}', 'restyle/fixes.js': 'var y=1;' };
    const r = attributeLine(page('<script>', 'function a(){', '  const x = ;', '}'), 3, sources);
    eq('attr unique', 'file', r && r.file, 'restyle/views.js');
    eq('attr unique', 'line', r && r.line, 2);
    eq('attr unique', 'kind', r && r.kind, 'source');
  }
  // b) The same line in two modules: the neighbouring lines decide.
  {
    const sources = {
      'restyle/views.js': 'function v(){\nreturn go(;\n}\nvar v1;',
      'restyle/fixes.js': 'var f0;\nfunction f(){\nreturn go(;\n}\nvar f1;',
    };
    const r = attributeLine(page('x', 'function f(){', 'return go(;', '}', 'var f1;'), 3, sources);
    eq('attr duplicate', 'file', r && r.file, 'restyle/fixes.js');
    eq('attr duplicate', 'line', r && r.line, 3);
    eq('attr duplicate', 'no alternatives', r && r.alternatives.length, 0);
  }
  // c) A single-quoted patch.py injection with \n and \' escapes, spliced onto the start of a base line.
  {
    const sources = {
      'restyle/original-index.html': '<script>\nfunction render(){syncOff();applyCustom();var t=1;\n</script>',
      'restyle/patch.py': "import sys\nrep('function render(){syncOff();',\n    'function render(){syncOff();\\nsay(\\'hi\\', ;')\nprint('ok')",
    };
    const line = "say('hi', ;applyCustom();var t=1;";
    const r = attributeLine(page('<script>', 'function render(){syncOff();', line), 3, sources, { column: line.indexOf(';') });
    eq('attr injection', 'file', r && r.file, 'restyle/patch.py');
    eq('attr injection', 'line', r && r.line, 3);
    eq('attr injection', 'kind', r && r.kind, 'injection');
    eq('attr injection', 'replacement start', r && r.statementLine, 2);
  }
  // d) The column decides between two pieces spliced into one page line.
  {
    const sources = {
      'restyle/original-index.html': 'tailFromBasePage(1, 2, 3);',
      'restyle/patch.py': "rep('a', 'brokenInjection(;\\n')",
    };
    const line = 'brokenInjection(;tailFromBasePage(1, 2, 3);';
    const atInjection = attributeLine(page(line), 1, sources, { column: line.indexOf(';') });
    eq('attr column', 'blames the piece holding the bad token', atInjection && atInjection.file, 'restyle/patch.py');
    const atBase = attributeLine(page(line), 1, sources, { column: line.indexOf('3') });
    eq('attr column', 'follows the column to the other piece', atBase && atBase.file, 'restyle/original-index.html');
    eq('attr column', 'base kind', atBase && atBase.kind, 'base');
  }
  // e) A line inside a triple-quoted patch.py replacement.
  {
    const sources = { 'restyle/patch.py': 'x = 1\nrep(\'function chCollect(){\', r"""function chObj(cur){\n if(!ls.length)ls=["Keep";\n return cur}\nfunction chCollect(){""")' };
    const r = attributeLine(page('function chObj(cur){', ' if(!ls.length)ls=["Keep";', ' return cur}'), 2, sources);
    eq('attr triple-quoted', 'line', r && r.line, 3);
    eq('attr triple-quoted', 'replacement start', r && r.statementLine, 2);
  }
  // f) Code that is in no source: no guess, and the report falls back to the generic steps.
  {
    const sources = { 'restyle/views.js': 'var a = 1;' };
    eq('attr none', 'result', attributeLine(page('totally unrelated ( code'), 1, sources), null);
    const text = formatFailures([{ script: 1, scriptLine: 1, line: 1, column: 0, message: 'Unexpected token', code: 'totally unrelated ( code' }], sources, 'frontend/index.html', 'totally unrelated ( code');
    if (!text.includes('Source: not found verbatim in restyle/')) fail('attr none', 'report should say the source was not found');
    if (!text.includes('node scripts/syntax.cjs')) fail('attr none', 'report should fall back to the generic fix steps');
  }
}

// 5. End to end: break a real source in a throwaway copy of the repo, run `node build.cjs`, and check
//    the build fails, points at the right page line, and names the exact file and line to fix.
const hasPython = spawnSync('python3', ['--version']).status === 0;
const e2eCases = [
  {
    name: 'malformed restyle/views.js line',
    marker: 'const __gp_marker_views__ = ;',
    breakIt: (dir, marker) => insertAfterLine(path.join(dir, 'restyle', 'views.js'), 120, marker),
    expect: { file: 'restyle/views.js', line: 121, fix: 'Fix restyle/views.js line 121.' },
  },
  {
    name: 'malformed restyle/fixes.js line',
    marker: 'const __gp_marker_fixes__ = ;',
    breakIt: (dir, marker) => insertAfterLine(path.join(dir, 'restyle', 'fixes.js'), 200, marker),
    expect: { file: 'restyle/fixes.js', line: 201, fix: 'Fix restyle/fixes.js line 201.' },
  },
  {
    name: 'malformed restyle/patch.py injection spliced mid-line',
    marker: 'const __gp_marker_injection__ = ;',
    breakIt: (dir, marker) => {
      const file = path.join(dir, 'restyle', 'patch.py');
      const lines = fs.readFileSync(file, 'utf8').split('\n');
      const at = lines.findIndex((l) => l.startsWith('Path(sys.argv[2]).write_text'));
      lines.splice(at, 0, `rep('function render(){syncOff();', 'function render(){syncOff();\\n${marker}')`);
      fs.writeFileSync(file, lines.join('\n'));
      return at + 1;
    },
    expect: { file: 'restyle/patch.py', injection: true, pageLineStartsWith: true },
  },
];

function insertAfterLine(file, after, text) {
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  lines.splice(after, 0, text);
  fs.writeFileSync(file, lines.join('\n'));
  return after + 1;
}

if (!hasPython) {
  console.log('test_page_syntax: python3 not found, skipping the end-to-end build cases');
} else {
  for (const c of e2eCases) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'page-syntax-'));
    try {
      const skip = new Set(['.git', 'node_modules', 'dist']);
      fs.cpSync(root, dir, { recursive: true, filter: (src) => !skip.has(path.basename(src)) });
      const srcLine = c.breakIt(dir, c.marker);
      const want = { line: srcLine, ...c.expect };
      const r = spawnSync(process.execPath, ['build.cjs'], { cwd: dir, encoding: 'utf8' });
      const out = (r.stdout || '') + (r.stderr || '');
      const name = c.name;
      if (r.status !== 1) fail(name, `build should exit 1, exited ${r.status}\n${out.slice(-2000)}`);
      if (out.includes('Prepared production build')) fail(name, 'build still prepared dist/');
      if (fs.existsSync(path.join(dir, 'dist'))) fail(name, 'dist/ was created for a broken page');
      const m = out.match(/frontend\/index\.html line (\d+) \(inline script #(\d+), which starts on line (\d+)\): (.+)/);
      if (!m) {
        fail(name, `build output does not name the page line:\n${out.slice(-2000)}`);
      } else {
        const pageLine = (fs.readFileSync(path.join(dir, 'frontend', 'index.html'), 'utf8').split('\n')[Number(m[1]) - 1] || '').trim();
        if (want.pageLineStartsWith ? !pageLine.startsWith(c.marker) : pageLine !== c.marker) {
          fail(name, `reported page line does not hold the malformed code: ${JSON.stringify(pageLine.slice(0, 120))}`);
        }
        if (!/Unexpected token/.test(m[4])) fail(name, `message should name the bad token, got "${m[4]}"`);
      }
      const sourceLine = want.injection
        ? `Source: ${want.file} line ${want.line} (text injected by restyle/patch.py)`
        : `Source: ${want.file} line ${want.line}`;
      if (!out.split('\n').some((l) => l.trim() === sourceLine)) fail(name, `build output should say "${sourceLine}":\n${out.slice(out.indexOf('BUILD FAILED'))}`);
      const fixLine = want.fix || `Fix the injected text in ${want.file} line ${want.line}.`;
      if (!out.includes(fixLine)) fail(name, `build output should say "${fixLine}"`);
      for (const s of [`> ${c.marker}`, 'npm run build', 'nothing was deployed']) {
        if (!out.includes(s)) fail(name, `build output is missing "${s}"`);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
}

if (failures) { console.error(`page syntax regression tests: ${failures} failure(s)`); process.exit(1); }
console.log('page syntax regression tests passed (exact error lines, source attribution: modules, duplicates, patch.py injections, column, not found; end-to-end: views.js, fixes.js, patch.py injection)');
