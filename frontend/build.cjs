const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const cwd = process.cwd();
const isFrontendDir = fs.existsSync(path.join(cwd, 'index.html')) && fs.existsSync(path.join(cwd, 'public'));
const repoRoot = isFrontendDir ? path.resolve(cwd, '..') : cwd;
const frontendDir = isFrontendDir ? cwd : path.join(cwd, 'frontend');

// Safety rebuild: stitch restyle sources if python3 is present
const restyleDir = path.join(repoRoot, 'restyle');
if (fs.existsSync(path.join(restyleDir, 'patch.py'))) {
  try {
    console.log('Running restyle/patch.py build safety net...');
    execSync('python3 patch.py original-index.html index.html', { cwd: restyleDir, stdio: 'inherit' });
    const rebuilt = path.join(restyleDir, 'index.html');
    if (fs.existsSync(rebuilt)) {
      fs.copyFileSync(rebuilt, path.join(frontendDir, 'index.html'));
      const rootHtml = path.join(repoRoot, 'index.html');
      if (fs.existsSync(rootHtml)) {
        fs.copyFileSync(rebuilt, rootHtml);
      }
    }
  } catch (err) {
    console.log('restyle/patch.py skipped or not needed, using existing index.html');
  }
}

const distDirs = [
  path.join(cwd, 'dist'),
  path.join(frontendDir, 'dist')
];

for (const dist of distDirs) {
  fs.mkdirSync(dist, { recursive: true });

  const srcHtml = path.join(frontendDir, 'index.html');
  if (fs.existsSync(srcHtml)) {
    fs.copyFileSync(srcHtml, path.join(dist, 'index.html'));
  }

  const publicDir = path.join(frontendDir, 'public');
  if (fs.existsSync(publicDir)) {
    for (const file of fs.readdirSync(publicDir)) {
      const srcFile = path.join(publicDir, file);
      if (fs.statSync(srcFile).isFile()) {
        fs.copyFileSync(srcFile, path.join(dist, file));
      }
    }
  }
  console.log(`Prepared production build in ${dist} (${fs.readdirSync(dist).length} files)`);
}
