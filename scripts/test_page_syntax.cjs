// Regression tests for the built-page syntax check (scripts/page_syntax.cjs, run by build.cjs).
// Unit cases pin the exact line numbers on small pages; the end-to-end case breaks a real restyle/
// source in a throwaway copy of the repo and checks that `node build.cjs` fails, points at the right
// line of frontend/index.html, and says how to fix it, down to the exact column in the source file.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { checkPageScripts, attributeLine, formatFailures, pySegments, sourceSnippet } = require('./page_syntax.cjs');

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
      'frontend/index.html line 8, column 16 (inline script #2, which starts on line 6)',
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


// 5. Column-level attribution: the bad character in the page maps to the exact character in the source.
//    `srcAt` returns the source character a result points at, so each case checks the column lands on
//    the bad token itself, not just somewhere on the right line.
{
  const srcAt = (sources, r) => (r && r.column != null ? sources[r.file].split('\n')[r.line - 1][r.column] : undefined);
  const page = (...lines) => lines;

  // a) Verbatim line, different indentation in the page and in the module.
  {
    const sources = { 'restyle/views.js': 'function a(){\n        const x = ;\n}' };
    const line = '  const x = ;';
    const r = attributeLine(page('function a(){', line, '}'), 2, sources, { column: line.indexOf(';') });
    eq('col indent', 'line', r && r.line, 2);
    eq('col indent', 'column', r && r.column, '        const x = ;'.indexOf(';'));
    eq('col indent', 'character', srcAt(sources, r), ';');
  }
  // b) Mid-line injection: patch.py splices text between two base pieces; the bad token is inside the
  //    injected text, which follows \' and \\ escapes, so the source column must skip them.
  {
    const py = "rep('syncOff();applyCustom();', 'syncOff();say(\\'a\\\\b\\', badCall(;applyCustom();')";
    const sources = {
      'restyle/original-index.html': 'function render(){syncOff();applyCustom();var t=1;}',
      'restyle/patch.py': 'import sys\n' + py,
    };
    const line = "function render(){syncOff();say('a\\b', badCall(;applyCustom();var t=1;}";
    const col = line.indexOf('(;') + 1;
    const r = attributeLine(page(line), 1, sources, { column: col });
    eq('col mid-line injection', 'file', r && r.file, 'restyle/patch.py');
    eq('col mid-line injection', 'line', r && r.line, 2);
    eq('col mid-line injection', 'column', r && r.column, py.indexOf('(;') + 1);
    eq('col mid-line injection', 'character', srcAt(sources, r), ';');
  }
  // c) Same splice, but the bad token is in the base text after the injection: the column maps into
  //    original-index.html, not into patch.py.
  {
    const sources = {
      'restyle/original-index.html': '<script>\n    var tail = (1, 2,, 3);applyRest();\n</script>',
      'restyle/patch.py': "rep('var tail', 'injectedHelper();var tail')",
    };
    const line = 'injectedHelper();var tail = (1, 2,, 3);applyRest();';
    const r = attributeLine(page(line), 1, sources, { column: line.indexOf(',,') + 1 });
    eq('col base after injection', 'file', r && r.file, 'restyle/original-index.html');
    eq('col base after injection', 'line', r && r.line, 2);
    eq('col base after injection', 'column', r && r.column, '    var tail = (1, 2,, 3);applyRest();'.indexOf(',,') + 1);
    eq('col base after injection', 'character', srcAt(sources, r), ',');
  }
  // d) An injection whose literal holds \n: the page line is the second segment, so the column
  //    counts from just after the \n escape, not from the start of the literal.
  {
    const py = "rep('x();', \"x();\\nconst after = {a: 1 b: 2};\\nmore();\")";
    const sources = { 'restyle/patch.py': py };
    const line = 'const after = {a: 1 b: 2};';
    const r = attributeLine(page('x();', line, 'more();'), 2, sources, { column: line.indexOf('b:') });
    eq('col after newline escape', 'column', r && r.column, py.indexOf('b:'));
    eq('col after newline escape', 'character', srcAt(sources, r), 'b');
  }
  // e) A line inside a triple-quoted r""" replacement keeps its own columns.
  {
    const sources = { 'restyle/patch.py': 'rep(\'f(){\', r\"\"\"f(){\n\tif(!ls.length)ls=["Keep";\n}\"\"\")' };
    const line = 'if(!ls.length)ls=["Keep";';
    const r = attributeLine(page('f(){', line, '}'), 2, sources, { column: line.indexOf(';') });
    eq('col triple-quoted', 'column', r && r.column, '\tif(!ls.length)ls=["Keep";'.indexOf(';'));
    eq('col triple-quoted', 'character', srcAt(sources, r), ';');
  }
  // f) No page column: still the right line, with no invented column.
  {
    const sources = { 'restyle/views.js': 'var a = 1;\nconst x = ;' };
    const r = attributeLine(page('const x = ;'), 1, sources);
    eq('col unknown', 'line', r && r.line, 2);
    eq('col unknown', 'column', r && r.column, null);
  }
  // g) pySegments: every character of an unescaped literal points back at its source character.
  {
    const py = "rep('a\\'b', \"c\\\\d\\ne\")";
    const segs = pySegments(py);
    for (const seg of segs.slice(1)) {
      for (let i = 0; i < seg.text.length; i++) {
        const src = py[seg.map[i]];
        const ok = src === seg.text[i] || (src === '\\' && py[seg.map[i] + 1] === seg.text[i]);
        if (!ok) fail('pySegments map', `"${seg.text}"[${i}] maps to ${JSON.stringify(src)}`);
      }
    }
    eq('pySegments map', 'segments', segs.slice(1).map((x) => x.text).join('|'), "a'b|c\\d|e");
  }
  // h) The report: page and source columns (1-based), a caret under the bad character, and a window
  //    around it for long lines.
  {
    const py = "rep('syncOff();', 'syncOff();" + 'x'.repeat(120) + "(;" + 'y'.repeat(80) + "')";
    const sources = { 'restyle/patch.py': py };
    const line = 'syncOff();' + 'x'.repeat(120) + '(;' + 'y'.repeat(80);
    const f = [{ script: 1, scriptLine: 1, line: 1, column: line.indexOf('(;') + 1, message: "Unexpected token ';'", code: line.slice(0, 160) }];
    const text = formatFailures(f, sources, 'frontend/index.html', line);
    const srcCol = py.indexOf('(;') + 1;
    for (const want of [
      `frontend/index.html line 1, column ${line.indexOf('(;') + 2} (inline script #1`,
      `Source: restyle/patch.py line 1, column ${srcCol + 1} (text injected by restyle/patch.py)`,
      `Fix the injected text in restyle/patch.py line 1, column ${srcCol + 1}.`,
    ]) if (!text.includes(want)) fail('col report', `report is missing "${want}":\n${text}`);
    const lines = text.split('\n');
    const i = lines.findIndex((l) => /^\s+1 \| /.test(l));
    if (i < 0) fail('col report', `report has no source snippet:\n${text}`);
    else {
      const codeLine = lines[i], caretLine = lines[i + 1] || '';
      eq('col report', 'caret sits under the bad character', codeLine[caretLine.indexOf('^')], ';');
      if (!codeLine.includes('…')) fail('col report', 'long source line should be cut to a window with "…"');
      if (codeLine.length > 130) fail('col report', `snippet should be windowed, got ${codeLine.length} chars`);
    }
    const short = sourceSnippet('ab\nlet q = ;\n', 2, 'let q = ;'.indexOf(';'));
    eq('col report', 'short snippet', short.join('\n'), '      2 | let q = ;\n        |         ^');
  }
}

// 6. End to end: break a real source in a throwaway copy of the repo, run `node build.cjs`, and check
//    the build fails, points at the right page line, and names the exact file and line to fix.
const hasPython = spawnSync('python3', ['--version']).status === 0;
const e2eCases = [
  {
    name: 'malformed restyle/views.js line',
    marker: 'const __gp_marker_views__ = ;',
    breakIt: (dir, marker) => insertAfterLine(path.join(dir, 'restyle', 'views.js'), 120, marker),
    expect: { file: 'restyle/views.js', line: 121, column: 29 },
  },
  {
    name: 'malformed restyle/fixes.js line',
    marker: 'const __gp_marker_fixes__ = ;',
    breakIt: (dir, marker) => insertAfterLine(path.join(dir, 'restyle', 'fixes.js'), 200, marker),
    expect: { file: 'restyle/fixes.js', line: 201, column: 29 },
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
  {
    // The bad token lands in the middle of a real base-page line, with base text on both sides.
    name: 'malformed restyle/patch.py injection spliced into the middle of a base line',
    marker: '__gp_mid__(;',
    breakIt: (dir, marker) => {
      const file = path.join(dir, 'restyle', 'patch.py');
      const lines = fs.readFileSync(file, 'utf8').split('\n');
      const at = lines.findIndex((l) => l.startsWith('Path(sys.argv[2]).write_text'));
      lines.splice(at, 0, `rep('function render(){syncOff();', 'function render(){syncOff();${marker}')`);
      fs.writeFileSync(file, lines.join('\n'));
      return at + 1;
    },
    expect: { file: 'restyle/patch.py', injection: true, pageLineContains: true },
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
      if (want.column == null) {
        // 1-based column of the marker's ';' in the line that was written into the source file.
        const written = fs.readFileSync(path.join(dir, want.file), 'utf8').split('\n')[srcLine - 1];
        want.column = written.indexOf(c.marker) + c.marker.lastIndexOf(';') + 1;
      }
      const where = `${want.file} line ${want.line}, column ${want.column}`;
      const env = { ...process.env }; delete env.GP_DIAGNOSTICS; // this test reads the human report
      const r = spawnSync(process.execPath, ['build.cjs'], { cwd: dir, encoding: 'utf8', env });
      const out = (r.stdout || '') + (r.stderr || '');
      const name = c.name;
      if (r.status !== 1) fail(name, `build should exit 1, exited ${r.status}\n${out.slice(-2000)}`);
      if (out.includes('Prepared production build')) fail(name, 'build still prepared dist/');
      if (fs.existsSync(path.join(dir, 'dist'))) fail(name, 'dist/ was created for a broken page');
      const m = out.match(/frontend\/index\.html line (\d+), column (\d+) \(inline script #(\d+), which starts on line (\d+)\): (.+)/);
      if (!m) {
        fail(name, `build output does not name the page line:\n${out.slice(-2000)}`);
      } else {
        const rawPage = fs.readFileSync(path.join(dir, 'frontend', 'index.html'), 'utf8').split('\n')[Number(m[1]) - 1] || '';
        const pageLine = rawPage.trim();
        const holds = want.pageLineContains ? pageLine.includes(c.marker) && !pageLine.startsWith(c.marker)
          : want.pageLineStartsWith ? pageLine.startsWith(c.marker) : pageLine === c.marker;
        if (!holds) fail(name, `reported page line does not hold the malformed code: ${JSON.stringify(pageLine.slice(0, 120))}`);
        eq(name, 'page column points at the bad ;', rawPage[Number(m[2]) - 1], ';');
        if (!/Unexpected token/.test(m[5])) fail(name, `message should name the bad token, got "${m[5]}"`);
      }
      const sourceLine = want.injection ? `Source: ${where} (text injected by restyle/patch.py)` : `Source: ${where}`;
      if (!out.split('\n').some((l) => l.trim() === sourceLine)) fail(name, `build output should say "${sourceLine}":\n${out.slice(out.indexOf('BUILD FAILED'))}`);
      const fixLine = want.injection ? `Fix the injected text in ${where}.` : `Fix ${where}.`;
      if (!out.includes(fixLine)) fail(name, `build output should say "${fixLine}"`);
      // The caret in the source snippet sits under the bad character of the source line.
      const outLines = out.split('\n');
      const si = outLines.findIndex((l) => l.startsWith(`      ${want.line} | `));
      if (si < 0) fail(name, 'build output has no source snippet with a caret');
      else eq(name, 'caret sits under the bad ;', outLines[si][(outLines[si + 1] || '').indexOf('^')], ';');
      if (!out.split('\n').some((l) => l.trim().startsWith('> ') && l.includes(c.marker))) fail(name, `build output should quote the page line holding "${c.marker}"`);
      for (const s of ['npm run build', 'nothing was deployed']) {
        if (!out.includes(s)) fail(name, `build output is missing "${s}"`);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
}

if (failures) { console.error(`page syntax regression tests: ${failures} failure(s)`); process.exit(1); }
console.log('page syntax regression tests passed (exact error lines and columns; source attribution to the exact character: modules, indentation, duplicates, patch.py escapes and mid-line splices, triple-quoted, base text after an injection, not found; end-to-end: views.js, fixes.js, patch.py injection at line start and mid-line)');
