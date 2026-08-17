/* reminders.js — turn the normalized roster into phase-grouped triggers. */
window.Pal = window.Pal || {};
(function (Pal) {
  'use strict';
  var U = Pal.util;

  var PHASES = [
    { id: 'pregame', title: 'Pre-game & Deployment', group: 'you' },
    { id: 'round', title: 'Start of Battle Round', group: 'you' },
    { id: 'command', title: 'Command Phase', group: 'you' },
    { id: 'movement', title: 'Movement Phase', group: 'you' },
    { id: 'shooting', title: 'Shooting Phase', group: 'you' },
    { id: 'charge', title: 'Charge Phase', group: 'you' },
    { id: 'fight', title: 'Fight Phase', group: 'you' },
    { id: 'end', title: 'End of Turn', group: 'you' },
    { id: 'reactive', title: "Opponent's Turn (Reactive)", group: 'opp' },
    { id: 'any', title: 'Anytime / Reference', group: 'any' }
  ];

  // Classify a chunk of rules text into a phase id.
  function classify(text) {
    var t = String(text || '').toLowerCase();
    if (!t) return 'any';
    // explicit phase names are the most reliable signal
    if (/command phase/.test(t)) return 'command';
    if (/shooting phase/.test(t)) return 'shooting';
    if (/charge phase/.test(t)) return 'charge';
    if (/fight phase/.test(t)) return 'fight';
    if (/movement phase/.test(t)) return 'movement';
    // pre-game / start of round
    if (/deployment|infiltrat|\bscouts?\b|before the battle|redeploy|pre-?game|pre-?battle|sets? up/.test(t)) return 'pregame';
    if (/start of (the )?(first )?battle round|first battle round/.test(t)) return 'round';
    // reactive (opponent's turn / against you)
    if (/opponent'?s (turn|command|movement|shooting|charge|fight)|when an enemy|each time an enemy|enemy unit (ends|starts|is selected)|targeted (with|by) (a |the )?stratagem|fire overwatch/.test(t)) return 'reactive';
    // verb-based fallbacks
    if (/declare a charge|charge move|made a charge this turn/.test(t)) return 'charge';
    if (/pile in|selected to fight|fights first|consolidat/.test(t)) return 'fight';
    if (/selected to shoot|after this unit (has )?shoot|when this unit shoots/.test(t)) return 'shooting';
    if (/normal move|advance|falls? back|deep strike|\breserves?\b/.test(t)) return 'movement';
    if (/end of (your|the) turn|end phase\b/.test(t)) return 'end';
    return 'any';
  }

  function isTiming(text) { return classify(text) !== 'any'; }

  function mkTrigger(title, detail, source, kind, forcedPhase, forcedTurn) {
    var ph = forcedPhase || classify(detail) || classify(title) || 'any';
    var turn = forcedTurn || (ph === 'reactive' ? 'opp' : 'you');
    var d = detail || '';
    var freq = /once per battle round/i.test(d) ? 'round'
      : /once per (battle|game)\b/i.test(d) ? 'game'
      : /once per turn/i.test(d) ? 'turn'
      : /once per phase/i.test(d) ? 'phase' : null;
    var roundOne = /first battle round|start of the (first )?battle/i.test(d);
    return {
      id: U.slug(source + '-' + title),
      phase: ph, turn: turn, kind: kind,
      title: U.plain(title), detail: d,
      source: source, freq: freq, roundOne: roundOne
    };
  }

  // overlay = { triggers:[...], edits:{id:{phase,turn,detail,hidden}}, notes:{} }
  function build(roster, overlay) {
    overlay = overlay || {};
    var edits = overlay.edits || {};
    var list = [], seen = {};

    function add(tr) {
      var e = edits[tr.id];
      if (e) {
        if (e.hidden) return;
        if (e.phase) tr.phase = e.phase;
        if (e.turn) tr.turn = e.turn;
        if (e.detail != null) tr.detail = e.detail;
      }
      if (seen[tr.id]) return; seen[tr.id] = 1;
      list.push(tr);
    }

    (roster.forces || []).forEach(function (force) {
      (force.rules || []).forEach(function (r) {
        add(mkTrigger(r.name, r.text, 'Army rule', 'army'));
      });
      (force.detachmentRules || []).forEach(function (r) {
        add(mkTrigger(r.name, r.text, force.detachmentName || 'Detachment', 'detachment'));
      });
      (force.stratagems || []).forEach(function (s) {
        add(mkTrigger(s.name, s.text, 'Stratagem', 'stratagem'));
      });
      (force.units || []).forEach(function (u) {
        (u.abilities || []).forEach(function (a) {
          if (isTiming(a.text)) add(mkTrigger(a.name, a.text, u.name, a.core ? 'core' : 'ability'));
        });
        (u.coreRules || []).forEach(function (a) {
          if (isTiming(a.text)) add(mkTrigger(a.name, a.text, u.name, 'core'));
        });
      });
    });

    // user-added custom triggers
    (overlay.triggers || []).forEach(function (t) {
      var tr = mkTrigger(t.title || 'Reminder', t.detail || '', t.source || 'Custom', 'custom', t.phase, t.turn);
      if (t.id) tr.id = t.id;
      add(tr);
    });

    // merge identical core-rule reminders shared by several units
    var merged = {};
    list = list.filter(function (t) {
      if (t.kind !== 'core') return true;
      var key = t.phase + '|' + t.title;
      if (merged[key]) { merged[key].units.push(t.source); return false; }
      merged[key] = { tr: t, units: [t.source] };
      return true;
    });
    Object.keys(merged).forEach(function (k) {
      var m = merged[k];
      if (m.units.length > 1) { m.tr.source = m.units[0] + ' +' + (m.units.length - 1) + ' more'; m.tr.units = m.units; }
    });

    // group into phases
    var groups = PHASES.map(function (p) {
      return { id: p.id, title: p.title, group: p.group, items: list.filter(function (t) { return t.phase === p.id; }) };
    });
    return { phases: groups, all: list };
  }

  Pal.reminders = { PHASES: PHASES, classify: classify, isTiming: isTiming, build: build };
})(window.Pal);
