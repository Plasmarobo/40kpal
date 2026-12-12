#!/usr/bin/env node
/* smoke-load.js — load an app's page the way a browser would and assert it wires up.
 *
 * The monorepo has no build step: each app's index.html lists its scripts in
 * dependency order, mixing app-local files with ../../packages/*. That makes two
 * things easy to break silently — a moved file (path no longer resolves) and a
 * reordered <script> (a module used before it is defined). This replays the exact
 * list from the HTML against a minimal DOM stub and reports what registered.
 *
 * Usage: node tools/smoke-load.js [apps/pal/index.html ...]
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const pages = process.argv.slice(2);
if (!pages.length) pages.push('apps/pal/index.html');

function stubDom() {
  const store = new Map();
  const el = () => ({
    style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    children: [], appendChild(c) { this.children.push(c); return c; }, append() {},
    addEventListener() {}, removeEventListener() {}, setAttribute() {}, getAttribute: () => null,
    querySelector: () => null, querySelectorAll: () => [], remove() {},
    innerHTML: '', textContent: '', value: '', checked: false, disabled: false, hidden: false
  });
  const doc = {
    readyState: 'loading',
    createElement: el, createDocumentFragment: el,
    getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
    addEventListener() {}, removeEventListener() {},
    body: el(), head: el(), documentElement: el()
  };
  return {
    document: doc,
    localStorage: {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: k => store.delete(k),
      clear: () => store.clear()
    },
    navigator: { userAgent: 'smoke', clipboard: null },
    location: { href: 'file:///smoke/index.html', protocol: 'file:', search: '' },
    matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }),
    setTimeout, clearTimeout, setInterval, clearInterval,
    requestAnimationFrame: fn => setTimeout(fn, 0),
    console, JSON, Math, Date, URL,
    fetch: () => Promise.reject(new Error('no network in smoke test')),
    CustomEvent: function () {}, Event: function () {},
    WebSocket: function () { this.addEventListener = function () {}; this.send = function () {}; this.close = function () {}; },
    crypto: { getRandomValues: a => a, randomUUID: () => 'smoke-uuid' },
    TextEncoder, TextDecoder,
    DecompressionStream: function () {}
  };
}

let failures = 0;

for (const page of pages) {
  const abs = path.join(ROOT, page);
  const dir = path.dirname(abs);
  console.log('\n=== ' + page + ' ===');
  if (!fs.existsSync(abs)) { console.log('  FAIL page not found'); failures++; continue; }

  const html = fs.readFileSync(abs, 'utf8');
  const srcs = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const links = [...html.matchAll(/<link[^>]+href="([^"]+)"/g)].map(m => m[1]);

  // 1. every referenced asset resolves on disk, relative to the page
  let missing = 0;
  for (const rel of srcs.concat(links)) {
    if (/^https?:/i.test(rel)) continue;
    if (!fs.existsSync(path.join(dir, rel))) { console.log('  FAIL missing asset: ' + rel); missing++; }
  }
  if (missing) { failures += missing; continue; }
  console.log('  ok   ' + (srcs.length + links.length) + ' assets resolve (' + srcs.length + ' scripts)');

  // 2. evaluate the scripts in the page's own order
  const sandbox = stubDom();
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  const ctx = vm.createContext(sandbox);
  for (const rel of srcs) {
    const file = path.join(dir, rel);
    try {
      new vm.Script(fs.readFileSync(file, 'utf8'), { filename: rel }).runInContext(ctx);
    } catch (e) {
      console.log('  FAIL ' + rel + ' threw at load: ' + e.message);
      failures++;
    }
  }

  const Pal = ctx.Pal || {};
  const mods = Object.keys(Pal).sort();
  console.log('  ok   Pal modules (' + mods.length + '): ' + mods.join(', '));

  // 3. the rules database actually took its seed data
  if (Pal.rulesdb && typeof Pal.rulesdb.all === 'function') {
    const types = ['edition', 'season', 'primary', 'secondary', 'deployment',
      'twist', 'gambit', 'challenger', 'secret', 'misery'];
    const counts = types
      .map(t => [t, (Pal.rulesdb.all(t) || []).length])
      .filter(([, n]) => n > 0)
      .map(([t, n]) => t + '=' + n);
    console.log('  ok   rulesdb: ' + (counts.join(' ') || '(empty)'));
    if (!(Pal.rulesdb.all('edition') || []).length) { console.log('  FAIL no editions registered'); failures++; }

    // 4. every season actually has its own cards. A season with no primaries is how
    //    Leviathan went missing: its cards collided with another season's ids.
    const DB = Pal.rulesdb;
    (DB.collisions ? DB.collisions() : []).forEach(c => {
      console.log('  FAIL id collision ' + c.key + ' (kept ' + c.kept + ', dropped ' + c.dropped + ')'); failures++;
    });
    DB.editions().forEach(ed => DB.seasons(ed.id).forEach(se => {
      const n = t => DB.all(t, { edition: ed.id, season: se.id }).filter(e => e.season === se.id).length;
      const row = ['primary', 'deployment', 'secondary', 'twist', 'gambit', 'secret', 'challenger', 'tournament', 'disposition']
        .map(t => [t, n(t)]).filter(([, k]) => k > 0).map(([t, k]) => t + '=' + k).join(' ');
      const ok = n('primary') > 0 && n('secondary') > 0 && n('deployment') > 0;
      console.log('  ' + (ok ? 'ok  ' : 'FAIL') + ' season ' + se.id + ': ' + (row || '(no cards)'));
      if (!ok) failures++;
      // tournament-pool missions must point at cards that exist in the same season
      DB.all('tournament', { edition: ed.id, season: se.id }).forEach(m => {
        [['primary', m.primary], ['deployment', m.deployment], ['twist', m.twist]].forEach(([t, id]) => {
          const hit = id && DB.get(t, id);
          if (id && (!hit || hit.season !== se.id)) {
            console.log('  FAIL ' + m.id + ' references missing ' + t + ' ' + id); failures++;
          }
        });
      });
    }));
  } else { console.log('  FAIL rulesdb.all() missing'); failures++; }
  if (!Pal.engine || typeof Pal.engine.dispatch !== 'function') {
    console.log('  FAIL Pal.engine.dispatch missing'); failures++;
  }
}

console.log(failures ? '\n' + failures + ' FAILURE(S)' : '\nSMOKE OK');
process.exit(failures ? 1 : 0);
