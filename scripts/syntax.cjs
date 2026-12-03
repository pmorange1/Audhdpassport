// Syntax-checks every JS file in the repo. (`node --check a.js b.js` only checks the first file.)
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const dirs = ['restyle', 'frontend', 'scripts', '.'];
const files = [];
dirs.forEach(d => {
  const dir = path.join(root, d);
  fs.readdirSync(dir).forEach(f => {
    if (/\.(js|cjs)$/.test(f) && fs.statSync(path.join(dir, f)).isFile()) files.push(path.join(dir, f));
  });
});
let bad = 0;
files.forEach(f => {
  try { new vm.Script(fs.readFileSync(f, 'utf8'), { filename: f }); }
  catch (e) { bad++; console.error('SYNTAX ERROR in ' + path.relative(root, f) + ': ' + e.message); }
});
console.log(bad ? 'syntax: FAILED (' + bad + ')' : 'syntax: ok (' + files.length + ' files)');
process.exit(bad ? 1 : 0);
