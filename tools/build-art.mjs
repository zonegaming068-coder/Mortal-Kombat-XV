import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const root = resolve('.');
const qualityFile = join(root, 'art-quality.json');
const stateFile = join(root, '.art-build-state.json');
const sourceRoot = join(root, 'source-art');
const cwebpCli = join(root, 'node_modules', 'cwebp-bin', 'cli.js');

const qualityConfig = JSON.parse(readFileSync(qualityFile, 'utf8'));
const defaultQuality = qualityConfig.defaultQuality;
const overrides = new Map((qualityConfig.overrides || []).map(entry => [entry.path, entry]));
const previousState = existsSync(stateFile)
  ? JSON.parse(readFileSync(stateFile, 'utf8'))
  : {};
const state = {};

if (![75, 85].includes(defaultQuality)) {
  throw new Error('art-quality.json defaultQuality must be 75 or 85');
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

function hash(file) {
  return createHash('sha256').update(readFileSync(file)).digest('hex');
}

function isWebP(file) {
  const data = readFileSync(file);
  return data.length >= 12
    && data.toString('ascii', 0, 4) === 'RIFF'
    && data.toString('ascii', 8, 12) === 'WEBP';
}

function qualityFor(path) {
  const override = overrides.get(path);
  if (override && ![75, 85].includes(override.quality)) {
    throw new Error(`Invalid quality for ${path}`);
  }
  return override?.quality ?? defaultQuality;
}

const masters = walk(sourceRoot).filter(file => file.endsWith('.png'));
if (!masters.length) throw new Error('No PNG masters found under source-art/');

for (const master of masters) {
  const relativePath = relative(sourceRoot, master).replaceAll('\\', '/');
  const shippedPath = join(root, relativePath.replace(/\.png$/, '.webp'));
  const quality = qualityFor(relativePath);
  const sourceHash = hash(master);
  const key = relativePath;
  const unchanged = previousState[key]?.hash === sourceHash
    && previousState[key]?.quality === quality;

  if (!unchanged || !existsSync(shippedPath)) {
    mkdirSync(dirname(shippedPath), { recursive: true });
    const args = [
      cwebpCli,
      '-q', String(quality),
      '-sharp_yuv',
      '-alpha_q', quality === 85 ? '100' : '90',
      '-m', '4',
      master,
      '-o', shippedPath
    ];
    const result = spawnSync(process.execPath, args, { stdio: 'inherit' });
    if (result.status !== 0) {
      throw new Error(`cwebp failed for ${relativePath}`);
    }
  }

  if (!existsSync(shippedPath) || statSync(shippedPath).size === 0 || !isWebP(shippedPath)) {
    throw new Error(`Missing shipped WebP for ${relativePath}`);
  }
  state[key] = { hash: sourceHash, quality };
}

for (const [path, entry] of overrides) {
  if (!existsSync(join(sourceRoot, path))) {
    throw new Error(`Quality override has no master: ${path}`);
  }
  if (!entry.reason) {
    throw new Error(`Quality override needs a reason: ${path}`);
  }
}

writeFileSync(stateFile, `${JSON.stringify(state, null, 2)}\n`);
console.log(`Built ${masters.length} WebP sprite sheets.`);
