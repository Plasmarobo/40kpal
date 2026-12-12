/* remotedb.js — optional network updates for the rules database.
 *
 * The bundled data/*.js is the offline-first default: it ships in every build and
 * needs no network. This module adds one thing on top of it: the ability to pull a
 * newer "mechanics pack" (rulesdb's own distributable JSON format — see the
 * MECHANICS pack docs in rulesdb.js) from a URL, so new missions/errata/detachments
 * can reach an already-installed app (including offline Electron builds) without a
 * new release.
 *
 * Nothing here ever fetches on its own. A fetch only happens when something calls
 * fetchNow() — wired to the "Check for rules updates" button in Play Mode (play.js).
 * That keeps the app's "100% local, no analytics" privacy stance: it phones home
 * only when the user asks it to, and only to read a static JSON file.
 *
 * PERSISTENCE
 *   The last successfully fetched pack is cached in localStorage (survives restarts,
 *   including the Electron build's disk-backed localStorage), so a session with no
 *   network still reuses it. applyCached() re-imports that cached pack on startup —
 *   call it after the bundled data/*.js seed has registered (register() is
 *   idempotent-additive; importMechanics() replaces by type+id+version), so a cached
 *   pack can supersede the bundled seed with newer entries.
 */
window.Pal = window.Pal || {};
(function (Pal) {
  'use strict';

  var CACHE_KEY = 'pal-remotedb-cache-v1';

  // Default source: this repo's own `main` branch. A maintainer updates
  // data/remote/mechanics-pack.json (regenerate with tools/build-remote-pack.js)
  // and every installed copy of the app can pick it up via the fetch button.
  var DEFAULT_SOURCE =
    'https://raw.githubusercontent.com/Plasmarobo/40kpal/main/packages/data/remote/mechanics-pack.json';

  function readCache() {
    try {
      var s = localStorage.getItem(CACHE_KEY);
      return s ? JSON.parse(s) : null;
    } catch (e) { return null; }
  }
  function writeCache(rec) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(rec)); } catch (e) { /* file:// or quota */ }
  }

  // What's cached right now (or null). Includes source/fetchedAt/entryCount but not
  // the full pack, so callers can show a status line cheaply.
  function status() {
    var rec = readCache();
    if (!rec) return null;
    return { source: rec.source, fetchedAt: rec.fetchedAt, entryCount: rec.entryCount, signature: rec.signature };
  }

  // Re-apply the last successfully fetched pack, with no network. Safe to call even
  // if nothing has ever been fetched (no-op).
  //
  // A cached pack generated before the bundled seed's date is stale: the app has been
  // updated since that fetch, so applying it would overwrite newer cards with older
  // ones. Drop it instead and fall back to the bundled seed.
  function applyCached() {
    var rec = readCache();
    if (rec && rec.pack) {
      if (isStale(rec.pack)) { try { localStorage.removeItem(CACHE_KEY); } catch (e) { /* ignore */ } return null; }
      Pal.rulesdb.importMechanics(rec.pack);
    }
    return status();
  }

  function isStale(pack) {
    var seed = Pal.rulesdb.seedDate && Pal.rulesdb.seedDate();
    return !!(seed && pack && pack.generated && pack.generated < seed);
  }

  function sourceUrl() { return (readCache() || {}).source || DEFAULT_SOURCE; }

  // Hit the network now. Resolves to the new status() on success; rejects with an
  // Error (network failure, bad JSON, wrong `kind`) and leaves the existing cache
  // (and registry) untouched.
  function fetchNow(url) {
    var source = url || sourceUrl();
    return fetch(source, { cache: 'no-store' }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.text();
    }).then(function (text) {
      var obj = JSON.parse(text);
      if (!obj || obj.kind !== 'pal-mechanics') throw new Error('Not a pal-mechanics pack');
      if (isStale(obj)) {
        throw new Error('The published rules (' + obj.generated + ') are older than this app’s bundled ' +
          'rules (' + Pal.rulesdb.seedDate() + '), so they were not applied');
      }
      if (!Pal.rulesdb.importMechanics(obj)) throw new Error('Import rejected');
      writeCache({
        source: source, fetchedAt: new Date().toISOString(),
        entryCount: (obj.entries || []).length, signature: obj.signature || null, pack: obj
      });
      return status();
    });
  }

  Pal.remotedb = {
    DEFAULT_SOURCE: DEFAULT_SOURCE,
    status: status, sourceUrl: sourceUrl,
    applyCached: applyCached, fetchNow: fetchNow
  };
})(window.Pal);
