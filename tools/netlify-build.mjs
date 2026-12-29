import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

console.log('Building Mortal Kombat XV...');

rmSync('netlify-public', { recursive: true, force: true });
mkdirSync('netlify-public');

const files = [
  'index.html',
  'assets',
  'mobile-assets',
  'animation-manifest.js',
  'mobile-profile.js',
  'manifest.webmanifest',
  'mobile-icon-192.png',
  'mobile-icon-512.png',
  'offline-assets.json',
  'offline-mobile-assets.json',
  'sw.js',
  'game.js',
  'intro.js',
  'mobile.js',
  'online.js',
  'online-transport.mjs',
  'phaser-mode.js',
  'style.css',
  'online.css'
];

for (const file of files) {
  if (existsSync(file)) {
    cpSync(file, resolve('netlify-public', file), {
      recursive: true,
      force: false
    });
    console.log('Copied:', file);
  }
}

console.log('Mortal Kombat XV build completed!');
