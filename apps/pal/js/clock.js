/* clock.js — Play Mode chess clock. Tracks Attacker / Defender time with optional
 * per-player budgets, penalties, and alarms.
 *
 * DESIGN
 *   Self-contained and SERIALIZABLE (getState/setState + onChange) so the future
 *   multi-client sync can drive it from either seat and mirror it across machines.
 *   It renders its static DOM once and then only mutates the live time displays on a
 *   250ms tick, so it never clobbers inputs or fights play.js's re-renders.
 *
 *   Time accrual: only the active side runs. `anchor` (in-memory only) is the epoch
 *   when the current active segment began; committed time lives in sides[x].totalMs
 *   (and turnMs for the current turn). Offline time is never credited — reloading
 *   restores totals but starts PAUSED.
 */
window.Pal = window.Pal || {};
(function (Pal) {
  'use strict';
  var U = Pal.util;
  var KEY = 'pal-clock-v1';
  var MIN = 60000;

  function defState() {
    return {
      mode: 'countup',          // 'countup' | 'countdown'
      budgetMs: 75 * MIN,       // per-player budget (countdown)
      warnMs: 5 * MIN,          // countdown: warn when remaining <= this
      perTurnMs: 0,             // countup: warn when a single turn exceeds this (0 = off)
      penalty: 'overtime',      // 'none' | 'flag' | 'overtime'
      penaltyNote: '',          // free-text reminder surfaced when a side is over time
      sound: true,
      active: null,             // 'attacker' | 'defender' | null
      running: false,
      sides: {
        attacker: side(), defender: side()
      }
    };
  }
  function side() { return { totalMs: 0, turnMs: 0, turns: 0, flagged: false, warnFired: false, upFired: false }; }

  var st = defState();
  var anchor = 0;     // epoch of current active segment (in-memory only; not persisted live)
  var timer = null;
  var els = {};
  var onChange = null;
  var audio = null;
  var restoring = false;   // true while the engine is restoring a snapshot (don't re-log)

  /* ---------- time helpers ---------- */
  function now() { return Date.now(); }
  function commit() {
    if (st.running && st.active && anchor) {
      var d = now() - anchor;
      st.sides[st.active].totalMs += d;
      st.sides[st.active].turnMs += d;
      anchor = now();
    }
  }
  function live(s) {
    var base = st.sides[s].totalMs;
    if (st.running && st.active === s && anchor) base += now() - anchor;
    return base;
  }
  function liveTurn(s) {
    var base = st.sides[s].turnMs;
    if (st.running && st.active === s && anchor) base += now() - anchor;
    return base;
  }
  function fmt(ms) {
    ms = Math.max(0, Math.round(ms / 1000));
    var h = Math.floor(ms / 3600), m = Math.floor((ms % 3600) / 60), s = ms % 60;
    var mm = (m < 10 && h ? '0' : '') + m, ss = (s < 10 ? '0' : '') + s;
    return (h ? h + ':' : '') + mm + ':' + ss;
  }

  /* ---------- transitions ---------- */
  function becomeActive(s) {
    commit();
    if (st.active !== s) {
      st.sides[s].turnMs = 0; st.sides[s].turns++;
      resetFlags(s);
      st.active = s;
    }
    anchor = now();
    st.running = true;
    changed();
  }
  function pass() { becomeActive(st.active === 'attacker' ? 'defender' : 'attacker'); }
  function pause() { commit(); st.running = false; anchor = 0; changed(); }
  function resume() { if (!st.active) st.active = 'attacker'; anchor = now(); st.running = true; changed(); }
  function toggle() { if (st.running) pause(); else { ensureAudio(); resume(); } }
  function resetFlags(s) { var x = st.sides[s]; x.warnFired = false; x.upFired = false; x.flagged = false; }
  function reset() {
    var keep = { mode: st.mode, budgetMs: st.budgetMs, warnMs: st.warnMs, perTurnMs: st.perTurnMs, penalty: st.penalty, penaltyNote: st.penaltyNote, sound: st.sound };
    st = defState();
    Object.keys(keep).forEach(function (k) { st[k] = keep[k]; });
    anchor = 0;
    changed();
  }

  /* ---------- alarms ---------- */
  function ensureAudio() {
    if (audio || !st.sound) return;
    try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audio = null; }
  }
  function beep(freq, dur) {
    if (!st.sound) return;
    ensureAudio(); if (!audio) return;
    try {
      var o = audio.createOscillator(), g = audio.createGain();
      o.type = 'sine'; o.frequency.value = freq || 880;
      o.connect(g); g.connect(audio.destination);
      var t = audio.currentTime;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.25, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 180) / 1000);
      o.start(t); o.stop(t + (dur || 180) / 1000 + 0.02);
    } catch (e) { /* ignore */ }
  }
  function checkAlarms() {
    if (!st.running || !st.active) return;
    var s = st.sides[st.active];
    if (st.mode === 'countdown') {
      var rem = st.budgetMs - live(st.active);
      if (rem <= 0 && !s.upFired) { s.upFired = true; beep(440, 600); applyPenalty(st.active); }
      else if (st.warnMs > 0 && rem <= st.warnMs && rem > 0 && !s.warnFired) { s.warnFired = true; beep(1320, 220); }
    } else if (st.perTurnMs > 0) {
      if (liveTurn(st.active) >= st.perTurnMs && !s.upFired) { s.upFired = true; beep(1100, 300); }
    }
  }
  function applyPenalty(sideKey) {
    if (st.penalty === 'flag') { st.sides[sideKey].flagged = true; pause(); }
    // 'overtime' keeps running (display shows +overtime); 'none' just alarms.
  }

  /* ---------- persistence + sync hooks ---------- */
  function save() { commit(); try { localStorage.setItem(KEY, JSON.stringify(serializable())); } catch (e) { /* file:// */ } }
  function serializable() {
    return {
      mode: st.mode, budgetMs: st.budgetMs, warnMs: st.warnMs, perTurnMs: st.perTurnMs,
      penalty: st.penalty, penaltyNote: st.penaltyNote, sound: st.sound,
      active: st.active, running: st.running, sides: st.sides
    };
  }
  function load() {
    try { var raw = localStorage.getItem(KEY); if (raw) { st = Object.assign(defState(), JSON.parse(raw)); } }
    catch (e) { st = defState(); }
    st.sides = st.sides || {}; st.sides.attacker = Object.assign(side(), st.sides.attacker);
    st.sides.defender = Object.assign(side(), st.sides.defender);
    st.running = false; anchor = 0;   // never credit offline time
  }
  function getState() { commit(); return JSON.parse(JSON.stringify(serializable())); }
  function setState(obj, opts) {
    if (!obj) return;
    st = Object.assign(defState(), obj);
    st.sides.attacker = Object.assign(side(), st.sides.attacker);
    st.sides.defender = Object.assign(side(), st.sides.defender);
    anchor = st.running ? now() : 0;
    renderStatic(); renderDynamic();
    if (!(opts && opts.silent)) save();
  }
  function changed() { save(); renderDynamic(); if (onChange) onChange(getState()); }

  /* ---------- UI ---------- */
  function sideCardHtml(key, label) {
    return '<button class="clk__side" data-side="' + key + '" type="button">' +
      '<div class="clk__role">' + label + '</div>' +
      '<div class="clk__time">\u2014</div>' +
      '<div class="clk__sub"><span class="clk__turn">turn 0:00</span> &middot; <span class="clk__turns">0 turns</span></div>' +
      '<div class="clk__flagbadge">FLAG \u2014 over time</div>' +
      '</button>';
  }
  function renderStatic() {
    var c = els.root; if (!c) return;
    c.innerHTML =
      '<div class="clk">' +
        '<div class="clk__status"><span id="clkStatus">Paused</span></div>' +
        '<div class="clk__sides">' +
          sideCardHtml('attacker', 'Attacker') +
          '<button class="clk__pass" id="clkPass" type="button" title="Pass to the other player">PASS &#8644;</button>' +
          sideCardHtml('defender', 'Defender') +
        '</div>' +
        '<div class="clk__penalty is-hidden" id="clkPenalty"></div>' +
        '<div class="clk__controls">' +
          '<button class="btn" id="clkStart" type="button">Start</button>' +
          '<button class="btn btn--ghost" id="clkReset" type="button">Reset</button>' +
          '<button class="btn btn--ghost btn--xs" id="clkGear" type="button">\u2699 Settings</button>' +
        '</div>' +
        '<div class="clk__settings is-hidden" id="clkSettings">' +
          '<label class="ctl">Mode <select id="clkMode">' +
            '<option value="countup">Count up</option><option value="countdown">Count down (budget)</option>' +
          '</select></label>' +
          '<label class="ctl" data-when="countdown">Budget / player <input id="clkBudget" type="number" min="1" step="1"> min</label>' +
          '<label class="ctl" data-when="countdown">Warn at <input id="clkWarn" type="number" min="0" step="1"> min left</label>' +
          '<label class="ctl" data-when="countup">Per-turn warn <input id="clkPerTurn" type="number" min="0" step="1"> min (0=off)</label>' +
          '<label class="ctl">On timeout <select id="clkPenaltyMode">' +
            '<option value="none">Alarm only</option><option value="flag">Flag (stop clock)</option><option value="overtime">Count overtime</option>' +
          '</select></label>' +
          '<label class="ctl">Penalty note <input id="clkPenaltyNote" type="text" placeholder="e.g. \u22121 CP / \u2212VP"></label>' +
          '<label class="chk-inline"><input type="checkbox" id="clkSound"> Sound</label>' +
        '</div>' +
      '</div>';
    cacheEls();
    syncSettingsInputs();
    wire();
  }
  function cacheEls() {
    var c = els.root;
    ['attacker', 'defender'].forEach(function (k) {
      var card = c.querySelector('.clk__side[data-side="' + k + '"]');
      els[k] = { card: card, time: card.querySelector('.clk__time'), turn: card.querySelector('.clk__turn'), turns: card.querySelector('.clk__turns') };
    });
    els.status = c.querySelector('#clkStatus');
    els.start = c.querySelector('#clkStart');
    els.penalty = c.querySelector('#clkPenalty');
    els.settings = c.querySelector('#clkSettings');
  }
  function syncSettingsInputs() {
    var c = els.root;
    c.querySelector('#clkMode').value = st.mode;
    c.querySelector('#clkBudget').value = Math.round(st.budgetMs / MIN);
    c.querySelector('#clkWarn').value = Math.round(st.warnMs / MIN);
    c.querySelector('#clkPerTurn').value = Math.round(st.perTurnMs / MIN);
    c.querySelector('#clkPenaltyMode').value = st.penalty;
    c.querySelector('#clkPenaltyNote').value = st.penaltyNote || '';
    c.querySelector('#clkSound').checked = !!st.sound;
    applyModeVisibility();
  }
  function applyModeVisibility() {
    var c = els.root;
    Array.prototype.forEach.call(c.querySelectorAll('.ctl[data-when]'), function (el) {
      el.style.display = el.getAttribute('data-when') === st.mode ? '' : 'none';
    });
  }
  function renderDynamic() {
    if (!els.root || !els.attacker) return;
    ['attacker', 'defender'].forEach(function (k) {
      var s = st.sides[k], total = live(k), turn = liveTurn(k), isActive = st.active === k;
      els[k].card.classList.toggle('is-active', isActive && st.running);
      els[k].card.classList.toggle('is-paused', isActive && !st.running);
      els[k].card.classList.toggle('is-flag', !!s.flagged);
      var over = false, disp;
      if (st.mode === 'countdown') {
        var rem = st.budgetMs - total;
        if (rem < 0) { over = true; disp = '+' + fmt(-rem); } else disp = fmt(rem);
      } else {
        disp = fmt(total);
        over = st.perTurnMs > 0 && turn >= st.perTurnMs;
      }
      els[k].time.textContent = disp;
      els[k].time.classList.toggle('is-over', over);
      els[k].turn.textContent = 'turn ' + fmt(turn);
      els[k].turns.textContent = s.turns + (s.turns === 1 ? ' turn' : ' turns');
    });
    els.status.textContent = st.active
      ? (cap(st.active) + (st.running ? ' \u2014 running' : ' \u2014 paused'))
      : 'Ready';
    els.start.textContent = st.running ? 'Pause' : (st.active ? 'Resume' : 'Start');
    renderPenalty();
  }
  function renderPenalty() {
    var over = ['attacker', 'defender'].filter(function (k) {
      if (st.sides[k].flagged) return true;
      if (st.mode === 'countdown') return (st.budgetMs - live(k)) < 0;
      return st.perTurnMs > 0 && liveTurn(k) >= st.perTurnMs && st.active === k;
    });
    if (!over.length || st.penalty === 'none' && !st.penaltyNote) {
      els.penalty.classList.add('is-hidden'); return;
    }
    var note = st.penaltyNote ? ' \u2014 penalty: ' + U.escapeHtml(st.penaltyNote) : '';
    els.penalty.classList.remove('is-hidden');
    els.penalty.innerHTML = '\u26a0 ' + over.map(cap).join(' & ') + ' over time' + note;
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function wire() {
    var c = els.root;
    c.querySelector('.clk__sides').addEventListener('click', function (e) {
      var card = e.target.closest('.clk__side');
      if (card) { ensureAudio(); uiActivate(card.getAttribute('data-side')); return; }
      if (e.target.closest('#clkPass')) { ensureAudio(); uiPass(); }
    });
    c.querySelector('#clkStart').addEventListener('click', uiToggle);
    c.querySelector('#clkReset').addEventListener('click', function () {
      if (Pal.modal) Pal.modal.confirm({ title: 'Reset clocks', message: 'Reset both clocks to zero? (settings are kept)', confirmLabel: 'Reset' }, uiReset);
      else if (confirm('Reset both clocks to zero? (settings are kept)')) uiReset();
    });
    c.querySelector('#clkGear').addEventListener('click', function () {
      els.settings.classList.toggle('is-hidden');
    });
    // settings
    c.querySelector('#clkMode').addEventListener('change', function () { st.mode = this.value; applyModeVisibility(); flagsReset(); changed(); });
    c.querySelector('#clkBudget').addEventListener('change', function () { st.budgetMs = Math.max(1, +this.value || 1) * MIN; flagsReset(); changed(); });
    c.querySelector('#clkWarn').addEventListener('change', function () { st.warnMs = Math.max(0, +this.value || 0) * MIN; flagsReset(); changed(); });
    c.querySelector('#clkPerTurn').addEventListener('change', function () { st.perTurnMs = Math.max(0, +this.value || 0) * MIN; flagsReset(); changed(); });
    c.querySelector('#clkPenaltyMode').addEventListener('change', function () { st.penalty = this.value; changed(); });
    c.querySelector('#clkPenaltyNote').addEventListener('input', function () { st.penaltyNote = this.value; save(); renderPenalty(); });
    c.querySelector('#clkSound').addEventListener('change', function () { st.sound = this.checked; if (st.sound) ensureAudio(); save(); });
  }
  function flagsReset() { resetFlags('attacker'); resetFlags('defender'); st.sides.attacker.flagged = false; st.sides.defender.flagged = false; }

  function tick() { if (st.running) { renderDynamic(); checkAlarms(); } }

  /* ---------- engine integration: discrete clock actions are logged + undoable ----------
     The continuous tick is NOT an action and is never logged; only deliberate control
     events (pass / pause / resume / reset) are. Undo/redo restore a clock snapshot. */
  function logged(meta, fn) {
    if (!Pal.engine || restoring) { fn(); return; }
    var before = getState();
    fn();
    var after = getState();
    Pal.engine.dispatchExternal(
      { type: meta.type, by: meta.by || (st.active || 'system'), label: meta.label, subsystem: 'clock' },
      before, after);
  }
  function uiActivate(sideKey) {
    logged({ type: 'clock.active', by: sideKey,
      label: (st.active === sideKey ? 'Resume ' + cap(sideKey) : 'Pass to ' + cap(sideKey)) },
      function () { becomeActive(sideKey); });
  }
  function uiPass() { uiActivate(st.active ? (st.active === 'attacker' ? 'defender' : 'attacker') : 'attacker'); }
  function uiToggle() {
    logged({ type: 'clock.toggle', label: st.running ? 'Pause clock' : (st.active ? 'Resume clock' : 'Start clock') }, toggle);
  }
  function uiReset() { logged({ type: 'clock.reset', label: 'Reset clocks' }, reset); }

  function init(container) {
    els = { root: container };
    load();
    if (Pal.engine) Pal.engine.registerRestorer('clock', function (snap) {
      restoring = true;
      try { setState(snap, { silent: false }); } finally { restoring = false; }
      renderDynamic();
    });
    renderStatic();
    renderDynamic();
    if (timer) clearInterval(timer);
    timer = setInterval(tick, 250);
    window.addEventListener('beforeunload', save);
  }

  Pal.clock = {
    init: init,
    // control (logged through the engine; also usable by the sync layer)
    pass: uiPass,
    pause: function () { logged({ type: 'clock.pause', label: 'Pause clock' }, pause); },
    resume: function () { logged({ type: 'clock.resume', label: 'Resume clock' }, resume); },
    toggle: uiToggle, reset: uiReset, setActive: uiActivate,
    getState: getState, setState: setState,
    onChange: function (fn) { onChange = fn; }
  };
})(window.Pal);
