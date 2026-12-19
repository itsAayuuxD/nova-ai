import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const requiredFiles = [
  'package.json',
  'server.js',
  '.env.example',
  '.gitignore',
  'README.md',
  'public/index.html',
  'public/style.css',
  'public/script.js'
];

console.log('Running NOVA AI project validation checks...\n');

// 1. Verify all required files exist and are non-empty
for (const relPath of requiredFiles) {
  const fullPath = path.join(rootDir, relPath);
  assert.ok(fs.existsSync(fullPath), `Missing required file: ${relPath}`);
  const stat = fs.statSync(fullPath);
  assert.ok(stat.size > 0, `File is empty: ${relPath}`);
  console.log(`  [PASS] ${relPath} (${stat.size} bytes)`);
}

// 2. Verify package.json dependencies
const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
for (const dep of ['@google/genai', 'express', 'dotenv', 'helmet', 'express-rate-limit']) {
  assert.ok(pkg.dependencies?.[dep], `Missing dependency in package.json: ${dep}`);
}
console.log('  [PASS] package.json contains required dependencies (@google/genai, express, dotenv, helmet, express-rate-limit)');

// 3. Verify no API key, process.env, or secret is exposed in frontend files
const frontendFiles = ['public/index.html', 'public/script.js', 'public/style.css'];
for (const relPath of frontendFiles) {
  const content = fs.readFileSync(path.join(rootDir, relPath), 'utf8');
  assert.ok(!/process\.env/.test(content), `Frontend file must not access process.env: ${relPath}`);
  assert.ok(!/AIza[0-9A-Za-z_-]{20,}/.test(content), `Hardcoded Google API key pattern found in ${relPath}`);
}
console.log('  [PASS] Frontend files contain no API keys or process.env references');

// 4. Verify .gitignore excludes .env and node_modules
const gitignore = fs.readFileSync(path.join(rootDir, '.gitignore'), 'utf8');
assert.ok(gitignore.includes('.env'), '.gitignore must exclude .env');
assert.ok(gitignore.includes('node_modules'), '.gitignore must exclude node_modules');
console.log('  [PASS] .gitignore excludes .env and node_modules');

console.log('\nAll static & security validation checks passed!');
