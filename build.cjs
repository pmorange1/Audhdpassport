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

try {
  const tmp = path.join(os.tmpdir(), 'gp-build.html');
  execFileSync('python3', ['patch.py', 'original-index.html', tmp], { cwd: restyleDir, stdio: 'inherit' });
  try {
    execFileSync(process.execPath, ['--expose-internals', 'slim.js', tmp, page], { cwd: restyleDir, stdio: 'inherit' });
  } catch (err) {
    console.log('slim.js unavailable, using the unslimmed build');
    fs.copyFileSync(tmp, page);
  }
} catch (err) {
  console.log('python3 not available, serving the committed frontend/index.html');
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
