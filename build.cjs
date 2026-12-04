// One build for Vercel, the GitHub Action and the preview.
// restyle/patch.py stitches the sources, restyle/slim.js strips comments/whitespace (AST-verified),
// the result is written to frontend/index.html, then dist/ is assembled from it plus frontend/public.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const cwd = process.cwd();
const isFrontendDir = fs.existsSync(path.join(cwd, 'index.html')) && fs.existsSync(path.join(cwd, 'public'));
const repoRoot = isFrontendDir ? path.resolve(cwd, '..') : cwd;
const frontendDir = path.join(repoRoot, 'frontend');
const restyleDir = path.join(repoRoot, 'restyle');
const page = path.join(frontendDir, 'index.html');

// Only a missing python3 may fall back to the committed page. Any other failure stops the build, so a
// broken patch can never deploy a stale page while still reporting success.
const tmp = path.join(os.tmpdir(), 'gp-build.html');
let built = false;
try {
  execFileSync('python3', ['patch.py', 'original-index.html', tmp], { cwd: restyleDir, stdio: 'inherit' });
  built = true;
} catch (err) {
  if (err && err.code === 'ENOENT') {
    console.log('python3 not available, serving the committed frontend/index.html');
  } else {
    console.error('BUILD FAILED: restyle/patch.py reported an error (see above). Nothing was deployed.');
    process.exit(1);
  }
}
if (built) {
  try {
    execFileSync(process.execPath, ['--expose-internals', 'slim.js', tmp, page], { cwd: restyleDir, stdio: 'inherit' });
  } catch (err) {
    console.log('slim.js unavailable, using the unslimmed build');
    fs.copyFileSync(tmp, page);
  }
}
if (!fs.existsSync(page) || fs.statSync(page).size < 400000) {
  console.error('BUILD FAILED: frontend/index.html is missing or too small to be the app.');
  process.exit(1);
}

// Syntax-check every inline script in the built page. slim.js falls back to the unslimmed page when
// it can't parse it, so without this a syntax error in a restyle/ source would still "build".
{
  const vm = require('vm');
  const html = fs.readFileSync(page, 'utf8');
  const re = /<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/gi;
  let m, n = 0, bad = 0;
  while ((m = re.exec(html))) {
    const type = (m[1].match(/\btype\s*=\s*["']?([^"'\s>]+)/i) || [])[1];
    if (type && !/^(text|application)\/(javascript|ecmascript)$/i.test(type)) continue;
    n++;
    try { new vm.Script(m[2], { filename: `frontend/index.html inline script #${n}` }); }
    catch (e) {
      bad++;
      const line = html.slice(0, m.index).split('\n').length;
      console.error(`BUILD FAILED: the built page has a JavaScript syntax error in inline script #${n} (starts on line ${line} of frontend/index.html): ${e.message}`);
    }
  }
  if (bad) {
    console.error('Fix the restyle/ source or restyle/patch.py change that introduced it (node scripts/syntax.cjs names the source file), then run npm run build again.');
    process.exit(1);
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
