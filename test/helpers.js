const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const exists = (f) => fs.existsSync(path.join(root, f));

function allHtml(dir) {
  const abs = path.join(root, dir);
  const out = [];
  for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
    const rel = path.posix.join(dir, e.name);
    if (e.isDirectory()) out.push(...allHtml(rel));
    else if (e.name.endsWith('.html')) out.push(rel);
  }
  return out;
}

module.exports = { read, exists, allHtml, root };
