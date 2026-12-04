// Syntax-checks every inline JavaScript block in a built HTML page and reports each error with its
// exact line in the page. Used by build.cjs (so a broken page can never "build") and covered by
// scripts/test_page_syntax.cjs.
const vm = require('vm');

const SCRIPT_RE = /<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/gi;
const isJsType = (attrs) => {
  const type = (attrs.match(/\btype\s*=\s*["']?([^"'\s>]+)/i) || [])[1];
  return !type || /^(text|application)\/(javascript|ecmascript)$/i.test(type);
};
const lineAt = (text, index) => text.slice(0, index).split('\n').length;

// Returns one entry per inline script that fails to parse: { script, scriptLine, line, message, code }.
// `script` counts JavaScript blocks from 1; `scriptLine` is where the block's code starts in the page;
// `line` is the page line of the error; `code` is that line's text.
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
      const rel = Number(((e.stack || '').match(/^inline-script:(\d+)/) || [])[1] || 1);
      const line = scriptLine + rel - 1;
      failures.push({ script: n, scriptLine, line, message: e.message, code: (lines[line - 1] || '').trim().slice(0, 160) });
    }
  }
  return failures;
}

function formatFailures(failures, pageName = 'frontend/index.html') {
  const out = [`BUILD FAILED: the built page has ${failures.length} JavaScript syntax error${failures.length > 1 ? 's' : ''}, so nothing was deployed.`];
  for (const f of failures) {
    out.push(`  ${pageName} line ${f.line} (inline script #${f.script}, which starts on line ${f.scriptLine}): ${f.message}`);
    if (f.code) out.push(`    > ${f.code}`);
  }
  out.push('Fix: that code comes from a restyle/ source file or a restyle/patch.py injection.');
  out.push('  1. Run `node scripts/syntax.cjs` to see which source file is broken (or search restyle/ for the line above).');
  out.push('  2. Fix it, then run `npm run build` again.');
  return out.join('\n');
}

module.exports = { checkPageScripts, formatFailures };
