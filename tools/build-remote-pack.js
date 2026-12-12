#!/usr/bin/env node
/* build-remote-pack.js — regenerate packages/data/remote/mechanics-pack.json.
 *
 * That file is the payload the "Check for rules updates" button (Play Mode →
 * remotedb.js) fetches from this repo's `main` branch. It's just rulesdb's own
 * distributable MECHANICS pack (see rulesdb.js exportMechanics()) — text-agnostic,
 * copyright-safe — generated from the same data/*.js seed the app bundles, so
 * publishing an update is: edit data/*.js, run this script, commit, push.
 *
 * Loads the seed the same way smoke-load.js replays an app's <script> list (a
 * minimal DOM/localStorage stub under vm), then calls exportMechanics() and writes
 * the result. Usage: node tools/build-remote-pack.js
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'packages/data/remote/mechanics-pack.json');

const FILES = [
  'packages/core/util.js',
  'packages/core/rulesdb.js',
  'packages/data/10e/editions.js',
  'packages/data/10e/seasons.js',
  'packages/data/10e/leviathan.js',
  'packages/data/10e/pariah-nexus.js',
  'packages/data/10e/chapter-approved-2025-26.js',
  'packages/data/10e/extras.js',
  'packages/data/10e/detachments.js',
  'packages/data/11e/editions.js',
  'packages/data/11e/seasons.js',
  'packages/data/11e/chapter-approved-2026-27.js',
  'packages/data/11e/detachments.js'
];

function stubDom() {
  const store = new Map();
  return {
    localStorage: {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: k => store.delete(k),
      clear: () => store.clear()
    },
    console, JSON, Math, Date, Object, Array, String
  };
}

const sandbox = stubDom();
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
const ctx = vm.createContext(sandbox);

for (const rel of FILES) {
  const file = path.join(ROOT, rel);
  new vm.Script(fs.readFileSync(file, 'utf8'), { filename: rel }).runInContext(ctx);
}

const Pal = ctx.Pal;
Pal.rulesdb.init();
const pack = Pal.rulesdb.exportMechanics();

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, pack);
const parsed = JSON.parse(pack);
console.log('wrote ' + path.relative(ROOT, OUT) + ' — ' + parsed.entries.length + ' entries, signature ' + parsed.signature);
