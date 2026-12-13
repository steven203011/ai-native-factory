import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ASSETS_DIR = path.join(process.cwd(), 'dist', 'assets');
const MAX_JS_GZIP_KB = 120;
const MAX_CSS_GZIP_KB = 20;

if (!fs.existsSync(ASSETS_DIR)) {
  console.error('dist/assets not found. Run `npm run build` first.');
  process.exit(1);
}

const files = fs.readdirSync(ASSETS_DIR).sort();
let jsGzipBytes = 0;
let cssGzipBytes = 0;

console.log('Production Bundle Audit:');
for (const file of files) {
  const fullPath = path.join(ASSETS_DIR, file);
  const raw = fs.readFileSync(fullPath);
  const gz = zlib.gzipSync(raw);
  const kb = (gz.length / 1024).toFixed(2);
  console.log(`  - ${file}: ${(raw.length / 1024).toFixed(2)} KB raw / ${kb} KB gzip`);

  if (file.endsWith('.js')) jsGzipBytes += gz.length;
  if (file.endsWith('.css')) cssGzipBytes += gz.length;
}

const jsKb = jsGzipBytes / 1024;
const cssKb = cssGzipBytes / 1024;
const failures = [];

if (jsKb > MAX_JS_GZIP_KB) {
  failures.push(`JS gzip size ${jsKb.toFixed(2)} KB exceeds budget ${MAX_JS_GZIP_KB} KB`);
}
if (cssKb > MAX_CSS_GZIP_KB) {
  failures.push(`CSS gzip size ${cssKb.toFixed(2)} KB exceeds budget ${MAX_CSS_GZIP_KB} KB`);
}

if (failures.length > 0) {
  console.error('\nBundle budget FAILED:');
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}

console.log(
  `\nBundle budget PASSED (JS: ${jsKb.toFixed(2)}/${MAX_JS_GZIP_KB} KB gzip, CSS: ${cssKb.toFixed(2)}/${MAX_CSS_GZIP_KB} KB gzip).`,
);
