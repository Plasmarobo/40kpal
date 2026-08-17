/* gametrack.js — Play Mode resource/score tracker + transparent Game Log.
 *
 * First real producers for the engine: Command Points and Victory Points per seat
 * (Attacker / Defender). Every adjustment is an engine STATE action, so it is logged
 * and undoable. The Game Log panel shows the full append-only history — including the
 * 'Undo:' / 'Redo:' entries — and can be exported for transparency.
 */
window.Pal = window.Pal || {};
(function (Pal) {
  'use strict';
  var U = Pal.util, esc = U.escapeHtml;
  var E = Pal.engine;
  var root = null;

  var KIND_BADGE = { action: '', undo: 'undo', redo: 'redo', external: 'clock' };

  function cap(s) { return String(s).charAt(0).toUpperCase() + String(s).slice(1); }

  function adjust(seat, key, delta) {
    var label = cap(seat) + ' ' + key.toUpperCase() + ' ' + (delta > 0 ? '+' : '') + delta;
    E.dispatch({ type: key, by: seat, label: label }, function (s) {
      s.seats = s.seats || {}; s.seats[seat] = s.seats[seat] || { cp: 0, vp: 0 };
      s.seats[seat][key] = Math.max(0, (s.seats[seat][key] || 0) + delta);
    });
  }

  function seatHtml(seat) {
    var st = E.getState(), v = (st.seats && st.seats[seat]) || { cp: 0, vp: 0 };
    function stepper(key, val) {
      return '<div class="gt-stat"><span class="gt-stat__k">' + key.toUpperCase() + '</span>' +
        '<button class="gt-step" data-seat="' + seat + '" data-key="' + key + '" data-d="-1" type="button">\u2212</button>' +
        '<span class="gt-stat__v">' + val + '</span>' +
        '<button class="gt-step" data-seat="' + seat + '" data-key="' + key + '" data-d="1" type="button">+</button></div>';
    }
    return '<div class="gt-seat"><div class="gt-seat__role">' + cap(seat) + '</div>' +
      stepper('cp', v.cp || 0) + stepper('vp', v.vp || 0) + '</div>';
  }

  function timeStr(ts) {
    var d = new Date(ts);
    return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ':' + ('0' + d.getSeconds()).slice(-2);
  }

  function logHtml() {
    var entries = E.getLog();
    if (!entries.length) return '<div class="gt-log__empty">No actions yet \u2014 adjust CP/VP or use the clock.</div>';
    var mine = E.clientId ? E.clientId() : null;
    return entries.slice().reverse().map(function (e) {
      var cls = e.kind === 'undo' ? 'is-undo' : e.kind === 'redo' ? 'is-redo' : '';
      var badge = KIND_BADGE[e.kind] ? '<span class="gt-le__badge gt-le__badge--' + e.kind + '">' + KIND_BADGE[e.kind] + '</span>' : '';
      var peer = (mine && e.src && e.src !== mine) ? '<span class="gt-le__badge gt-le__badge--peer">peer</span>' : '';
      var who = e.by && e.by !== 'system' ? '<span class="gt-le__by">' + esc(cap(e.by)) + '</span>' : '';
      return '<div class="gt-le ' + cls + '"><span class="gt-le__seq">#' + e.seq + '</span>' +
        '<span class="gt-le__time">' + timeStr(e.ts) + '</span>' + who + peer + badge +
        '<span class="gt-le__label">' + esc(e.label) + '</span></div>';
    }).join('');
  }

  function render() {
    if (!root) return;
    root.innerHTML =
      '<div class="gt">' +
        '<div class="gt-seats">' + seatHtml('attacker') + seatHtml('defender') + '</div>' +
        '<div class="gt-bar">' +
          '<button class="btn btn--ghost btn--xs" id="gtUndo" type="button"' + (E.canUndo() ? '' : ' disabled') + '>\u21b6 Undo</button>' +
          '<button class="btn btn--ghost btn--xs" id="gtRedo" type="button"' + (E.canRedo() ? '' : ' disabled') + '>\u21b7 Redo</button>' +
          '<span class="gt-bar__title">Game Log</span>' +
          '<span class="gt-bar__sp"></span>' +
          '<button class="btn btn--ghost btn--xs" id="gtExport" type="button">Export log</button>' +
          '<button class="btn btn--ghost btn--xs" id="gtNew" type="button">New game</button>' +
        '</div>' +
        '<div class="gt-log">' + logHtml() + '</div>' +
      '</div>';
    wire();
  }

  function download(name, text) {
    var blob = new Blob([text], { type: 'application/json' });
    var a = U.el('a', { href: URL.createObjectURL(blob), download: name });
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 0);
  }

  function wire() {
    root.querySelector('.gt-seats').addEventListener('click', function (e) {
      var b = e.target.closest('.gt-step'); if (!b) return;
      adjust(b.getAttribute('data-seat'), b.getAttribute('data-key'), parseInt(b.getAttribute('data-d'), 10));
    });
    root.querySelector('#gtUndo').addEventListener('click', function () { E.undo(); });
    root.querySelector('#gtRedo').addEventListener('click', function () { E.redo(); });
    root.querySelector('#gtExport').addEventListener('click', function () {
      download('pal-gamelog.json', E.exportLog()); U.toast('Exported full game log');
    });
    root.querySelector('#gtNew').addEventListener('click', function () {
      Pal.modal.confirm({ title: 'New game', message: 'Start a new game? This clears the log and resets CP/VP, missions, units and scoring. (The clock is separate.)', confirmLabel: 'New game', danger: true }, function () { E.reset(); });
    });
  }

  function init(container) {
    root = container;
    E.subscribe(function () { render(); });   // re-render on any logged change
    render();
  }

  Pal.gametrack = { init: init };
})(window.Pal);
