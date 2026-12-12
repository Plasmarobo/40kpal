/* gameshell.js — Play Mode game shell: setup + battle-round / turn / phase tracker.
 *
 * Everything here is driven through the engine (Pal.engine.dispatch), so each step —
 * choosing the first turn, picking a mission, advancing a phase, ending a turn — is a
 * logged, undoable action. Turn passing also drives the chess clock, and the current
 * round/phase pulls contextual reminders from the rules database (rulesdb effects),
 * e.g. "reserves can't arrive on the first battle round".
 */
window.Pal = window.Pal || {};
(function (Pal) {
  'use strict';
  var U = Pal.util, esc = U.escapeHtml;
  var E = Pal.engine, DB = Pal.rulesdb;
  var root = null;

  var PHASES = [
    { id: 'command', label: 'Command' },
    { id: 'movement', label: 'Movement' },
    { id: 'shooting', label: 'Shooting' },
    { id: 'charge', label: 'Charge' },
    { id: 'fight', label: 'Fight' },
    { id: 'end', label: 'End' }
  ];
  var MAX_ROUND = 5;

  function cap(s) { return String(s).charAt(0).toUpperCase() + String(s).slice(1); }
  function other(seat) { return seat === 'attacker' ? 'defender' : 'attacker'; }
  function game() { return E.getState().game || {}; }
  function phaseLabel(id) { for (var i = 0; i < PHASES.length; i++) if (PHASES[i].id === id) return PHASES[i].label; return id; }

  // Reset a seat's per-turn unit marks at the start of its turn (reserves/arrival/
  // destroyed persist). Operates on the live engine state inside an action's mutate.
  function clearTurnMarks(s, sk) {
    var us = s.units || {};
    Object.keys(us).forEach(function (k) {
      var u = us[k]; if (u.seat !== sk) return;
      u.move = 'stationary'; u.shot = false; u.weaponsFired = {};
      u.fought = false; u.piledIn = false; u.consolidated = false;
    });
  }

  /* ---------- actions (all logged + undoable via the engine) ---------- */
  function setFirst(seat) {
    E.dispatch({ type: 'game.first', label: 'First turn: ' + cap(seat) }, function (s) { s.game.firstSeat = seat; });
  }
  function setMission(kind, id) {
    var ent = id ? DB.get(kind, id) : null;
    var label = 'Set ' + kind + ': ' + (ent ? ent.name : 'none');
    E.dispatch({ type: 'game.mission', label: label }, function (s) {
      s.game.mission = s.game.mission || {};
      s.game.mission[kind] = id || null;
      // A tournament-pool mission fixes the primary, deployment and (if any) mission rule.
      if (kind === 'tournament' && ent) {
        s.game.mission.primary = ent.primary || null;
        s.game.mission.deployment = ent.deployment || null;
        s.game.mission.twist = ent.twist || null;
      }
    });
  }
  // Per-game feature gates: other panels read state.game.config to show/hide systems.
  function setConfig(key, value) {
    E.dispatch({ type: 'game.config', label: 'Option: ' + key + ' = ' + value }, function (s) {
      s.game.config = s.game.config || {}; s.game.config[key] = value;
    });
  }
  function startGame() {
    var g = game(), first = g.firstSeat || 'attacker';
    E.transaction('Start game', function () {
      E.dispatch({ type: 'game.start', label: 'Start game \u2014 ' + cap(first) + ' takes the first turn' }, function (s) {
        s.game.started = true; s.game.round = 1; s.game.active = first; s.game.phase = 'command'; s.game.over = false;
        clearTurnMarks(s, first);
      });
      if (Pal.clock) Pal.clock.setActive(first);
    });
  }
  function endGame() {
    var go = function () { E.dispatch({ type: 'game.end', label: 'End game' }, function (s) { s.game.started = false; }); };
    if (Pal.modal) Pal.modal.confirm({ title: 'End game', message: 'End the game? The log is kept; the round/phase tracker resets.', confirmLabel: 'End game', danger: true }, go);
    else go();
  }
  function nextPhase() {
    var g = game();
    var idx = -1; for (var i = 0; i < PHASES.length; i++) if (PHASES[i].id === g.phase) idx = i;
    if (idx >= PHASES.length - 1) { endTurn(); return; }      // past End → end the turn
    var np = PHASES[idx + 1].id;
    E.dispatch({ type: 'game.phase', by: g.active, label: cap(g.active) + ' \u2192 ' + phaseLabel(np) + ' phase (R' + g.round + ')' }, function (s) { s.game.phase = np; });
  }
  function doEndTurn(nextSeat, nextRound) {
    E.transaction('End turn', function () {
      var g = game();
      E.dispatch({
        type: 'game.endturn', by: g.active,
        label: 'End ' + cap(g.active) + ' turn \u2014 ' + cap(nextSeat) + ' begins Round ' + nextRound
      }, function (s) { s.game.active = nextSeat; s.game.round = nextRound; s.game.phase = 'command'; s.game.over = false; clearTurnMarks(s, nextSeat); });
      if (Pal.clock) Pal.clock.setActive(nextSeat);
    });
  }
  function endTurn() {
    var g = game(), nextSeat = other(g.active);
    var fullRound = nextSeat === (g.firstSeat || 'attacker');     // both players have played
    var nextRound = fullRound ? g.round + 1 : g.round;
    if (nextRound > MAX_ROUND) {
      var over = function () { E.dispatch({ type: 'game.over', label: 'Battle ends after Round ' + MAX_ROUND }, function (s) { s.game.phase = 'end'; s.game.over = true; }); };
      if (Pal.modal) Pal.modal.confirm({ title: 'End the battle?', message: 'That was the final battle round. End the game and tally the result?', confirmLabel: 'End battle', danger: true }, over);
      else over();
      return;
    }
    if (!Pal.modal) { doEndTurn(nextSeat, nextRound); return; }
    var st = (E.getState().seats || {})[g.active] || {};
    Pal.modal.confirm({
      title: 'End ' + cap(g.active) + '\u2019s turn',
      message: cap(g.active) + ' \u2014 Round ' + g.round + '. CP ' + (st.cp || 0) + ', VP ' + (st.vp || 0) + '. ' +
        cap(nextSeat) + ' will then begin Round ' + nextRound + '. Score any remaining objectives first.',
      confirmLabel: 'End turn'
    }, function () { doEndTurn(nextSeat, nextRound); });
  }

  /* ---------- contextual reminders from rulesdb effects ---------- */
  function reminders(g) {
    var out = [];
    var season = DB.activeSeason(), seff = season ? DB.get('season', season) : null;
    (seff && seff.effects || []).forEach(function (fx) {
      if (fx.kind === 'reserves' && fx.arriveFromTurn && g.round < fx.arriveFromTurn && g.phase === 'movement')
        out.push('Reserves & Deep Strike cannot arrive yet \u2014 first allowed in battle round ' + fx.arriveFromTurn + '.');
      if (fx.kind === 'reserves' && fx.mustArriveByTurn && g.round >= fx.mustArriveByTurn && g.phase === 'movement' && fx.destroyIfNot)
        out.push('Any units still in Reserves must arrive this round or be destroyed.');
    });
    if (g.phase === 'command' && g.round >= 2) out.push('Score your Primary mission now (Command phase).');
    if (g.phase === 'end') out.push('Score end-of-turn Secondary missions now.');
    var prim = g.mission && g.mission.primary ? DB.get('primary', g.mission.primary) : null;
    if (prim && g.phase === 'command') out.push('Primary \u2014 ' + prim.name + ': ' + prim.summary);
    return out;
  }

  /* ---------- rendering ---------- */
  function missionRow(kind, label) {
    var g = game(), season = DB.activeSeason();
    var list = DB.all(kind, { season: season });
    var cur = (g.mission && g.mission[kind]) || '';
    var opts = '<option value="">\u2014 none \u2014</option>' + list.map(function (e) {
      return '<option value="' + esc(e.id) + '"' + (e.id === cur ? ' selected' : '') + '>' + esc(e.name) + '</option>';
    }).join('');
    var ent = cur ? DB.get(kind, cur) : null;
    return '<label class="ctl gs-mission"><span class="gs-mission__k">' + esc(label) + '</span>' +
      '<select data-kind="' + kind + '">' + opts + '</select></label>' +
      (ent ? '<div class="gs-mission__sum">' + esc(ent.summary || '') + '</div>' : '');
  }

  function configHtml() {
    var c = (game().config) || {};
    function chk(key, label) {
      return '<label class="chk-inline"><input type="checkbox" data-cfg="' + key + '"' + (c[key] ? ' checked' : '') + '> ' + label + '</label>';
    }
    var sec = '<label class="ctl">Secondaries <select data-cfg="secondaries">' +
      '<option value="tactical"' + (c.secondaries !== 'fixed' ? ' selected' : '') + '>Tactical (draw)</option>' +
      '<option value="fixed"' + (c.secondaries === 'fixed' ? ' selected' : '') + '>Fixed</option></select></label>';
    return '<div class="gs-config"><span class="gs-setup__lbl">Game options</span>' + sec +
      chk('twists', 'Mission rules') + chk('gambits', 'Gambits') + chk('secret', 'Secret objectives') +
      chk('misery', 'Misery (Horde)') + chk('challenger', 'Challenger') + '</div>';
  }

  function setupHtml() {
    var g = game(), first = g.firstSeat || 'attacker';
    return '<div class="gs-setup">' +
      '<div class="gs-setup__row"><span class="gs-setup__lbl">First turn</span>' +
        '<div class="seg gs-first">' +
          '<button class="seg__btn' + (first === 'attacker' ? ' is-active' : '') + '" data-first="attacker" type="button">Attacker</button>' +
          '<button class="seg__btn' + (first === 'defender' ? ' is-active' : '') + '" data-first="defender" type="button">Defender</button>' +
        '</div></div>' +
      '<div class="gs-setup__missions">' +
        (DB.all('tournament', { season: DB.activeSeason() }).length ? missionRow('tournament', 'Tournament mission') : '') +
        missionRow('primary', 'Primary') + missionRow('deployment', 'Deployment') + missionRow('twist', 'Mission rule') +
      '</div>' +
      configHtml() +
      '<div class="gs-setup__actions"><button class="btn" id="gsStart" type="button">\u25b6 Start game</button></div>' +
      '</div>';
  }

  function trackerHtml() {
    var g = game();
    var pills = PHASES.map(function (p) {
      return '<button class="gs-phase' + (p.id === g.phase ? ' is-active' : '') + '" data-phase="' + p.id + '" type="button">' + esc(p.label) + '</button>';
    }).join('');
    var rem = reminders(g);
    var remHtml = rem.length
      ? '<ul class="gs-reminders">' + rem.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>'
      : '';
    var over = g.over ? '<span class="gs-over">Battle complete</span>' : '';
    return '<div class="gs-track">' +
      '<div class="gs-head">' +
        '<span class="gs-round">Battle Round <b>' + g.round + '</b><span class="gs-round__max">/ ' + MAX_ROUND + '</span></span>' +
        '<span class="gs-turn gs-turn--' + g.active + '">' + cap(g.active) + '\u2019s turn</span>' + over +
      '</div>' +
      '<div class="gs-phases">' + pills + '</div>' +
      '<div class="gs-controls">' +
        '<button class="btn" id="gsNext" type="button">Next phase \u203a</button>' +
        '<button class="btn btn--ghost" id="gsEndTurn" type="button">End turn \u21bb</button>' +
        '<span class="gs-controls__sp"></span>' +
        '<button class="btn btn--ghost btn--xs" id="gsSetup" type="button">\u2699 Change setup</button>' +
        '<button class="btn btn--danger btn--xs" id="gsEnd" type="button">End game</button>' +
      '</div>' + remHtml +
      '<div class="gs-setup-wrap is-hidden" id="gsSetupWrap">' + setupHtml() + '</div>' +
      '</div>';
  }

  function render() {
    if (!root) return;
    var g = game();
    root.innerHTML = '<div class="gs">' +
      '<div class="gs-title">Game</div>' +
      (g.started ? trackerHtml() : setupHtml()) + '</div>';
    wire();
  }

  function wire() {
    if (root._gsWired) return;       // delegate on the persistent root; survives re-renders
    root._gsWired = true;
    root.addEventListener('click', function (e) {
      var f = e.target.closest('[data-first]'); if (f) { setFirst(f.getAttribute('data-first')); return; }
      var ph = e.target.closest('.gs-phase'); if (ph) { jumpPhase(ph.getAttribute('data-phase')); return; }
      if (e.target.closest('#gsStart')) { startGame(); return; }
      if (e.target.closest('#gsNext')) { nextPhase(); return; }
      if (e.target.closest('#gsEndTurn')) { endTurn(); return; }
      if (e.target.closest('#gsEnd')) { endGame(); return; }
      if (e.target.closest('#gsSetup')) { var w = root.querySelector('#gsSetupWrap'); if (w) w.classList.toggle('is-hidden'); return; }
    });
    root.addEventListener('change', function (e) {
      var cfg = e.target.closest('[data-cfg]');
      if (cfg) { setConfig(cfg.getAttribute('data-cfg'), cfg.type === 'checkbox' ? cfg.checked : cfg.value); return; }
      var sel = e.target.closest('select[data-kind]');
      if (sel) setMission(sel.getAttribute('data-kind'), sel.value || null);
    });
  }

  // Jump directly to a phase the user taps (also a logged action).
  function jumpPhase(id) {
    var g = game(); if (id === g.phase) return;
    E.dispatch({ type: 'game.phase', by: g.active, label: cap(g.active) + ' \u2192 ' + phaseLabel(id) + ' phase (R' + g.round + ')' },
      function (s) { s.game.phase = id; });
  }

  function init(container) {
    root = container;
    E.subscribe(function () { render(); });
    render();
  }

  Pal.gameshell = { init: init, render: render };
})(window.Pal);
