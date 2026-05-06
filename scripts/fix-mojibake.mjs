import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const srcDir = path.join(root, 'src');
const exts = new Set(['.ts', '.tsx', '.css', '.html']);

const mojibakePattern = /[ÃÂâ]/;

function walk(dir, out = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, out);
      continue;
    }
    if (exts.has(path.extname(entry.name))) out.push(full);
  }
  return out;
}

function mojibakeScore(s) {
  return (s.match(/[ÃÂâ]/g) || []).length;
}

function fixLine(line) {
  if (!mojibakePattern.test(line)) return line;

  let current = line;
  for (let i = 0; i < 2; i++) {
    const converted = Buffer.from(current, 'latin1').toString('utf8');
    if (mojibakeScore(converted) < mojibakeScore(current)) {
      current = converted;
    } else {
      break;
    }
  }
  return current;
}

const files = walk(srcDir);
let changedFiles = 0;
let changedLines = 0;

for (const file of files) {
  const raw = fs.readFileSync(file, 'utf8');
  const lines = raw.split('\n');
  let fileChanged = false;

  for (let i = 0; i < lines.length; i++) {
    const fixed = fixLine(lines[i]);
    if (fixed !== lines[i]) {
      lines[i] = fixed;
      changedLines += 1;
      fileChanged = true;
    }
  }

  if (fileChanged) {
    fs.writeFileSync(file, lines.join('\n'), 'utf8');
    changedFiles += 1;
    console.log(`fixed: ${path.relative(root, file)}`);
  }
}

console.log(`FILES_CHANGED=${changedFiles}`);
console.log(`LINES_CHANGED=${changedLines}`);
