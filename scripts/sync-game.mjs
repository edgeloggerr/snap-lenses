import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');

const gameName = process.argv[2]?.trim();

if (!gameName) {
  console.error('Usage: node scripts/sync-game.mjs <game-folder-name>');
  process.exit(1);
}

if (gameName.includes('/') || gameName.includes('\\') || gameName === '.' || gameName === '..') {
  console.error(`Invalid game folder name: "${gameName}"`);
  process.exit(1);
}

const sourceDir = path.join(repoRoot, '04-game-lenses', gameName, 'dist');
const targetDir = path.join(repoRoot, 'app', 'public', 'games', gameName);

if (!fs.existsSync(sourceDir) || !fs.statSync(sourceDir).isDirectory()) {
  console.error(`Build directory not found: ${sourceDir}`);
  console.error(`Run "npm run build" inside 04-game-lenses/${gameName} first.`);
  process.exit(1);
}

fs.rmSync(targetDir, { recursive: true, force: true });
fs.mkdirSync(path.dirname(targetDir), { recursive: true });
fs.cpSync(sourceDir, targetDir, { recursive: true });

const copiedFiles = [];
function countFiles(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      countFiles(fullPath);
    } else {
      copiedFiles.push(path.relative(targetDir, fullPath).replace(/\\/g, '/'));
    }
  }
}
countFiles(targetDir);

console.log(`Synced "${gameName}" (${copiedFiles.length} files)`);
console.log(`  From: ${path.relative(repoRoot, sourceDir).replace(/\\/g, '/')}`);
console.log(`  To:   ${path.relative(repoRoot, targetDir).replace(/\\/g, '/')}`);
