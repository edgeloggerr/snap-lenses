import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ZipArchive } from 'archiver';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const distDir = path.resolve(__dirname, 'dist');
const pkg = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'package.json'), 'utf8'));
const safeName = (pkg.name || 'web-lens').replace(/[^a-z0-9-_]/gi, '-').toLowerCase();
const outZipPath = path.resolve(__dirname, `${safeName}.zip`);

const MAX_ZIP_BYTES = 8 * 1024 * 1024; // 8 MB Web Lens limit
const MAX_HTML_BYTES = 1 * 1024 * 1024; // 1 MB index.html limit

if (!fs.existsSync(distDir) || !fs.statSync(distDir).isDirectory()) {
  console.error('dist/ directory not found. Run "npm run build" first.');
  process.exit(1);
}

const indexHtmlPath = path.join(distDir, 'index.html');
if (!fs.existsSync(indexHtmlPath)) {
  console.error('dist/index.html is missing. Build output must include index.html at root.');
  process.exit(1);
}

const htmlSize = fs.statSync(indexHtmlPath).size;
if (htmlSize > MAX_HTML_BYTES) {
  console.error(`dist/index.html exceeds 1 MB (${(htmlSize / 1024 / 1024).toFixed(2)} MB).`);
  process.exit(1);
}

if (fs.existsSync(outZipPath)) {
  fs.unlinkSync(outZipPath);
}

const output = fs.createWriteStream(outZipPath);
const archive = new ZipArchive({ zlib: { level: 9 } });

const entries = [];

function addDirectoryFiles(currentDir) {
  for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) {
      continue; // Skip hidden files such as .DS_Store
    }
    const fullPath = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      addDirectoryFiles(fullPath);
    } else if (entry.isFile()) {
      const relPosix = path.relative(distDir, fullPath).split(path.sep).join('/');
      if (relPosix.endsWith('.map')) {
        continue; // Never ship source maps
      }
      entries.push(relPosix);
      archive.file(fullPath, { name: relPosix });
    }
  }
}

output.on('close', () => {
  const bytes = archive.pointer();
  const mb = bytes / (1024 * 1024);

  if (!entries.includes('index.html')) {
    console.error('Archive verification failed: index.html is not at the zip root.');
    process.exit(1);
  }

  if (bytes >= MAX_ZIP_BYTES) {
    console.error(`Archive exceeds 8 MB limit (${mb.toFixed(2)} MB).`);
    process.exit(1);
  }

  console.log(`Created ${path.basename(outZipPath)} (${mb.toFixed(3)} MB / 8.000 MB max)`);
  console.log(`Entries (${entries.length}):`);
  for (const name of entries) {
    console.log(`  - ${name}`);
  }
});

archive.on('warning', (err) => {
  if (err.code === 'ENOENT') {
    console.warn(err.message);
  } else {
    throw err;
  }
});

archive.on('error', (err) => {
  throw err;
});

archive.pipe(output);
addDirectoryFiles(distDir);
await archive.finalize();
