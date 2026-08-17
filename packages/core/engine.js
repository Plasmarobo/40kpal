/* engine.js — event-sourced game-state engine with a transparent, append-only
 * action log and unified undo/redo.
 *
 * PRINCIPLES
 *   - Every game action is recorded as a log entry. The log is APPEND-ONLY: nothing
 *     is ever removed or rewritten, so the history is fully transparent.
 *   - Every action is undoable. Undo (and redo) do NOT erase history — they append a
 *     new 'undo' / 'redo' entry that reverses / reapplies the referenced action. The
 *     log therefore reads as an honest record of everything that happened, including
 *     the corrections.
 *   - Built serializable + seat-attributed (entry.by) so the future multi-client layer
 *     can mirror the same log across machines (see applyRemote).
 *
 * TWO KINDS OF ACTION
 *   1. STATE actions (dispatch): mutate the shared serializable `state`. The engine
 *      diffs before/after into a minimal patch and stores it; undo reverses the patch.
 *      Use for engine-owned data (CP, VP, round, phase, unit marks, ...).
 *   2. EXTERNAL actions (dispatchExternal): for subsystems that own their own state
 *      (e.g. the chess clock). The entry stores before/after snapshots; undo/redo call
 *      a registered restorer for that subsystem. Keeps everything in ONE log + stack.
 *
 * ENTRY  { seq, ts, by, type, label, kind, ... }
 *   kind 'action'   : + patch:[{path,before,after}]
 *   kind 'external' : + subsystem, before, after
 *   kind 'undo'/'redo' : + ref (seq of the action it targets)
 */
window.Pal = window.Pal || {};
(function (Pal) {
  'use strict';
  var KEY = 'pal-engine-v2';
  var CLIENT_KEY = 'pal-engine-client-v1';

  var clientId = ensureClientId();
  var state = {};
  var log = [];
  var seq = 0;          // per-client monotonic counter
  var lamport = 0;      // logical clock for cross-client ordering
  var undoStack = [];   // uids of applied actions that can be undone (LIFO)
  var redoStack = [];   // uids of undone actions that can be redone (LIFO)
  var byUid = {};       // uid -> entry
  var subs = [];        // all changes (local + remote)
  var localSubs = [];   // locally-originated entries only (for the sync transport)
  var restorers = {};   // subsystem id -> fn(snapshot)
  var initDefaults = null;   // remembered for reset()
  var grouping = false, groupFrame = null, groupSeq = 0;   // transaction state

  function ensureClientId() {
    try {
      var id = localStorage.getItem(CLIENT_KEY);
      if (!id) { id = 'c' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4); localStorage.setItem(CLIENT_KEY, id); }
      return id;
    } catch (e) { return 'c' + Math.random().toString(36).slice(2, 10); }
  }
  function uid(e) { return e.src + '#' + e.seq; }
  function toFrame(x) { return typeof x === 'string' ? { label: '', uids: [x] } : x; }   // migrate old stacks

  /* ---------- JSON-state diff/patch helpers (objects recurse; arrays/leaves atomic) ---------- */
  function clone(x) { return x == null ? x : JSON.parse(JSON.stringify(x)); }
  function equal(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function isObj(x) { return x && typeof x === 'object' && !Array.isArray(x); }
  function changes(prev, next, path, acc) {
    if (equal(prev, next)) return acc;
    if (isObj(prev) && isObj(next)) {
      var keys = {};
      Object.keys(prev).forEach(function (k) { keys[k] = 1; });
      Object.keys(next).forEach(function (k) { keys[k] = 1; });
      Object.keys(keys).forEach(function (k) { changes(prev[k], next[k], path.concat(k), acc); });
    } else {
      acc.push({ path: path.slice(), before: clone(prev), after: clone(next) });
    }
    return acc;
  }
  function setPath(obj, path, val) {
    if (!path.length) return;
    var o = obj;
    for (var i = 0; i < path.length - 1; i++) { var k = path[i]; if (!isObj(o[k])) o[k] = {}; o = o[k]; }
    var last = path[path.length - 1];
    if (val === undefined) delete o[last]; else o[last] = clone(val);
  }
  function applyForward(patch) { patch.forEach(function (c) { setPath(state, c.path, c.after); }); }
  function applyReverse(patch) { patch.slice().reverse().forEach(function (c) { setPath(state, c.path, c.before); }); }

  /* ---------- recording ---------- */
  function record(e) {
    e.src = clientId; e.seq = ++seq; e.lamport = ++lamport; e.ts = Date.now();
    log.push(e); byUid[uid(e)] = e; return e;
  }
  function emit(entry) { subs.forEach(function (fn) { try { fn({ state: state, log: log, entry: entry }); } catch (e) { } }); }
  function emitLocal(entry) { localSubs.forEach(function (fn) { try { fn(entry); } catch (e) { } }); }
  // Push an applied local entry onto the undo stack. Inside a transaction, entries
  // accumulate into ONE frame so they undo/redo together (the log still records each).
  function pushEntry(e) {
    if (grouping) { e.group = groupFrame.group; e.groupLabel = groupFrame.label; groupFrame.uids.push(uid(e)); }
    else { undoStack.push({ label: e.label, uids: [uid(e)] }); redoStack.length = 0; }
  }

  // STATE action: mutate(state) is run on the live state; the diff is captured + logged.
  function dispatch(meta, mutate) {
    var prev = clone(state);
    mutate(state);
    var patch = changes(prev, state, [], []);
    if (!patch.length) { return null; }            // no-op → nothing to log
    var e = record({ kind: 'action', type: meta.type || 'action', by: meta.by || 'system', label: meta.label || meta.type || 'Action', patch: patch });
    pushEntry(e);
    persist(); emit(e); emitLocal(e); return e;
  }

  // EXTERNAL action: subsystem owns its state; we log before/after snapshots.
  function dispatchExternal(meta, before, after) {
    if (equal(before, after)) return null;
    var e = record({ kind: 'external', type: meta.type || 'external', by: meta.by || 'system', label: meta.label || meta.type || 'Action', subsystem: meta.subsystem, before: clone(before), after: clone(after) });
    pushEntry(e);
    persist(); emit(e); emitLocal(e); return e;
  }

  function restore(id, snap) { var fn = restorers[id]; if (fn) fn(clone(snap)); }

  function undo() {
    if (!undoStack.length) return null;
    var f = undoStack.pop();
    for (var i = f.uids.length - 1; i >= 0; i--) { var a = byUid[f.uids[i]]; if (!a) continue; if (a.kind === 'external') restore(a.subsystem, a.before); else applyReverse(a.patch); }
    var u = record({ kind: 'undo', refs: f.uids.slice(), label: 'Undo: ' + (f.label || 'action') });
    redoStack.push(f); persist(); emit(u); emitLocal(u); return u;
  }
  function redo() {
    if (!redoStack.length) return null;
    var f = redoStack.pop();
    for (var i = 0; i < f.uids.length; i++) { var a = byUid[f.uids[i]]; if (!a) continue; if (a.kind === 'external') restore(a.subsystem, a.after); else applyForward(a.patch); }
    var r = record({ kind: 'redo', refs: f.uids.slice(), label: 'Redo: ' + (f.label || 'action') });
    undoStack.push(f); persist(); emit(r); emitLocal(r); return r;
  }

  /* ---------- transactions: group several dispatches into one undo step ---------- */
  function begin(label) { if (grouping) return; grouping = true; groupFrame = { label: label || 'Actions', group: 'g' + (++groupSeq), uids: [] }; }
  function end() {
    if (!grouping) return;
    grouping = false; var f = groupFrame; groupFrame = null;
    if (f && f.uids.length) { undoStack.push(f); redoStack.length = 0; persist(); }
  }
  function transaction(label, fn) { begin(label); try { fn(); } finally { end(); } }

  /* ---------- multi-client: apply an entry authored on another client ---------- */
  function moveFrame(from, to, uids) {
    var key = uids.join(',');
    for (var i = 0; i < from.length; i++) { if (from[i].uids.join(',') === key) { to.push(from.splice(i, 1)[0]); return; } }
  }
  function applyRemote(entry) {
    if (!entry || !entry.src) return false;
    var u = uid(entry);
    if (byUid[u]) return false;                       // idempotent: already applied
    if (entry.kind === 'action' || entry.kind === 'external') {
      if (entry.kind === 'action') applyForward(entry.patch); else restore(entry.subsystem, entry.after);
      var top = undoStack[undoStack.length - 1];
      if (entry.group && top && top._group === entry.group) top.uids.push(u);
      else { undoStack.push({ label: entry.groupLabel || entry.label, uids: [u], _group: entry.group || null }); redoStack.length = 0; }
    } else if (entry.kind === 'undo') {
      var refs = entry.refs || []; for (var i = refs.length - 1; i >= 0; i--) { var a = byUid[refs[i]]; if (a) { a.kind === 'external' ? restore(a.subsystem, a.before) : applyReverse(a.patch); } }
      moveFrame(undoStack, redoStack, refs);
    } else if (entry.kind === 'redo') {
      var rf = entry.refs || []; for (var j = 0; j < rf.length; j++) { var b = byUid[rf[j]]; if (b) { b.kind === 'external' ? restore(b.subsystem, b.after) : applyForward(b.patch); } }
      moveFrame(redoStack, undoStack, rf);
    }
    log.push(entry); byUid[u] = entry;
    lamport = Math.max(lamport, entry.lamport || 0) + 1;
    persist(); emit(entry); return true;
  }

  // Full-state handshake helpers for a joining client.
  function getSyncSnapshot() {
    return clone({ state: state, log: log, lamport: lamport, undo: undoStack, redo: redoStack });
  }
  function adopt(snap) {
    if (!snap) return false;
    state = clone(snap.state || {});
    log = clone(snap.log || []);
    undoStack = (snap.undo || []).map(toFrame);
    redoStack = (snap.redo || []).map(toFrame);
    lamport = Math.max(lamport, snap.lamport || 0) + 1;
    byUid = {}; log.forEach(function (e) { byUid[uid(e)] = e; });
    persist(); emit(null);            // inbound only — do not echo back to peers
    return true;
  }

  /* ---------- persistence ---------- */
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify({ state: state, log: log, seq: seq, lamport: lamport, undo: undoStack, redo: redoStack })); }
    catch (e) { /* file:// / private mode */ }
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var d = JSON.parse(raw);
        state = d.state || {}; log = d.log || []; seq = d.seq || 0; lamport = d.lamport || 0;
        undoStack = (d.undo || []).map(toFrame); redoStack = (d.redo || []).map(toFrame);
        byUid = {}; log.forEach(function (e) { byUid[uid(e)] = e; });
      }
    } catch (e) { /* ignore */ }
  }

  // init(defaults): load persisted history; seed any missing top-level state keys.
  // init(defaults): load persisted history; fill any missing state keys (recursively,
  // so existing games gain newly-added fields like game.config / scoring).
  function deepDefaults(target, defs) {
    Object.keys(defs).forEach(function (k) {
      if (target[k] === undefined) target[k] = clone(defs[k]);
      else if (isObj(target[k]) && isObj(defs[k])) deepDefaults(target[k], defs[k]);
    });
  }
  function init(defaults) {
    load();
    if (defaults) { initDefaults = clone(defaults); deepDefaults(state, defaults); }
    persist();
    return Pal.engine;
  }

  function reset(defaults) {
    var d = defaults || initDefaults;
    state = d ? clone(d) : {};
    log = []; seq = 0; lamport = 0; undoStack = []; redoStack = []; byUid = {};
    persist(); emit(null); emitLocal(null);
  }

  /* ---------- accessors ---------- */
  function getState() { return clone(state); }
  function getLog() { return log.slice(); }
  function exportLog() {
    return JSON.stringify({ kind: 'pal-gamelog', v: 1, generated: new Date().toISOString(), state: state, log: log }, null, 2);
  }

  Pal.engine = {
    init: init, reset: reset,
    dispatch: dispatch, dispatchExternal: dispatchExternal,
    transaction: transaction, begin: begin, end: end,
    undo: undo, redo: redo,
    canUndo: function () { return undoStack.length > 0; },
    canRedo: function () { return redoStack.length > 0; },
    registerRestorer: function (id, fn) { restorers[id] = fn; },
    subscribe: function (fn) { subs.push(fn); return function () { subs = subs.filter(function (x) { return x !== fn; }); }; },
    onLocal: function (fn) { localSubs.push(fn); return function () { localSubs = localSubs.filter(function (x) { return x !== fn; }); }; },
    getState: getState, getLog: getLog, exportLog: exportLog,
    applyRemote: applyRemote, getSyncSnapshot: getSyncSnapshot, adopt: adopt,
    clientId: function () { return clientId; }
  };
})(window.Pal);
