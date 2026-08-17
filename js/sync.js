/* sync.js — multi-client transport for shared Play Mode games.
 *
 * Connects to a LAN relay (server/relay.js) over WebSocket. Each client drives its own
 * army but shares ONE game: every local engine action is broadcast as a log entry and
 * applied on the peer via engine.applyRemote (idempotent, keyed by globally-unique
 * src#seq ids). A joining client announces itself; the more-advanced peer answers with
 * a full snapshot which the joiner adopts — so joining never clobbers a game already in
 * progress. Ruleset agreement is checked up front via rulesdb.signature(); copyrighted
 * local text is never sent (it is not part of the engine state or the signature).
 *
 * Message envelope (JSON): { t, from, sig, ... }
 *   hello : { seat, name, lamport, len }   announce presence + how advanced my log is
 *   sync  : { snap }                        full engine snapshot for a joiner to adopt
 *   entry : { entry }                       a single engine log entry to apply
 */
window.Pal = window.Pal || {};
(function (Pal) {
  'use strict';
  var E = Pal.engine;
  var ws = null;
  var statusSubs = [];
  var s = { connected: false, url: '', seat: 'attacker', name: '', mismatch: false, peers: {} };

  function sig() { return (Pal.rulesdb && Pal.rulesdb.signature) ? Pal.rulesdb.signature() : ''; }
  function notify() { statusSubs.forEach(function (fn) { try { fn(state()); } catch (e) { } }); }
  function state() {
    return { connected: s.connected, url: s.url, seat: s.seat, name: s.name, mismatch: s.mismatch,
      peers: Object.keys(s.peers).map(function (k) { return s.peers[k]; }) };
  }
  function send(obj) {
    if (!ws || ws.readyState !== 1) return;
    obj.from = E.clientId(); obj.sig = sig();
    ws.send(JSON.stringify(obj));
  }

  // local rank = how advanced our shared log is (used to pick the canonical snapshot source)
  function localRank() { var snap = E.getSyncSnapshot(); return [snap.lamport || 0, (snap.log || []).length]; }
  function rankGt(a, b) { return a[0] !== b[0] ? a[0] > b[0] : a[1] > b[1]; }

  function init() {
    // Broadcast every locally-originated change. null entry = reset/adopt → send full snapshot.
    E.onLocal(function (entry) {
      if (!s.connected) return;
      if (entry) send({ t: 'entry', entry: entry });
      else send({ t: 'sync', snap: E.getSyncSnapshot() });
    });
  }

  function connect(url, opts) {
    opts = opts || {};
    disconnect();
    s.url = url; s.seat = opts.seat || s.seat; s.name = opts.name || s.name; s.peers = {}; s.mismatch = false;
    try { ws = new WebSocket(url); } catch (e) { Pal.util.toast('Bad relay URL', true); return; }

    ws.onopen = function () {
      s.connected = true;
      var r = localRank();
      send({ t: 'hello', seat: s.seat, name: s.name, lamport: r[0], len: r[1] });
      Pal.util.toast('Connected to game relay');
      notify();
    };
    ws.onclose = function () { s.connected = false; s.peers = {}; notify(); };
    ws.onerror = function () { Pal.util.toast('Relay connection error', true); };
    ws.onmessage = function (ev) {
      var msg; try { msg = JSON.parse(ev.data); } catch (e) { return; }
      if (!msg || msg.from === E.clientId()) return;          // ignore our own echoes
      handle(msg);
    };
    notify();
  }

  function handle(msg) {
    // track ruleset agreement
    if (msg.sig && msg.sig !== sig()) { if (!s.mismatch) { s.mismatch = true; Pal.util.toast('\u26a0 Peer is on a different ruleset \u2014 sync may diverge', true); } }

    if (msg.t === 'hello') {
      s.peers[msg.from] = { id: msg.from, seat: msg.seat, name: msg.name || msg.seat };
      // Reply so the newcomer learns about us too (the relay is dumb; no re-announce).
      send({ t: 'welcome', seat: s.seat, name: s.name });
      // The more-advanced peer answers a newcomer with a full snapshot (deterministic).
      var mine = localRank(), theirs = [msg.lamport || 0, msg.len || 0];
      var iRespond = rankGt(mine, theirs) || (!rankGt(theirs, mine) && E.clientId() > msg.from);
      if (iRespond) send({ t: 'sync', snap: E.getSyncSnapshot() });
      notify();
    } else if (msg.t === 'welcome') {
      s.peers[msg.from] = { id: msg.from, seat: msg.seat, name: msg.name || msg.seat };
      notify();
    } else if (msg.t === 'sync') {
      // Only adopt if the incoming snapshot is more advanced than ours (avoid clobbering).
      var ours = localRank(), inc = [(msg.snap && msg.snap.lamport) || 0, (msg.snap && msg.snap.log ? msg.snap.log.length : 0)];
      if (rankGt(inc, ours)) { E.adopt(msg.snap); Pal.util.toast('Game state synced from peer'); }
    } else if (msg.t === 'entry') {
      E.applyRemote(msg.entry);
    }
  }

  function disconnect() {
    if (ws) { try { ws.onclose = null; ws.close(); } catch (e) { } ws = null; }
    if (s.connected) { s.connected = false; s.peers = {}; notify(); }
  }

  function setSeat(seat) { s.seat = seat; if (s.connected) { var r = localRank(); send({ t: 'hello', seat: s.seat, name: s.name, lamport: r[0], len: r[1] }); } notify(); }

  Pal.sync = {
    init: init, connect: connect, disconnect: disconnect, setSeat: setSeat,
    isConnected: function () { return s.connected; },
    status: state,
    mySeat: function () { return s.seat; },
    onStatus: function (fn) { statusSubs.push(fn); return function () { statusSubs = statusSubs.filter(function (x) { return x !== fn; }); }; }
  };
})(window.Pal);
