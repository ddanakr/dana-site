// Copies exactly the allow-listed site files into deploy/ and prints them with sizes. Tooling only; never deployed.
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'deploy');
const FILES = ['index.html', '404.html', '.htaccess', 'style.css', 'main.js', 'i18n.js', 'translations.js', 'intro.js', 'scroll.js', 'effects.js', 'menu.js', 'audio.js', 'eggs.js', 'notfound.js'];
const FOLDERS = ['fonts'];

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((entry) => (entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]));

fs.rmSync(OUT, { recursive: true, force: true });
const sources = [...FILES.map((file) => path.join(ROOT, file)), ...FOLDERS.flatMap((folder) => walk(path.join(ROOT, folder)))];
const rows = sources.map((source) => {
  const relative = path.relative(ROOT, source).split(path.sep).join('/');
  fs.mkdirSync(path.dirname(path.join(OUT, relative)), { recursive: true });
  fs.copyFileSync(source, path.join(OUT, relative));
  return { relative, size: fs.statSync(source).size };
});

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;
const width = Math.max(...rows.map((row) => row.relative.length));
rows.forEach((row) => process.stdout.write(`${row.relative.padEnd(width)}  ${kb(row.size).padStart(10)}\n`));
const total = rows.reduce((sum, row) => sum + row.size, 0);
process.stdout.write(`${'-'.repeat(width + 12)}\n${`${rows.length} files`.padEnd(width)}  ${kb(total).padStart(10)}  (${total} bytes)\n`);
