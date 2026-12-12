/* rulesdb.js — versioned, copyright-safe rules database for Play Mode.
 *
 * WHAT THIS IS
 *   A registry of *structural* Warhammer 40,000 reference data (editions, seasons,
 *   primary/secondary missions, twists, secret objectives, etc.) used by Play Mode.
 *   The data shipped in /data/*.js is deliberately copyright-safe: it carries names
 *   and structure (which are facts) plus short, original-worded summaries. The full
 *   official rules text is NEVER bundled — each entry's `text` is null in the seed.
 *   Players add the official wording locally; those additions live only in this
 *   browser (localStorage) and are import/exported as JSON, never committed.
 *
 * TWO-COMPONENT RULESETS (import/export as separate packages)
 *   1. MECHANICS pack  — text-agnostic: entry ids/versions, summaries, structured
 *      `effects`, scoring, flags. This does the heavy lifting and defines a single,
 *      consistent rules experience. It is safe to distribute and to sync between
 *      clients; `signature()` fingerprints exactly this layer.
 *        exportMechanics() / importMechanics()
 *   2. TEXT pack — the copyrighted official wording, keyed by entry. Manual import
 *      ONLY; never auto-synced and never part of the signature.
 *        exportText() / importText()
 *   The /data/*.js seed is simply the built-in default mechanics pack.
 *
 * MULTI-CLIENT NOTE
 *   Two clients sharing one game instance must resolve an identical ruleset.
 *   `Pal.rulesdb.signature()` returns a stable hash of the active edition/season and
 *   the set of resolved entry versions so peers can verify they agree before syncing.
 *   Local full-text overrides are intentionally excluded from the signature (they are
 *   cosmetic + copyright) so they never have to leave a machine.
 *
 * ENTRY SHAPE (registered by /data/*.js via Pal.rulesdb.register(entry|entries))
 *   {
 *     type:    'edition'|'season'|'primary'|'secondary'|'twist'|'misery'
 *              |'challenger'|'secret'|'gambit'|'deployment'|'disposition'
 *              |'tournament',
 *     id:      stable string, unique within (type) ACROSS ALL SEASONS. Card names
 *              repeat from season to season, so season files prefix their ids
 *              ('lev-', 'pn-', 'ca25-', 'e11-'). A second registration of an id that
 *              belongs to a different season or edition is dropped and reported by
 *              collisions(). Errata reuse the same id.
 *     legacyId: optional older id for the same card; init() moves local text, edits,
 *              and pins saved under it onto the new id.
 *     name:    display name (a fact).
 *     edition: edition id this belongs to (omit for type 'edition').
 *     season:  season id, when the entry is season-scoped (missions/secondaries).
 *     summary: short ORIGINAL-WORDED memory-jogger (safe to distribute).
 *     text:    full official wording — ALWAYS null in seed; filled locally only.
 *     version: errata id, ISO-ish 'YYYY-MM-DD' or null (= base). Latest wins.
 *     supersedes: optional note; informational only.
 *     effects: optional [ ...structured effect objects ] (see EFFECTS below).
 *     ...type-specific fields (deployment, category, drawable, scoring, deck, ...).
 *   }
 *
 * EFFECTS VOCABULARY (machine-readable hints the future game engine consumes)
 *   { kind:'reserves',  arriveFromTurn:2, mustArriveByTurn:3, destroyIfNot:true }
 *   { kind:'score',     phase:'command'|'end', cap:Number }
 *   { kind:'grantResource', toKeyword:'Aspect Warrior', resource:{ id,name,per:'unit'|'army'|'model' } }
 *   { kind:'modifyStat', toKeyword:'Adeptus Astartes', stat:'WS', op:'+'|'-'|'=', value:1, when:'...' }
 *   { kind:'deployment', name:'Crucible of Battle' }
 *   Unknown kinds are preserved untouched so the vocabulary can grow without churn.
 */
window.Pal = window.Pal || {};
(function (Pal) {
  'use strict';

  var LOCAL_KEY = 'pal-rulesdb-local-v1';
  var PREF_KEY = 'pal-rulesdb-prefs-v1';

  // entries[type][id] = [ ...versions sorted oldest→newest ]
  var entries = {};
  // local = { text:{ "type:id":"full text" }, edits:{ "type:id":{...patch} } }
  var local = blankLocal();
  // active selections + version pins
  var prefs = { edition: null, season: null, pins: {} /* "type:id": version */ };
  // registrations dropped because their id was already taken by another season/edition
  var collided = [];
  // newest "checked on" date declared by the bundled data files (see seedDate())
  var seedAsOf = null;

  function blankLocal() { return { text: {}, edits: {} }; }
  function key(type, id) { return type + ':' + id; }

  /* ---------- registration (called by data/*.js and importMechanics) ----------
     Idempotent: re-registering the same (type,id,version) is a no-op unless
     opts.replace is set (imported mechanics packs are authoritative and replace).
     The registry is text-agnostic — any bundled `text` is dropped to null here so
     copyrighted wording only ever lives in the local TEXT pack. */
  function register(entryOrList, opts) {
    var replace = !!(opts && opts.replace);
    var list = Array.isArray(entryOrList) ? entryOrList : [entryOrList];
    list.forEach(function (e) {
      if (!e || !e.type || !e.id) { return; }
      var byId = entries[e.type] || (entries[e.type] = {});
      var arr = byId[e.id] || (byId[e.id] = []);
      e.version = e.version || null;
      e.summary = e.summary || '';
      e.text = null;                           // mechanics registry holds no text
      var at = -1;
      for (var i = 0; i < arr.length; i++) { if (arr[i].version === e.version) { at = i; break; } }
      if (at >= 0 && !replace && (arr[at].season !== e.season || arr[at].edition !== e.edition)) {
        // Same id from a different season: this is the bug that hid a whole season's
        // cards behind another's. Keep the first one and make the clash visible.
        collided.push({ key: key(e.type, e.id), kept: arr[at].season || arr[at].edition || '-',
          dropped: e.season || e.edition || '-' });
        if (typeof console !== 'undefined') console.warn('[rulesdb] id collision ' + key(e.type, e.id) +
          ': kept ' + (arr[at].season || arr[at].edition) + ', dropped ' + (e.season || e.edition));
      }
      if (at >= 0) { if (replace) arr[at] = e; }
      else { arr.push(e); arr.sort(cmpVersion); }
    });
    return Pal.rulesdb;
  }

  function collisions() { return collided.slice(); }

  // Data files declare the date their content was last checked; the newest wins. A
  // fetched or cached mechanics pack generated before this date is older than the
  // bundled seed, so remotedb skips it instead of letting it overwrite newer data.
  function seedDate(d) {
    if (d && (!seedAsOf || d > seedAsOf)) seedAsOf = d;
    return seedAsOf;
  }

  // base (null) sorts first; otherwise ascending by version string; stable for ties.
  function cmpVersion(a, b) {
    var av = a.version, bv = b.version;
    if (av === bv) return 0;
    if (av == null) return -1;
    if (bv == null) return 1;
    return av < bv ? -1 : 1;
  }

  /* ---------- version resolution ---------- */
  // Resolve the active version of an entry: a pinned version if set, else newest.
  function pick(type, id) {
    var arr = (entries[type] || {})[id];
    if (!arr || !arr.length) return null;
    var pin = prefs.pins[key(type, id)];
    if (pin != null) {
      for (var i = 0; i < arr.length; i++) if (arr[i].version === pin) return arr[i];
    }
    return arr[arr.length - 1];
  }

  // Merge local text/edit overrides onto a resolved entry (non-destructive copy).
  function resolve(type, id) {
    var base = pick(type, id);
    if (!base) return null;
    var out = shallow(base);
    var k = key(type, id);
    var edit = local.edits[k];
    if (edit) Object.keys(edit).forEach(function (p) { out[p] = edit[p]; });
    if (local.text[k] != null) out.text = local.text[k];
    out.hasLocalText = local.text[k] != null;
    out.versions = ((entries[type] || {})[id] || []).map(function (e) { return e.version; });
    out.pinned = prefs.pins[k] != null ? prefs.pins[k] : null;
    return out;
  }
  function shallow(o) { var c = {}; Object.keys(o).forEach(function (k) { c[k] = o[k]; }); return c; }

  /* ---------- queries ---------- */
  function ids(type) { return Object.keys(entries[type] || {}); }

  // all(type, { season, edition }) → resolved entries, filtered + sorted by name.
  function all(type, opts) {
    opts = opts || {};
    var ed = opts.edition !== undefined ? opts.edition : prefs.edition;
    var se = opts.season !== undefined ? opts.season : undefined;
    return ids(type).map(function (id) { return resolve(type, id); })
      .filter(function (e) {
        if (ed && e.edition && e.edition !== ed) return false;
        if (se !== undefined && se !== null && e.season && e.season !== se) return false;
        return true;
      })
      .sort(function (a, b) { return String(a.name).localeCompare(String(b.name)); });
  }
  function get(type, id) { return resolve(type, id); }

  function editions() { return all('edition', { edition: null }); }
  // Seasons list in release order (oldest first) rather than by name.
  function seasons(editionId) {
    return all('season', { edition: editionId !== undefined ? editionId : prefs.edition })
      .sort(function (a, b) { return String(a.released || '').localeCompare(String(b.released || '')); });
  }

  /* ---------- active edition / season ---------- */
  function activeEdition() { return prefs.edition; }
  function activeSeason() { return prefs.season; }
  function setActiveEdition(id) { prefs.edition = id || null; savePrefs(); }
  function setActiveSeason(id) {
    prefs.season = id || null;
    var s = id ? pick('season', id) : null;
    if (s && s.edition) prefs.edition = s.edition;   // keep edition consistent
    savePrefs();
  }

  /* ---------- version pinning ---------- */
  function pin(type, id, version) {
    var k = key(type, id);
    if (version == null) delete prefs.pins[k]; else prefs.pins[k] = version;
    savePrefs();
  }

  /* ---------- local overrides (full text + per-entry edits) ---------- */
  function setLocalText(type, id, text) {
    var k = key(type, id);
    text = (text == null ? '' : String(text)).trim();
    if (text) local.text[k] = text; else delete local.text[k];
    saveLocal();
  }
  function getLocalText(type, id) { return local.text[key(type, id)] || null; }
  function setLocalEdit(type, id, patch) {
    var k = key(type, id);
    local.edits[k] = Object.assign({}, local.edits[k] || {}, patch || {});
    saveLocal();
  }
  function clearLocal(type, id) {
    var k = key(type, id);
    delete local.text[k]; delete local.edits[k]; saveLocal();
  }

  /* ---------- effects helper (for the future engine) ---------- */
  function effectsFor(type, id) {
    var e = resolve(type, id);
    return (e && e.effects) ? e.effects.slice() : [];
  }
  // Collect every effect of a given kind across a set of resolved entries.
  function collectEffects(resolvedList, kind) {
    var out = [];
    (resolvedList || []).forEach(function (e) {
      (e.effects || []).forEach(function (fx) { if (!kind || fx.kind === kind) out.push({ from: e, effect: fx }); });
    });
    return out;
  }

  /* ---------- signature (cross-client agreement) ---------- */
  // A stable string fingerprint of the *shared* ruleset: active edition/season plus
  // every resolved entry's id+version. Excludes local text/edits by design.
  function signature() {
    var parts = ['ed=' + (prefs.edition || ''), 'se=' + (prefs.season || '')];
    Object.keys(entries).sort().forEach(function (type) {
      ids(type).sort().forEach(function (id) {
        var base = pick(type, id);
        parts.push(type + ':' + id + '@' + (base ? (base.version || '0') : '-'));
      });
    });
    return 'rdb1|' + hash(parts.join('\n'));
  }
  // tiny FNV-1a 32-bit hash → hex (no crypto needed; collision risk is irrelevant here)
  function hash(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
    }
    return ('00000000' + h.toString(16)).slice(-8);
  }

  /* ---------- persistence ---------- */
  function loadLocal() {
    try { var s = localStorage.getItem(LOCAL_KEY); local = s ? JSON.parse(s) : blankLocal(); }
    catch (e) { local = blankLocal(); }
    local.text = local.text || {}; local.edits = local.edits || {};
  }
  function saveLocal() { try { localStorage.setItem(LOCAL_KEY, JSON.stringify(local)); } catch (e) { /* file:// */ } }
  function loadPrefs() {
    try { var s = localStorage.getItem(PREF_KEY); if (s) prefs = Object.assign(prefs, JSON.parse(s)); }
    catch (e) { /* ignore */ }
    prefs.pins = prefs.pins || {};
  }
  function savePrefs() { try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) { /* file:// */ } }

  function parseMaybe(o) {
    if (typeof o === 'string') { try { return JSON.parse(o); } catch (e) { return null; } }
    return o;
  }
  function stripText(e) { var c = shallow(e); c.text = null; return c; }

  /* --- Component 1: copyrighted TEXT pack (manual only, never auto-synced) --- */
  function exportText() {
    return JSON.stringify({
      kind: 'pal-textpack', v: 1, generated: new Date().toISOString().slice(0, 10),
      text: local.text
    }, null, 2);
  }
  // Accepts a { kind:'pal-textpack', text:{...} } package or a raw { "type:id":"text" } map.
  function importText(obj, opts) {
    obj = parseMaybe(obj); if (!obj) return false;
    var incoming = obj.text || (obj.kind ? {} : obj);
    if (opts && opts.merge) Object.assign(local.text, incoming);
    else local.text = Object.assign({}, incoming);
    saveLocal(); return true;
  }
  function resetText() { local.text = {}; saveLocal(); }

  /* --- Component 2: text-agnostic MECHANICS pack (distributable + syncable;
         this is the layer signature() fingerprints) --- */
  function exportMechanics() {
    var list = [];
    Object.keys(entries).forEach(function (type) {
      Object.keys(entries[type]).forEach(function (id) {
        entries[type][id].forEach(function (e) { list.push(stripText(e)); });
      });
    });
    return JSON.stringify({
      kind: 'pal-mechanics', v: 1, generated: new Date().toISOString().slice(0, 10),
      edition: prefs.edition, season: prefs.season, signature: signature(),
      entries: list, overrides: { edits: local.edits, pins: prefs.pins }
    }, null, 2);
  }
  function importMechanics(obj) {
    obj = parseMaybe(obj); if (!obj) return false;
    (obj.entries || []).forEach(function (e) { register(stripText(e), { replace: true }); });
    if (obj.overrides) {
      if (obj.overrides.edits) local.edits = Object.assign(local.edits, obj.overrides.edits);
      if (obj.overrides.pins) prefs.pins = Object.assign(prefs.pins, obj.overrides.pins);
    }
    saveLocal(); savePrefs(); return true;
  }
  function resetMechanicsOverrides() { local.edits = {}; prefs.pins = {}; saveLocal(); savePrefs(); }

  // Move local text/edits/pins saved under an entry's legacyId onto its current id.
  // Only fills gaps: anything already saved under the new id wins.
  function migrateLegacyIds() {
    var moved = 0;
    Object.keys(entries).forEach(function (type) {
      Object.keys(entries[type]).forEach(function (id) {
        var list = entries[type][id], e = list[list.length - 1];
        if (!e.legacyId || e.legacyId === id) return;
        var from = key(type, e.legacyId), to = key(type, id);
        [local.text, local.edits, prefs.pins].forEach(function (bag) {
          if (bag[from] != null && bag[to] == null) { bag[to] = bag[from]; delete bag[from]; moved++; }
        });
      });
    });
    if (moved) { saveLocal(); savePrefs(); }
    return moved;
  }

  // Called once after all data/*.js have registered. Picks sensible defaults.
  function init() {
    loadPrefs();
    loadLocal();
    migrateLegacyIds();
    // A saved season that no longer exists falls back to the default below.
    if (prefs.season && !pick('season', prefs.season)) prefs.season = null;
    if (!prefs.edition) {
      var eds = editions();
      var def = eds.filter(function (e) { return e.isDefault; })[0] || eds[eds.length - 1];
      if (def) prefs.edition = def.id;
    }
    if (!prefs.season) {
      var ss = seasons();
      var ds = ss.filter(function (s) { return s.isDefault; })[0] || ss[ss.length - 1];
      if (ds) { prefs.season = ds.id; if (ds.edition) prefs.edition = ds.edition; }
    }
    savePrefs();
    return Pal.rulesdb;
  }

  Pal.rulesdb = {
    register: register,
    init: init,
    collisions: collisions,
    seedDate: seedDate,
    // queries
    all: all, get: get, ids: ids, resolve: resolve,
    editions: editions, seasons: seasons,
    // active selection
    activeEdition: activeEdition, activeSeason: activeSeason,
    setActiveEdition: setActiveEdition, setActiveSeason: setActiveSeason,
    pin: pin,
    // local overrides
    setLocalText: setLocalText, getLocalText: getLocalText,
    setLocalEdit: setLocalEdit, clearLocal: clearLocal,
    // two-component import/export
    exportText: exportText, importText: importText, resetText: resetText,
    exportMechanics: exportMechanics, importMechanics: importMechanics,
    resetMechanicsOverrides: resetMechanicsOverrides,
    // effects + sync
    effectsFor: effectsFor, collectEffects: collectEffects,
    signature: signature
  };
})(window.Pal);
