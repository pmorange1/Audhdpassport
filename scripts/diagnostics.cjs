// Machine-readable build diagnostics. `node build.cjs --diagnostics=<format>` (or GP_DIAGNOSTICS=<format>)
// prints every build error to stdout in one of these formats and sends all other build output to
// stderr, so stdout can be piped straight into an editor, a problem matcher or another tool:
//
//   gnu     restyle/views.js:121:29: error: Unexpected token ';' [js-syntax; built page frontend/index.html:2245:29]
//           The file:line:column: severity: message form that VS Code ($gcc-style matchers), vim/neovim
//           (:cfile / errorformat), Emacs compilation-mode and most terminals jump to. Lines and
//           columns are 1-based. Extra source matches follow as "note:" lines.
//   json    {"version":1,"ok":false,"diagnostics":[{ file, line, column, endLine, endColumn, severity,
//           code, message, source, page, statementLine?, related: [...] }]}. Always printed, also on
//           success (ok: true, no diagnostics), so a tool never has to guess from silence.
//   github  ::error file=...,line=...,col=...,title=...::message, which GitHub Actions turns into
//           annotations on the exact source line of a pull request.
//
// Covered by scripts/test_diagnostics.cjs.
const { attributeLine } = require('./page_syntax.cjs');

const FORMATS = ['gnu', 'json', 'github'];

// Picks the format from argv (--diagnostics=gnu, --diagnostics gnu) or GP_DIAGNOSTICS. Returns
// { format } or { error } for an unknown format; format is null when diagnostics are off.
function parseMode(argv, env) {
  let value = env.GP_DIAGNOSTICS || null;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--diagnostics') value = argv[i + 1] && !argv[i + 1].startsWith('-') ? argv[++i] : 'gnu';
    else if (a.startsWith('--diagnostics=')) value = a.slice('--diagnostics='.length);
  }
  if (value == null || value === '' || value === 'off') return { format: null };
  value = value.toLowerCase();
  if (!FORMATS.includes(value)) return { error: `Unknown diagnostics format "${value}". Use one of: ${FORMATS.join(', ')}.` };
  return { format: value };
}

// One diagnostic per page syntax error. Positions are 1-based. When the error traces back to a
// restyle/ source, `file/line/column` point there and `page` keeps the built-page position; when it
// can't be traced, `file/line/column` are the built page itself and `source` is null.
function syntaxDiagnostics(failures, sources, pageName = 'frontend/index.html', pageText) {
  const pageLines = pageText ? pageText.split('\n') : null;
  return failures.map((f) => {
    const page = { file: pageName, line: f.line, column: f.column != null ? f.column + 1 : null };
    const src = sources && pageLines ? attributeLine(pageLines, f.line, sources, { column: f.column }) : null;
    const pos = (s) => ({ file: s.file, line: s.line, column: s.column != null ? s.column + 1 : null, kind: s.kind });
    const at = src ? pos(src) : { file: page.file, line: page.line, column: page.column };
    const d = {
      file: at.file,
      line: at.line,
      column: at.column,
      endLine: at.line,
      endColumn: at.column != null ? at.column + 1 : null,
      severity: 'error',
      code: 'js-syntax',
      message: f.message,
      source: src ? src.kind : null,
      page,
      related: src ? src.alternatives.map((a) => ({ ...pos(a), message: 'also matches this source line' })) : [],
    };
    if (src && src.kind === 'injection' && src.statementLine) d.statementLine = src.statementLine;
    return d;
  });
}

// A diagnostic for a failure that isn't a page syntax error (patch.py crashed, the page is missing).
function buildDiagnostic({ file, line = null, column = null, code, message }) {
  return { file, line, column, endLine: line, endColumn: column != null ? column + 1 : null, severity: 'error', code, message, source: null, page: null, related: [] };
}

// Pulls the innermost `File "patch.py", line N` frame and the final exception line out of a Python
// traceback, so a crashing restyle/patch.py still points at a line.
function pythonTraceback(stderr) {
  const text = String(stderr || '');
  let line = null;
  for (const m of text.matchAll(/File "([^"]*patch\.py)", line (\d+)/g)) line = Number(m[2]);
  const last = text.trim().split('\n').filter((l) => l.trim()).pop() || 'restyle/patch.py failed';
  return { line, message: last.trim() };
}

const oneLine = (s) => String(s).replace(/\s*\n\s*/g, ' ').trim();
const where = (file, line, column) => [file, line, column].filter((x) => x != null).join(':');

function formatGnu(diags) {
  const out = [];
  for (const d of diags) {
    const extra = [d.code, d.page && d.source ? `built page ${where(d.page.file, d.page.line, d.page.column)}` : null,
      d.statementLine && d.statementLine !== d.line ? `replacement starts on line ${d.statementLine}` : null].filter(Boolean);
    out.push(`${where(d.file, d.line, d.column)}: ${d.severity}: ${oneLine(d.message)}${extra.length ? ` [${extra.join('; ')}]` : ''}`);
    for (const r of d.related) out.push(`${where(r.file, r.line, r.column)}: note: ${r.message}`);
  }
  return out.join('\n');
}

function formatJson(diags) {
  return JSON.stringify({ version: 1, ok: diags.length === 0, diagnostics: diags });
}

// GitHub workflow commands: data escapes %, CR, LF; properties also escape : and ,.
const ghData = (s) => String(s).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
const ghProp = (s) => ghData(s).replace(/:/g, '%3A').replace(/,/g, '%2C');
function formatGithub(diags) {
  return diags.map((d) => {
    const props = [`file=${ghProp(d.file)}`];
    if (d.line != null) props.push(`line=${d.line}`);
    if (d.column != null) props.push(`col=${d.column}`);
    props.push(`title=${ghProp(d.code === 'js-syntax' ? 'JavaScript syntax error' : 'Build failed')}`);
    const page = d.page && d.source ? ` (built page ${where(d.page.file, d.page.line, d.page.column)})` : '';
    return `::error ${props.join(',')}::${ghData(d.message + page)}`;
  }).join('\n');
}

function formatDiagnostics(format, diags) {
  if (format === 'gnu') return formatGnu(diags);
  if (format === 'json') return formatJson(diags);
  if (format === 'github') return formatGithub(diags);
  throw new Error(`unknown diagnostics format ${format}`);
}

module.exports = { FORMATS, parseMode, syntaxDiagnostics, buildDiagnostic, pythonTraceback, formatDiagnostics, formatGnu, formatJson, formatGithub };
