/* scoring.js — Secondaries + score prompts for Play Mode.
 *
 * Manual scoring by design: the app can't reliably judge board state, so instead it
 * surfaces a CHECKLIST of what is scoreable for the active player at the right time
 * (Primary in the Command phase from round 2; Secondaries at End of turn) and lets the
 * user mark the VP. Each "Score" is an engine action (logged / undoable / synced) that
 * adds to that seat's VP — so the Game Log doubles as a scoring audit trail.
 *
 * Secondaries follow the per-game config: Tactical (draw a hand) or Fixed (pick 2).
 * State: state.scoring[seat] = { fixed:[id,id], hand:[id,...] }.
 */
window.Pal = window.Pal || {};
(function (Pal) {
  'use strict';
  var U = Pal.util, esc = U.escapeHtml;
  var E = Pal.engine, DB = Pal.rulesdb;
  var root = null, viewSeat = null;   // null = follow the active player
  var _shownKey = null;               // scoring-window key already prompted (per seat/round)

  function cap(s) { return String(s).charAt(0).toUpperCase() + String(s).slice(1); }
  function gs() { return E.getState().game || {}; }
  function sc() { return E.getState().scoring || { attacker: { fixed: [], hand: [] }, defender: { fixed: [], hand: [] } }; }
  function seatOf() { return viewSeat || gs().active || 'attacker'; }
  function mode() { return ((gs().config) || {}).secondaries === 'fixed' ? 'fixed' : 'tactical'; }
  function activeSecondaries(seat) {
    var s = sc()[seat] || {};
    return (mode() === 'fixed' ? (s.fixed || []) : (s.hand || [])).filter(Boolean);
  }

  /* ---------- actions (logged / undoable / synced) ---------- */
  function setFixed(seat, idx, id) {
    var ent = id ? DB.get('secondary', id) : null;
    E.dispatch({ type: 'sec.fixed', by: seat, label: cap(seat) + ' fixed secondary ' + (idx + 1) + ': ' + (ent ? ent.name : 'none') }, function (s) {
      s.scoring[seat].fixed = s.scoring[seat].fixed || [null, null]; s.scoring[seat].fixed[idx] = id || null;
    });
  }
  function draw(seat, id) {
    var ent = DB.get('secondary', id); if (!ent) return;
    E.dispatch({ type: 'sec.draw', by: seat, label: cap(seat) + ' drew: ' + ent.name }, function (s) {
      s.scoring[seat].hand = s.scoring[seat].hand || []; if (s.scoring[seat].hand.indexOf(id) < 0) s.scoring[seat].hand.push(id);
    });
  }
  function drawRandom(seat) {
    var pool = DB.all('secondary', { season: DB.activeSeason() }).map(function (e) { return e.id; });
    var have = (sc()[seat].hand) || [];
    var avail = pool.filter(function (id) { return have.indexOf(id) < 0; });
    if (!avail.length) { U.toast('No more secondaries to draw'); return; }
    draw(seat, avail[Math.floor(Math.random() * avail.length)]);
  }
  function discard(seat, id) {
    var ent = DB.get('secondary', id);
    E.dispatch({ type: 'sec.discard', by: seat, label: cap(seat) + ' discarded: ' + (ent ? ent.name : id) }, function (s) {
      s.scoring[seat].hand = (s.scoring[seat].hand || []).filter(function (x) { return x !== id; });
    });
  }
  function score(seat, name, vp) {
    if (!(vp > 0)) return;
    E.dispatch({ type: 'score', by: seat, label: 'Scored ' + name + ': +' + vp + ' VP (R' + (gs().round || 1) + ')' }, function (s) {
      s.seats[seat] = s.seats[seat] || { cp: 0, vp: 0 }; s.seats[seat].vp = (s.seats[seat].vp || 0) + vp;
    });
  }

  /* ---------- scoring window + confirm modal ---------- */
  function kindForPhase() {
    var g = gs();
    if (g.phase === 'command' && (g.round || 1) >= 2) return 'primary';
    if (g.phase === 'end') return 'secondary';
    return null;
  }
  function scoreItems(kind, seat) {
    var items = [];
    if (kind === 'primary') {
      var pid = (gs().mission || {}).primary; var p = pid ? DB.get('primary', pid) : null;
      if (p) items.push({ name: p.name + ' (Primary)' });
    } else {
      activeSecondaries(seat).forEach(function (id) { var e = DB.get('secondary', id); if (e) items.push({ name: e.name }); });
    }
    return items;
  }
  function openScoreModal(kind) {
    if (!Pal.modal) return;
    kind = kind || 'secondary';
    var g = gs(), seat = g.active || seatOf(), round = g.round || 1;
    var items = scoreItems(kind, seat);
    var title = (kind === 'primary' ? 'Score Primary' : 'Score Secondaries') + ' \u2014 ' + cap(seat) + ', Round ' + round;
    var body = items.length
      ? '<div class="scm"><div class="scm-hint">Confirm or edit the VP scored, then Confirm.</div>' + items.map(function (it, i) {
          return '<label class="scm-row"><span class="scm-name">' + esc(it.name) + '</span>' +
            '<input class="scm-vp" type="number" min="0" value="0" data-i="' + i + '"></label>';
        }).join('') + '</div>'
      : '<div class="scm-empty">No ' + (kind === 'primary' ? 'primary mission' : 'secondaries') + ' to score for ' + cap(seat) + '.</div>';
    Pal.modal.open({
      title: title, body: body,
      actions: [{ id: 'cancel', label: 'Cancel', kind: 'ghost' }, { id: 'confirm', label: 'Confirm scores', kind: 'primary' }],
      onOpen: function (panel) { var f = panel.querySelector('.scm-vp'); if (f) f.focus(); },
      onAction: function (id, panel) {
        if (id === 'confirm') {
          E.transaction(kind === 'primary' ? 'Score Primary' : 'Score Secondaries', function () {
            var ins = panel.querySelectorAll('.scm-vp');
            for (var i = 0; i < ins.length; i++) {
              var idx = parseInt(ins[i].getAttribute('data-i'), 10), vp = parseInt(ins[i].value, 10) || 0;
              if (vp > 0 && items[idx]) score(seat, items[idx].name, vp);
            }
          });
        }
        Pal.modal.close();
      }
    });
  }
  function shouldAutoOpen(g) {
    try { return !Pal.sync || !Pal.sync.isConnected() || Pal.sync.mySeat() === g.active; } catch (e) { return true; }
  }
  // Auto-open the confirm modal once when a scoring window opens (keyed per seat+round).
  function checkWindow() {
    var g = gs();
    if (!g.started) { _shownKey = null; return; }
    var k = kindForPhase();
    var key = k ? (k + ':' + g.active + ':' + g.round) : null;
    if (!key) { _shownKey = null; return; }
    if (key === _shownKey) return;
    _shownKey = key;
    if (shouldAutoOpen(g) && !Pal.modal.isOpen()) openScoreModal(k);
  }

  /* ---------- rendering ---------- */
  // fixedOnly: Fixed play may only pick cards with the Fixed symbol.
  function secOptions(selId, fixedOnly) {
    var list = DB.all('secondary', { season: DB.activeSeason() }).filter(function (e) {
      return !fixedOnly || e.fixedEligible || e.id === selId;
    });
    return '<option value="">\u2014 choose \u2014</option>' + list.map(function (e) {
      return '<option value="' + esc(e.id) + '"' + (e.id === selId ? ' selected' : '') + '>' + esc(e.name) + '</option>';
    }).join('');
  }

  function setupHtml(seat) {
    if (mode() === 'fixed') {
      var fx = (sc()[seat].fixed) || [null, null];
      return '<div class="sc-setup"><span class="sc-lbl">Fixed secondaries</span>' +
        '<select data-act="fixed" data-seat="' + seat + '" data-idx="0">' + secOptions(fx[0], true) + '</select>' +
        '<select data-act="fixed" data-seat="' + seat + '" data-idx="1">' + secOptions(fx[1], true) + '</select></div>';
    }
    return '<div class="sc-setup"><span class="sc-lbl">Draw secondary</span>' +
      '<select id="scDraw">' + secOptions(null) + '</select>' +
      '<button class="btn btn--xs" data-act="drawsel" data-seat="' + seat + '" type="button">Draw</button>' +
      '<button class="btn btn--ghost btn--xs" data-act="drawrand" data-seat="' + seat + '" type="button">Random</button></div>';
  }

  function scoreRow(src, name, suggest, hot) {
    return '<div class="sc-row' + (hot ? ' is-hot' : '') + '" data-src="' + esc(src) + '">' +
      '<span class="sc-row__name">' + esc(name) + '</span>' +
      '<input class="sc-vp" type="number" min="0" value="' + (suggest || 0) + '" size="3">' +
      '<button class="sc-score btn btn--xs" type="button">Score</button></div>';
  }

  function render() {
    if (!root) return;
    var g = gs();
    if (!g.started) { root.innerHTML = '<div class="sc"><div class="sc-head"><span class="sc-title">Secondaries &amp; Scoring</span></div><div class="sc-empty">Start a game to track secondaries and score.</div></div>'; wire(); return; }
    var seat = seatOf();
    var primId = (g.mission && g.mission.primary) || null;
    var prim = primId ? DB.get('primary', primId) : null;
    var secs = activeSecondaries(seat);

    var rows = '';
    if (prim) rows += scoreRow('primary', prim.name + ' (Primary)', 0);
    secs.forEach(function (id) { var e = DB.get('secondary', id); if (e) rows += scoreRow('sec:' + id, e.name, 0); });
    if (!rows) rows = '<div class="sc-empty">No primary or secondaries selected yet.</div>';

    var hand = '';
    if (mode() === 'tactical') {
      var h = (sc()[seat].hand) || [];
      hand = h.length ? '<div class="sc-hand">' + h.map(function (id) { var e = DB.get('secondary', id); return '<span class="sc-card">' + esc(e ? e.name : id) + '<button class="sc-x" data-act="discard" data-seat="' + seat + '" data-id="' + esc(id) + '" type="button" title="Discard">\u00d7</button></span>'; }).join('') + '</div>' : '';
    }

    var vp = ((E.getState().seats || {})[seat] || {}).vp || 0;
    root.innerHTML = '<div class="sc">' +
      '<div class="sc-head"><span class="sc-title">Secondaries &amp; Scoring</span>' +
        '<span class="sc-mode">' + (mode() === 'fixed' ? 'Fixed' : 'Tactical') + '</span>' +
        '<span class="sc-sp"></span>' +        '<button class="btn btn--xs" id="scOpen" type="button">Score\u2026</button>' +        '<div class="seg sc-seat"><button class="seg__btn' + (seat === 'attacker' ? ' is-active' : '') + '" data-seat="attacker" data-act="view" type="button">Attacker</button>' +
          '<button class="seg__btn' + (seat === 'defender' ? ' is-active' : '') + '" data-seat="defender" data-act="view" type="button">Defender</button></div>' +
        '<span class="sc-vp-tot">' + cap(seat) + ' VP: <b>' + vp + '</b></span></div>' +
      setupHtml(seat) + hand +
      '<div class="sc-rows">' + rows + '</div></div>';
    wire();
  }

  function wire() {
    if (root._scWired) return; root._scWired = true;
    root.addEventListener('click', function (e) {
      if (e.target.closest('#scOpen')) { openScoreModal(kindForPhase() || 'secondary'); return; }
      var b = e.target.closest('[data-act]');
      if (b) {
        var a = b.getAttribute('data-act'), seat = b.getAttribute('data-seat');
        if (a === 'view') { viewSeat = seat; render(); return; }
        if (a === 'drawsel') { var sel = root.querySelector('#scDraw'); if (sel && sel.value) draw(seat, sel.value); return; }
        if (a === 'drawrand') { drawRandom(seat); return; }
        if (a === 'discard') { discard(seat, b.getAttribute('data-id')); return; }
      }
      var sb = e.target.closest('.sc-score');
      if (sb) {
        var row = sb.closest('.sc-row'); if (!row) return;
        var vp = parseInt(row.querySelector('.sc-vp').value, 10) || 0;
        var name = row.querySelector('.sc-row__name').textContent;
        score(seatOf(), name, vp);
      }
    });
    root.addEventListener('change', function (e) {
      var sel = e.target.closest('select[data-act="fixed"]');
      if (sel) setFixed(sel.getAttribute('data-seat'), parseInt(sel.getAttribute('data-idx'), 10), sel.value || null);
    });
  }

  function init(container) {
    root = container;
    E.subscribe(function () { render(); checkWindow(); });
    render();
    checkWindow();
  }

  Pal.scoring = { init: init, render: render };
})(window.Pal);
