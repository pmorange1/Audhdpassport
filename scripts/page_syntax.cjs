// Syntax-checks every inline JavaScript block in a built HTML page, reports each error with its exact
// line and column in the page, and traces the bad character back to the exact line and column it came
// from: a restyle/ source file, a restyle/patch.py injection (mapped through the Python string escapes),
// or the base restyle/original-index.html. Used by build.cjs (so a broken
// page can never "build") and covered by scripts/test_page_syntax.cjs.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SCRIPT_RE = /<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/gi;
const isJsType = (attrs) => {
  const type = (attrs.match(/\btype\s*=\s*["']?([^"'\s>]+)/i) || [])[1];
  return !type || /^(text|application)\/(javascript|ecmascript)$/i.test(type);
};
const lineAt = (text, index) => text.slice(0, index).split('\n').length;

// Returns one entry per inline script that fails to parse: { script, scriptLine, line, column, message, code }.
// `script` counts JavaScript blocks from 1; `scriptLine` is where the block's code starts in the page;
// `line` is the page line of the error; `column` the 0-based position of the bad token in that line
// (null if V8 didn't say); `code` is that line's text.
function checkPageScripts(html) {
  const lines = html.split('\n');
  const failures = [];
  let m, n = 0;
  SCRIPT_RE.lastIndex = 0;
  while ((m = SCRIPT_RE.exec(html))) {
    if (!isJsType(m[1])) continue;
    n++;
    const bodyStart = m.index + m[0].indexOf('>') + 1;
    const scriptLine = lineAt(html, bodyStart);
    try {
      new vm.Script(m[2], { filename: 'inline-script' });
    } catch (e) {
      const stack = (e.stack || '').split('\n');
      const rel = Number((stack[0].match(/^inline-script:(\d+)/) || [])[1] || 1);
      const line = scriptLine + rel - 1;
      // V8 marks the bad token with ^ under the code line; on the script's first line, the code
      // starts after the <script> tag, so shift by the tag's position.
      let column = stack[2] && stack[2].includes('^') ? stack[2].indexOf('^') : null;
      if (column != null && rel === 1) column += bodyStart - (html.lastIndexOf('\n', bodyStart - 1) + 1);
      failures.push({ script: n, scriptLine, line, column, message: e.message, code: (lines[line - 1] || '').trim().slice(0, 160) });
    }
  }
  return failures;
}

// ---- source attribution ---------------------------------------------------------------------------

// The files whose text ends up in the page. Keys are repo-relative paths.
function loadSources(restyleDir) {
  const sources = {};
  for (const f of fs.readdirSync(restyleDir).sort()) {
    if ((/\.js$/.test(f) && f !== 'slim.js') || f === 'patch.py' || f === 'original-index.html') {
      sources[`restyle/${f}`] = fs.readFileSync(path.join(restyleDir, f), 'utf8');
    }
  }
  return sources;
}

// Line in patch.py where the rep(...) / assignment holding `line` (1-based) starts.
function patchStatementStart(pyLines, line) {
  for (let i = line - 1; i >= 0; i--) {
    if (/^(rep\(|[A-Za-z_][A-Za-z0-9_]*\s*=|src\s*=)/.test(pyLines[i])) return i + 1;
  }
  return line;
}

// A piece of page text a source line contributes, with `map[i]` = the 0-based column in the source
// line that produced character i of `text` (`map[text.length]` = the column just past it).
const identity = (text) => ({ text, map: Array.from({ length: text.length + 1 }, (_, i) => i) });

// The text a patch.py source line contributes to the page: the raw line itself (lines inside
// r"""...""" are verbatim), plus the contents of each quoted literal. patch.py writes injections as
// Python string literals, so `\n`, `\'`, `\"` and `\\` in its source are a newline, a quote and a
// backslash in the page: each literal is unescaped, split at newlines, and every character keeps the
// column of the source character (or escape) it came from.
function pySegments(pyLine) {
  const segs = [identity(pyLine)];
  const re = /'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)"/g;
  let m;
  while ((m = re.exec(pyLine))) {
    const body = m[1] != null ? m[1] : m[2];
    const base = m.index + 1;
    let text = '', map = [];
    for (let i = 0; i < body.length;) {
      const col = base + i;
      if (body[i] === '\\' && /[\\'"n]/.test(body[i + 1] || '')) {
        if (body[i + 1] === 'n') { map.push(col); segs.push({ text, map }); text = ''; map = []; }
        else { text += body[i + 1]; map.push(col); }
        i += 2;
      } else { text += body[i]; map.push(col); i++; }
    }
    map.push(base + body.length);
    segs.push({ text, map });
  }
  return segs;
}

// Traces page line `line` (1-based) to its source. Returns
//   { file, line, column, kind: 'source' | 'injection' | 'base', statementLine?, alternatives: [...] }
// or null. `column` is the 0-based column in the source line of the character at page column
// `column` (the bad token), or null when the page column is unknown.
// 1. Verbatim: source lines equal to the page line, ranked by how many surrounding lines also match,
//    so a line that appears in several files goes to the one whose neighbours agree.
// 2. Partial: when patch.py splices text into the middle of a line, the page line is a mix of
//    pieces. The longest source piece found in the page line wins; when the bad token's column is
//    known, the piece must cover it, so the blame lands on the piece that actually broke, and the
//    offset of the bad token inside the piece is mapped back through the piece's escapes.
function attributeLine(pageLines, line, sources, { column = null, context = 4 } = {}) {
  const raw = pageLines[line - 1] || '';
  const target = raw.trim();
  if (target.length < 3) return null;
  const kindOf = (file) => (file === 'restyle/patch.py' ? 'injection' : file === 'restyle/original-index.html' ? 'base' : 'source');
  const rank = { source: 2, injection: 2, base: 1 };
  const finish = (best, alternatives) => {
    if (best.kind === 'injection') best.statementLine = patchStatementStart(sources['restyle/patch.py'].split('\n'), best.line);
    return { ...best, alternatives };
  };

  const lead = (l) => l.length - l.trimStart().length;
  const rawLines = {}, norm = {};
  for (const [file, text] of Object.entries(sources)) {
    rawLines[file] = text.split('\n');
    norm[file] = rawLines[file].map((l) => l.trim());
  }
  // Same text, maybe different indentation: shift the page column by the indentation difference.
  const exactColumn = (srcRaw) => {
    if (column == null) return null;
    const off = Math.max(0, column - lead(raw));
    return Math.min(lead(srcRaw) + off, srcRaw.length);
  };

  const exact = [];
  for (const [file, lines] of Object.entries(norm)) {
    lines.forEach((l, i) => {
      if (l !== target) return;
      let score = 0;
      for (let d = -context; d <= context; d++) {
        if (d === 0) continue;
        const p = (pageLines[line - 1 + d] || '').trim();
        if (p && lines[i + d] === p) score++;
      }
      exact.push({ file, line: i + 1, column: exactColumn(rawLines[file][i]), score, kind: kindOf(file) });
    });
  }
  if (exact.length) {
    exact.sort((a, b) => b.score - a.score || rank[b.kind] - rank[a.kind]);
    const best = exact[0];
    return finish(best, exact.slice(1).filter((c) => c.score === best.score && rank[c.kind] === rank[best.kind]));
  }

  const partial = [];
  for (const [file, lines] of Object.entries(rawLines)) {
    lines.forEach((l, i) => {
      const segs = file === 'restyle/patch.py' ? pySegments(l) : [identity(l)];
      let best = 0, bestCol = null;
      for (const seg of segs) {
        const piece = seg.text.trim();
        if (piece.length < 8 || piece.length <= best) continue;
        const start = lead(seg.text);
        for (let at = raw.indexOf(piece); at !== -1; at = raw.indexOf(piece, at + 1)) {
          if (column == null || (column >= at && column <= at + piece.length)) {
            best = piece.length;
            bestCol = column == null ? null : seg.map[start + column - at];
            break;
          }
        }
      }
      if (best) partial.push({ file, line: i + 1, column: bestCol, score: best, kind: kindOf(file) });
    });
  }
  if (!partial.length) return null;
  partial.sort((a, b) => b.score - a.score || rank[b.kind] - rank[a.kind]);
  const best = partial[0];
  return finish(best, partial.slice(1).filter((c) => c.score === best.score && rank[c.kind] === rank[best.kind]));
}

// "line 12, column 34": columns are shown 1-based, as editors count them.
const at = (line, column) => `line ${line}${column != null ? `, column ${column + 1}` : ''}`;

function describeSource(src) {
  if (!src) return null;
  const where = `${src.file} ${at(src.line, src.column)}`;
  if (src.kind === 'injection') {
    const stmt = src.statementLine && src.statementLine !== src.line ? `, in the replacement that starts on line ${src.statementLine}` : '';
    return `${where} (text injected by restyle/patch.py${stmt})`;
  }
  if (src.kind === 'base') return `${where} (the base page; a restyle/patch.py replacement probably broke the code around it)`;
  return where;
}

// The source line with a caret under the exact character. Long lines (patch.py injections can run to
// thousands of characters) are cut to a window around the column, marked with "…".
function sourceSnippet(text, line, column, { before = 60, after = 40 } = {}) {
  const src = (text.split('\n')[line - 1] || '').replace(/\t/g, ' ');
  const from = Math.max(0, column - before);
  const to = Math.min(src.length, column + after);
  const shown = (from > 0 ? '…' : '') + src.slice(from, to) + (to < src.length ? '…' : '');
  const gutter = String(line);
  return [
    `      ${gutter} | ${shown}`,
    `      ${' '.repeat(gutter.length)} | ${' '.repeat(column - from + (from > 0 ? 1 : 0))}^`,
  ];
}

// failures: from checkPageScripts. sources: from loadSources, or omitted to skip attribution.
function formatFailures(failures, sources, pageName = 'frontend/index.html', pageText) {
  const pageLines = pageText ? pageText.split('\n') : null;
  const out = [`BUILD FAILED: the built page has ${failures.length} JavaScript syntax error${failures.length > 1 ? 's' : ''}, so nothing was deployed.`];
  const found = [];
  for (const f of failures) {
    out.push(`  ${pageName} ${at(f.line, f.column)} (inline script #${f.script}, which starts on line ${f.scriptLine}): ${f.message}`);
    if (f.code) out.push(`    > ${f.code}`);
    const src = sources && pageLines ? attributeLine(pageLines, f.line, sources, { column: f.column }) : null;
    if (src) {
      out.push(`    Source: ${describeSource(src)}`);
      if (src.column != null && sources[src.file] != null) out.push(...sourceSnippet(sources[src.file], src.line, src.column));
      for (const alt of src.alternatives) out.push(`    Also matches: ${describeSource(alt)}`);
      found.push(src);
    } else if (sources) {
      out.push('    Source: not found verbatim in restyle/; most likely a restyle/patch.py replacement rewrote this line.');
    }
  }
  if (found.length) {
    out.push('Fix:');
    const seen = new Set();
    for (const s of found) {
      const key = `${s.file}:${s.line}:${s.column}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(s.kind === 'injection'
        ? `  - Fix the injected text in ${s.file} ${at(s.line, s.column)}${s.statementLine && s.statementLine !== s.line ? ` (replacement starting on line ${s.statementLine})` : ''}.`
        : s.kind === 'base'
          ? `  - Check the restyle/patch.py replacement that touches ${s.file} around ${at(s.line, s.column)}.`
          : `  - Fix ${s.file} ${at(s.line, s.column)}.`);
    }
    out.push('  - Then run `npm run build` again.');
  } else {
    out.push('Fix: that code comes from a restyle/ source file or a restyle/patch.py injection.');
    out.push('  1. Run `node scripts/syntax.cjs` to see which source file is broken (or search restyle/ for the line above).');
    out.push('  2. Fix it, then run `npm run build` again.');
  }
  return out.join('\n');
}

module.exports = { checkPageScripts, loadSources, attributeLine, formatFailures, pySegments, sourceSnippet };
