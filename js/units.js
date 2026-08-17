/* units.js — per-phase unit-state tracking for Play Mode.
 *
 * The loaded roster's units are registered into the shared engine state under a seat
 * (Attacker / Defender), with seat-namespaced ids ("attacker:u3") so both armies can
 * coexist and sync. Every mark — movement type, reserves arrival, weapons fired, fight
 * actions — is an engine.dispatch action, so it is logged, undoable, and mirrored to
 * the other client. The panel is phase-aware: it shows the controls for the current
 * battle phase (read from state.game.phase).
 *
 * Per-unit state:
 *   { uid, seat, name, vehicle, weapons:[{name,kind,pistol,count}],
 *     reserves:'none'|'reserves'|'strategic', arrived, destroyed,           // persist across turns
 *     move:'stationary'|'normal'|'advance'|'fallback'|'charge',             // per-turn (reset each turn)
 *     shot, weaponsFired:{idx:true}, fought, piledIn, consolidated }        // per-turn
 */
window.Pal = window.Pal || {};
(function (Pal) {
  'use strict';
  var U = Pal.util, esc = U.escapeHtml;
  var E = Pal.engine, DB = Pal.rulesdb;
  var root = null, lastRoster = null;
  var SEAT_KEY = 'pal-units-seat';
  var seat = load();

  var MOVES = [
    { id: 'stationary', label: 'Stationary' }, { id: 'normal', label: 'Normal' },
    { id: 'advance', label: 'Advance' }, { id: 'fallback', label: 'Fall Back' }, { id: 'charge', label: 'Charge' }
  ];

  function load() { try { return localStorage.getItem(SEAT_KEY) || 'attacker'; } catch (e) { return 'attacker'; } }
  function saveSeat() { try { localStorage.setItem(SEAT_KEY, seat); } catch (e) { } }
  function cap(s) { return String(s).charAt(0).toUpperCase() + String(s).slice(1); }
  function units() { return (E.getState().units) || {}; }
  function phase() { var g = E.getState().game || {}; return g.phase || 'command'; }
  function round() { var g = E.getState().game || {}; return g.round || 1; }

  // Cache the loaded roster (so the “Register roster” button appears) WITHOUT mutating
  // the shared game state — registration is an explicit, logged/synced action.
  function cacheRoster(roster) { if (roster) lastRoster = roster; render(); }

  /* ---------- registration ---------- */
  function blankMarks() {
    return { reserves: 'none', arrived: false, destroyed: false, move: 'stationary',
      shot: false, weaponsFired: {}, fought: false, piledIn: false, consolidated: false };
  }
  function registerRoster(roster) {
    lastRoster = roster || lastRoster; if (!lastRoster) return;
    var list = [];
    (lastRoster.forces || []).forEach(function (f) {
      (f.units || []).forEach(function (u) {
        if (u.isCharacter && u._attachToUnit) { /* leaders fold into squads, still list them */ }
        var w = [];
        (((u.weapons || {}).ranged) || []).forEach(function (x) { w.push({ name: x.name + (x.mode ? ' \u2013 ' + x.mode : ''), kind: 'ranged', pistol: /pistol/i.test(x.keywords || ''), count: x.count || 1 }); });
        (((u.weapons || {}).melee) || []).forEach(function (x) { w.push({ name: x.name + (x.mode ? ' \u2013 ' + x.mode : ''), kind: 'melee', pistol: false, count: x.count || 1 }); });
        var kw = [].concat(u.keywords || [], u.factionKeywords || [], u.coreKeywords || []).map(function (x) { return String(x).toLowerCase(); });
        list.push({ uid: u.uid, name: u.name, vehicle: !!u.isVehicle, weapons: w, kw: kw });
      });
    });
    if (!list.length) return;
    E.dispatch({ type: 'units.load', by: seat, label: 'Load army as ' + cap(seat) + ' (' + list.length + ' units)' }, function (s) {
      s.units = s.units || {};
      Object.keys(s.units).forEach(function (k) { if (s.units[k].seat === seat) delete s.units[k]; });
      list.forEach(function (u) {
        s.units[seat + ':' + u.uid] = Object.assign({ uid: u.uid, seat: seat, name: u.name, vehicle: u.vehicle, weapons: u.weapons, kw: u.kw }, blankMarks());
      });
    });
  }

  /* ---------- mark actions (logged + undoable + synced) ---------- */
  function U_(key) { return units()[key]; }
  function act(key, type, label, fn) {
    var u = U_(key); if (!u) return;
    E.dispatch({ type: type, by: u.seat, label: u.name + ': ' + label }, function (s) { fn(s.units[key]); });
  }
  function setMove(key, m) { var u = U_(key); act(key, 'unit.move', (m === 'stationary' ? 'Remained Stationary' : cap(m) + ' move'), function (x) { x.move = m; if (m === 'charge') x.charged = true; }); }
  function setReserves(key, r) { act(key, 'unit.reserves', r === 'none' ? 'On the battlefield' : (r === 'strategic' ? 'Into Strategic Reserves' : 'Into Reserves'), function (x) { x.reserves = r; if (r !== 'none') x.arrived = false; }); }
  function arrive(key) { act(key, 'unit.arrive', 'Arrives from ' + (U_(key).reserves === 'strategic' ? 'Strategic ' : '') + 'Reserves', function (x) { x.arrived = true; x.reserves = 'none'; x.move = 'normal'; }); }
  function toggleDestroyed(key) { var u = U_(key); act(key, 'unit.destroyed', u.destroyed ? 'Restored' : 'Destroyed', function (x) { x.destroyed = !x.destroyed; }); }
  function toggleShot(key) { var u = U_(key); act(key, 'unit.shot', u.shot ? 'Shooting cleared' : 'Has shot', function (x) { x.shot = !x.shot; }); }
  function toggleWeapon(key, i, nm) { var u = U_(key); var on = !(u.weaponsFired && u.weaponsFired[i]); act(key, 'unit.weapon', (on ? 'Fired ' : 'Unfired ') + nm, function (x) { x.weaponsFired = x.weaponsFired || {}; if (on) x.weaponsFired[i] = true; else delete x.weaponsFired[i]; x.shot = Object.keys(x.weaponsFired).length > 0 ? true : x.shot; }); }
  function toggleFought(key) { var u = U_(key); act(key, 'unit.fought', u.fought ? 'Fight cleared' : 'Has fought', function (x) { x.fought = !x.fought; }); }
  function togglePile(key) { var u = U_(key); act(key, 'unit.pilein', u.piledIn ? 'Pile-in cleared' : 'Piled in', function (x) { x.piledIn = !x.piledIn; }); }
  function toggleCons(key) { var u = U_(key); act(key, 'unit.consol', u.consolidated ? 'Consolidate cleared' : 'Consolidated', function (x) { x.consolidated = !x.consolidated; }); }

  /* ---------- detachment effects (grantResource + modifyStat) ---------- */
  function detachId(sk) { return ((E.getState().detachment) || {})[sk] || null; }
  function detachEffects(sk) { var id = detachId(sk), d = id ? DB.get('detachment', id) : null; return (d && d.effects) || []; }
  function unitHasKw(u, kw) { return (u.kw || []).indexOf(String(kw).toLowerCase()) >= 0; }
  function unitGrants(u) {
    return detachEffects(u.seat).filter(function (fx) { return fx.kind === 'grantResource' && fx.resource && fx.resource.per !== 'army' && unitHasKw(u, fx.toKeyword); })
      .map(function (fx) { return { id: fx.resource.id, name: fx.resource.name, base: fx.resource.base || 1 }; });
  }
  function unitStatMods(u) { return detachEffects(u.seat).filter(function (fx) { return fx.kind === 'modifyStat' && unitHasKw(u, fx.toKeyword); }); }
  function armyGrants(sk) {
    return detachEffects(sk).filter(function (fx) { return fx.kind === 'grantResource' && fx.resource && fx.resource.per === 'army'; })
      .map(function (fx) { return { id: fx.resource.id, name: fx.resource.name, base: fx.resource.base || 1 }; });
  }
  function unitResVal(u, g) { return (u.res && u.res[g.id] != null) ? u.res[g.id] : g.base; }
  function armyResVal(sk, g) { var a = (E.getState().armyRes || {})[sk] || {}; return a[g.id] != null ? a[g.id] : g.base; }

  function setDetachment(sk, id) {
    var d = id ? DB.get('detachment', id) : null;
    E.dispatch({ type: 'detachment', by: sk, label: cap(sk) + ' detachment: ' + (d ? d.name : 'none') }, function (s) { s.detachment = s.detachment || {}; s.detachment[sk] = id || null; });
  }
  function adjustUnitRes(key, g, delta) {
    var u = U_(key); if (!u) return; var nv = Math.max(0, unitResVal(u, g) + delta);
    E.dispatch({ type: 'unit.res', by: u.seat, label: u.name + ': ' + g.name + ' ' + (delta > 0 ? '+' : '') + delta + ' (' + nv + ')' }, function (s) { var x = s.units[key]; x.res = x.res || {}; x.res[g.id] = nv; });
  }
  function adjustArmyRes(sk, g, delta) {
    var nv = Math.max(0, armyResVal(sk, g) + delta);
    E.dispatch({ type: 'army.res', by: sk, label: cap(sk) + ' ' + g.name + ' ' + (delta > 0 ? '+' : '') + delta + ' (' + nv + ')' }, function (s) { s.armyRes = s.armyRes || {}; s.armyRes[sk] = s.armyRes[sk] || {}; s.armyRes[sk][g.id] = nv; });
  }

  /* ---------- rendering ---------- */
  function moveBadge(u) {
    if (u.reserves !== 'none' && !u.arrived) return '<span class="u-badge u-badge--res">' + (u.reserves === 'strategic' ? 'Strategic Reserves' : 'Reserves') + '</span>';
    var m = u.move || 'stationary';
    var cls = m === 'stationary' ? 'stat' : (m === 'advance' ? 'adv' : (m === 'fallback' ? 'fb' : (m === 'charge' ? 'chg' : 'norm')));
    var label = m === 'stationary' ? 'Remained Stationary' : (MOVES.filter(function (x) { return x.id === m; })[0] || {}).label;
    return '<span class="u-badge u-badge--' + cls + '">' + label + '</span>';
  }

  function moveControls(key, u) {
    var canArrive = round() >= 2;
    var seg = MOVES.map(function (m) {
      return '<button class="u-seg' + ((u.move === m.id) ? ' is-on' : '') + '" data-act="move" data-k="' + esc(key) + '" data-v="' + m.id + '" type="button">' + m.label + '</button>';
    }).join('');
    var resOpts = ['none', 'reserves', 'strategic'].map(function (r) {
      return '<option value="' + r + '"' + (u.reserves === r ? ' selected' : '') + '>' + (r === 'none' ? 'On battlefield' : r === 'strategic' ? 'Strategic Reserves' : 'Reserves') + '</option>';
    }).join('');
    var arriveBtn = (u.reserves !== 'none' && !u.arrived)
      ? '<button class="u-mini" data-act="arrive" data-k="' + esc(key) + '" type="button"' + (canArrive ? '' : ' disabled title="Cannot arrive in battle round 1"') + '>Arrive</button>'
      : '';
    return '<div class="u-seg-row" data-disabled="' + (u.reserves !== 'none' && !u.arrived ? '1' : '0') + '">' + seg + '</div>' +
      '<div class="u-sub"><label class="u-res">Reserves <select data-act="reserves" data-k="' + esc(key) + '">' + resOpts + '</select></label>' + arriveBtn + '</div>';
  }

  function shootControls(key, u) {
    var hint = u.move === 'fallback' ? '<span class="u-warn">Fell back \u2014 cannot shoot unless a rule allows.</span>'
      : u.move === 'advance' ? '<span class="u-warn">Advanced \u2014 only Assault weapons may shoot.</span>' : '';
    var pistols = [], others = [];
    (u.weapons || []).forEach(function (w, i) { if (w.kind !== 'ranged') return; (w.pistol ? pistols : others).push({ w: w, i: i }); });
    function grp(title, arr) {
      if (!arr.length) return '';
      return '<div class="u-wgrp"><span class="u-wgrp__t">' + title + '</span>' + arr.map(function (e) {
        var on = u.weaponsFired && u.weaponsFired[e.i];
        return '<label class="u-wpn' + (on ? ' is-on' : '') + '"><input type="checkbox" data-act="weapon" data-k="' + esc(key) + '" data-i="' + e.i + '" data-n="' + esc(e.w.name) + '"' + (on ? ' checked' : '') + '>' + esc(e.w.name) + (e.w.count > 1 ? ' \u00d7' + e.w.count : '') + '</label>';
      }).join('') + '</div>';
    }
    return hint +
      '<label class="u-chk"><input type="checkbox" data-act="shot" data-k="' + esc(key) + '"' + (u.shot ? ' checked' : '') + '> Has shot</label>' +
      grp('Pistols', pistols) + grp('Other ranged', others);
  }

  function fightControls(key, u) {
    var melee = (u.weapons || []).filter(function (w) { return w.kind === 'melee'; });
    var mlist = melee.length ? '<div class="u-wgrp"><span class="u-wgrp__t">Melee</span>' + melee.map(function (w) { return '<span class="u-wpn">' + esc(w.name) + (w.count > 1 ? ' \u00d7' + w.count : '') + '</span>'; }).join('') + '</div>' : '';
    return '<label class="u-chk"><input type="checkbox" data-act="fought" data-k="' + esc(key) + '"' + (u.fought ? ' checked' : '') + '> Has fought</label>' +
      '<label class="u-chk"><input type="checkbox" data-act="pilein" data-k="' + esc(key) + '"' + (u.piledIn ? ' checked' : '') + '> Pile in</label>' +
      '<label class="u-chk"><input type="checkbox" data-act="consol" data-k="' + esc(key) + '"' + (u.consolidated ? ' checked' : '') + '> Consolidate</label>' + mlist;
  }

  function chargeControls(key, u) {
    return '<button class="u-seg' + (u.move === 'charge' ? ' is-on' : '') + '" data-act="move" data-k="' + esc(key) + '" data-v="charge" type="button">Declared / made a charge</button>';
  }

  /* ---------- detachment resources + stat mods (rendered every phase) ---------- */
  function resStepper(attrs, name, val) {
    return '<span class="u-res-pool"><span class="u-res-name">' + esc(name) + '</span>' +
      '<button class="u-res-btn" ' + attrs + ' data-d="-1" type="button">\u2212</button><b>' + val + '</b>' +
      '<button class="u-res-btn" ' + attrs + ' data-d="1" type="button">+</button></span>';
  }
  function extrasHtml(key, u) {
    var mods = unitStatMods(u), grants = unitGrants(u);
    if (!mods.length && !grants.length) return '';
    var modH = mods.map(function (fx) { return '<span class="u-mod" title="' + esc(fx.when || '') + '">' + esc(fx.stat + ' ' + (fx.op || '') + fx.value) + (fx.when ? ' \u24d8' : '') + '</span>'; }).join('');
    var resH = grants.map(function (g) { return resStepper('data-act="ures" data-k="' + esc(key) + '" data-r="' + esc(g.id) + '"', g.name, unitResVal(u, g)); }).join('');
    return '<div class="u-extra">' + modH + resH + '</div>';
  }
  function detachSelect(sk) {
    var list = DB.all('detachment', {}); if (!list.length) return '';
    var cur = detachId(sk);
    var opts = '<option value="">\u2014 no detachment \u2014</option>' + list.map(function (e) { return '<option value="' + esc(e.id) + '"' + (e.id === cur ? ' selected' : '') + '>' + esc(e.name) + '</option>'; }).join('');
    return '<select class="u-detach" data-act="detach" data-seat="' + sk + '">' + opts + '</select>';
  }
  function armyResHtml(sk) {
    var grants = armyGrants(sk); if (!grants.length) return '';
    return '<span class="u-army-res">' + grants.map(function (g) { return resStepper('data-act="ares" data-seat="' + sk + '" data-r="' + esc(g.id) + '"', g.name, armyResVal(sk, g)); }).join('') + '</span>';
  }

  function unitRow(key, u) {
    var ph = phase();
    var controls = ph === 'movement' ? moveControls(key, u)
      : ph === 'shooting' ? shootControls(key, u)
        : ph === 'charge' ? chargeControls(key, u)
          : (ph === 'fight') ? fightControls(key, u) : '<span class="u-muted">No actions this phase.</span>';
    return '<div class="u-unit' + (u.destroyed ? ' is-dead' : '') + '">' +
      '<div class="u-unit__head"><span class="u-name">' + esc(u.name) + '</span>' + moveBadge(u) +
      (u.shot ? '<span class="u-badge u-badge--done">shot</span>' : '') +
      (u.fought ? '<span class="u-badge u-badge--done">fought</span>' : '') +
      '<button class="u-mini u-mini--dead" data-act="destroyed" data-k="' + esc(key) + '" type="button">' + (u.destroyed ? 'Restore' : 'Destroyed') + '</button>' +
      '</div><div class="u-unit__body">' + controls + extrasHtml(key, u) + '</div></div>';
  }

  function seatSection(sk) {
    var all = units(), keys = Object.keys(all).filter(function (k) { return all[k].seat === sk; });
    if (!keys.length) return '';
    keys.sort(function (a, b) { return all[a].name.localeCompare(all[b].name); });
    return '<div class="u-seat"><div class="u-seat__title">' + cap(sk) + ' <span class="u-seat__n">' + keys.length + '</span>' + detachSelect(sk) + armyResHtml(sk) + '</div>' +
      keys.map(function (k) { return unitRow(k, all[k]); }).join('') + '</div>';
  }

  function render() {
    if (!root) return;
    var ph = phase(), any = Object.keys(units()).length;
    var head = '<div class="u-head"><span class="u-title">Units</span>' +
      '<span class="u-phase">' + cap(ph) + ' phase</span>' +
      '<span class="u-sp"></span>' +
      '<label class="ctl">This army <select id="uSeat"><option value="attacker"' + (seat === 'attacker' ? ' selected' : '') + '>Attacker</option><option value="defender"' + (seat === 'defender' ? ' selected' : '') + '>Defender</option></select></label>' +
      (lastRoster ? '<button class="btn btn--ghost btn--xs" id="uLoad" type="button">Register roster</button>' : '') +
      '</div>';
    var body = any
      ? '<div class="u-body">' + seatSection('attacker') + seatSection('defender') + '</div>'
      : '<div class="u-empty">Load your roster (top toolbar), choose your seat, then <b>Register roster</b> to track unit actions each phase.</div>';
    root.innerHTML = '<div class="u">' + head + body + '</div>';
    wire();
  }

  function wire() {
    if (root._uWired) return; root._uWired = true;
    root.addEventListener('click', function (e) {
      if (e.target.closest('#uLoad')) { registerRoster(lastRoster); return; }
      var seg = e.target.closest('[data-act]'); if (!seg) return;
      var a = seg.getAttribute('data-act'), k = seg.getAttribute('data-k');
      if (a === 'move') setMove(k, seg.getAttribute('data-v'));
      else if (a === 'arrive') arrive(k);
      else if (a === 'destroyed') toggleDestroyed(k);
      else if (a === 'ures') { var u = U_(k); var g = u && unitGrants(u).filter(function (x) { return x.id === seg.getAttribute('data-r'); })[0]; if (g) adjustUnitRes(k, g, parseInt(seg.getAttribute('data-d'), 10) || 0); }
      else if (a === 'ares') { var sk2 = seg.getAttribute('data-seat'); var gg = armyGrants(sk2).filter(function (x) { return x.id === seg.getAttribute('data-r'); })[0]; if (gg) adjustArmyRes(sk2, gg, parseInt(seg.getAttribute('data-d'), 10) || 0); }
    });
    root.addEventListener('change', function (e) {
      var el = e.target.closest('[data-act]');
      if (el) {
        var a = el.getAttribute('data-act'), k = el.getAttribute('data-k');
        if (a === 'reserves') setReserves(k, el.value);
        else if (a === 'shot') toggleShot(k);
        else if (a === 'weapon') toggleWeapon(k, el.getAttribute('data-i'), el.getAttribute('data-n'));
        else if (a === 'fought') toggleFought(k);
        else if (a === 'pilein') togglePile(k);
        else if (a === 'consol') toggleCons(k);
        else if (a === 'detach') setDetachment(el.getAttribute('data-seat'), el.value || null);
        return;
      }
      if (e.target.id === 'uSeat') { seat = e.target.value; saveSeat(); render(); }
    });
  }

  function init(container) {
    root = container;
    E.subscribe(function () { render(); });
    render();
  }

  Pal.units = { init: init, cacheRoster: cacheRoster, registerRoster: registerRoster, seat: function () { return seat; } };
})(window.Pal);
