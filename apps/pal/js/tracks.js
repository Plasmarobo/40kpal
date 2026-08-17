/* tracks.js — interactive homebrew tracks for Play Mode: Misery (Horde), Challenger
 * cards, and Secret objectives. Each is shown only when enabled by the per-game config
 * (the feature gates). All edits are engine actions (logged / undoable / synced).
 *
 * SECRECY: a Secret objective must not leak to the opponent over sync, so its text is
 * kept LOCAL (localStorage) until the player reveals it. Only a "set" flag syncs before
 * the reveal; on reveal the text is written into the shared state for both players.
 */
window.Pal = window.Pal || {};
(function (Pal) {
  'use strict';
  var U = Pal.util, esc = U.escapeHtml;
  var E = Pal.engine;
  var root = null;

  function cap(s) { return String(s).charAt(0).toUpperCase() + String(s).slice(1); }
  function gs() { return E.getState().game || {}; }
  function cfg() { return (gs().config) || {}; }
  function tracks() {
    var t = E.getState().tracks || {};
    t.misery = t.misery || { level: 0 };
    t.challenger = t.challenger || { attacker: [], defender: [] };
    t.secret = t.secret || { attacker: { set: false, revealed: false, text: '' }, defender: { set: false, revealed: false, text: '' } };
    return t;
  }
  var SEATS = ['attacker', 'defender'];

  /* ---------- Misery ---------- */
  function miseryAdjust(d) {
    E.dispatch({ type: 'misery', label: 'Misery level ' + (d > 0 ? '+' : '') + d }, function (s) {
      s.tracks = s.tracks || {}; s.tracks.misery = s.tracks.misery || { level: 0 };
      s.tracks.misery.level = Math.max(0, (s.tracks.misery.level || 0) + d);
    });
  }

  /* ---------- Challenger ---------- */
  function challengerAdd(seat, text) {
    text = (text || '').trim(); if (!text) return;
    E.dispatch({ type: 'challenger.add', by: seat, label: cap(seat) + ' challenge: ' + text }, function (s) {
      s.tracks = s.tracks || {}; s.tracks.challenger = s.tracks.challenger || { attacker: [], defender: [] };
      (s.tracks.challenger[seat] = s.tracks.challenger[seat] || []).push({ text: text, done: false });
    });
  }
  function challengerToggle(seat, i) {
    E.dispatch({ type: 'challenger.done', by: seat, label: cap(seat) + ' challenge toggled' }, function (s) {
      var a = s.tracks.challenger[seat]; if (a && a[i]) a[i].done = !a[i].done;
    });
  }
  function challengerRemove(seat, i) {
    E.dispatch({ type: 'challenger.del', by: seat, label: cap(seat) + ' challenge removed' }, function (s) {
      var a = s.tracks.challenger[seat]; if (a) a.splice(i, 1);
    });
  }

  /* ---------- Secret (local until revealed) ---------- */
  function secretLocal(seat) { try { return localStorage.getItem('pal-secret-' + seat) || ''; } catch (e) { return ''; } }
  function setSecretLocal(seat, t) { try { localStorage.setItem('pal-secret-' + seat, t || ''); } catch (e) { } }
  function secretSet(seat, text) {
    setSecretLocal(seat, text);
    E.dispatch({ type: 'secret.set', by: seat, label: cap(seat) + ' set a secret objective' }, function (s) {
      s.tracks = s.tracks || {}; s.tracks.secret = s.tracks.secret || {};
      s.tracks.secret[seat] = { set: !!(text || '').trim(), revealed: false, text: '' };
    });
  }
  function secretReveal(seat) {
    var text = secretLocal(seat);
    E.dispatch({ type: 'secret.reveal', by: seat, label: cap(seat) + ' revealed: ' + (text || '(none)') }, function (s) {
      s.tracks.secret[seat] = { set: true, revealed: true, text: text };
    });
  }

  /* ---------- rendering ---------- */
  function miseryTier(lvl) {
    var d = Pal.rulesdb && Pal.rulesdb.get('misery', 'misery-track');
    var tiers = (d && d.tiers) || [];
    if (!tiers.length) return null;
    var t = tiers[0];
    tiers.forEach(function (x) { if (x.level <= lvl) t = x; });
    return t;
  }
  function miseryHtml() {
    var lvl = tracks().misery.level || 0;
    var t = miseryTier(lvl);
    var tierH = t ? '<div class="tk-tier"><b>' + esc(t.name) + '</b> \u2014 ' + esc(t.effect) + '</div>' : '';
    return '<div class="tk-card"><div class="tk-card__t">Misery (Horde Mode)</div>' +
      '<div class="tk-misery"><button class="u-res-btn" data-act="mis" data-d="-1" type="button">\u2212</button>' +
      '<b>Level ' + lvl + '</b>' +
      '<button class="u-res-btn" data-act="mis" data-d="1" type="button">+</button></div>' +
      tierH +
      '<div class="tk-hint">Escalation level \u2014 raise as the horde intensifies.</div></div>';
  }
  function challengerHtml() {
    var t = tracks().challenger;
    var cols = SEATS.map(function (sk) {
      var list = t[sk] || [];
      var items = list.length ? list.map(function (c, i) {
        return '<label class="tk-chal' + (c.done ? ' is-done' : '') + '"><input type="checkbox" data-act="chtog" data-seat="' + sk + '" data-i="' + i + '"' + (c.done ? ' checked' : '') + '>' +
          '<span>' + esc(c.text) + '</span><button class="sc-x" data-act="chdel" data-seat="' + sk + '" data-i="' + i + '" type="button">\u00d7</button></label>';
      }).join('') : '<div class="tk-empty">No challenges.</div>';
      return '<div class="tk-col"><div class="tk-col__t">' + cap(sk) + '</div>' + items +
        '<div class="tk-add"><input type="text" data-secret-row="0" id="chIn-' + sk + '" placeholder="Add a challenge\u2026">' +
        '<button class="btn btn--xs" data-act="chadd" data-seat="' + sk + '" type="button">Add</button></div></div>';
    }).join('');
    return '<div class="tk-card"><div class="tk-card__t">Challenger Cards</div><div class="tk-cols">' + cols + '</div></div>';
  }
  function secretHtml() {
    var t = tracks().secret;
    var cols = SEATS.map(function (sk) {
      var s = t[sk] || { set: false, revealed: false, text: '' };
      var inner;
      if (s.revealed) {
        inner = '<div class="tk-secret-reveal">Revealed: <b>' + esc(s.text || '(none)') + '</b></div>';
      } else {
        inner = '<input type="text" id="secIn-' + sk + '" placeholder="Your secret (stays local)\u2026" value="' + esc(secretLocal(sk)) + '">' +
          '<button class="btn btn--xs" data-act="secset" data-seat="' + sk + '" type="button">Set</button>' +
          (s.set ? '<span class="tk-secret-hidden">\u25cf hidden</span><button class="btn btn--xs" data-act="secrev" data-seat="' + sk + '" type="button">Reveal</button>' : '');
      }
      return '<div class="tk-col"><div class="tk-col__t">' + cap(sk) + '</div><div class="tk-secret">' + inner + '</div></div>';
    }).join('');
    return '<div class="tk-card"><div class="tk-card__t">Secret Objectives</div><div class="tk-cols">' + cols + '</div>' +
      '<div class="tk-hint">Secret text is kept on this machine until you Reveal it.</div></div>';
  }

  function render() {
    if (!root) return;
    var c = cfg(), parts = [];
    if (c.misery) parts.push(miseryHtml());
    if (c.challenger) parts.push(challengerHtml());
    if (c.secret) parts.push(secretHtml());
    if (!parts.length) { root.innerHTML = ''; return; }   // nothing enabled → no panel
    root.innerHTML = '<div class="tk"><div class="tk-head"><span class="tk-title">Tracks</span></div>' + parts.join('') + '</div>';
    wire();
  }

  function wire() {
    if (root._tkWired) return; root._tkWired = true;
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b) return;
      var a = b.getAttribute('data-act'), seat = b.getAttribute('data-seat');
      if (a === 'mis') miseryAdjust(parseInt(b.getAttribute('data-d'), 10) || 0);
      else if (a === 'chadd') { var inp = root.querySelector('#chIn-' + seat); if (inp) { challengerAdd(seat, inp.value); } }
      else if (a === 'chtog') challengerToggle(seat, parseInt(b.getAttribute('data-i'), 10));
      else if (a === 'chdel') challengerRemove(seat, parseInt(b.getAttribute('data-i'), 10));
      else if (a === 'secset') { var si = root.querySelector('#secIn-' + seat); secretSet(seat, si ? si.value : ''); }
      else if (a === 'secrev') secretReveal(seat);
    });
  }

  function init(container) {
    root = container;
    E.subscribe(function () { render(); });
    render();
  }

  Pal.tracks = { init: init };
})(window.Pal);
