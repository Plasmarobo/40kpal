/* checklist.js — turn-sequence flow with checkable triggers. */
window.Pal = window.Pal || {};
(function (Pal) {
  'use strict';
  var U = Pal.util;
  var esc = U.escapeHtml, fmt = U.fmt;

  var KIND_LABEL = {
    army: 'Army', detachment: 'Detach', ability: 'Ability',
    core: 'Core', stratagem: 'Strat', custom: 'Custom'
  };
  var FREQ_LABEL = { game: '1&times;/game', round: '1&times;/round', turn: '1&times;/turn', phase: '1&times;/phase' };
  var FREQ_CLASS = { game: 'tag--freq-game', round: 'tag--freq-round', turn: 'tag--freq-turn', phase: 'tag--freq-turn' };

  function trigHtml(t, ctx) {
    var done = ctx.checkState && ctx.checkState[t.id];
    var tags = '<span class="tag tag--' + t.kind + '">' + (KIND_LABEL[t.kind] || 'Rule') + '</span>' +
      (t.freq ? '<span class="tag ' + FREQ_CLASS[t.freq] + '">' + FREQ_LABEL[t.freq] + '</span>' : '') +
      (t.roundOne ? '<span class="tag tag--freq-round">R1</span>' : '');
    return '<div class="trig' + (done ? ' is-done' : '') + '" data-id="' + esc(t.id) + '">' +
      '<div class="trig__row"><input type="checkbox"' + (done ? ' checked' : '') + ' aria-label="done">' +
      '<div class="trig__main"><span class="trig__title">' + esc(t.title) + '</span>' +
      '<span class="trig__tags">' + tags + '</span>' +
      '<div class="trig__src">' + esc(t.source) + '</div></div></div>' +
      (t.detail ? '<div class="trig__detail is-hidden">' + fmt(t.detail) + '</div>' : '') +
      '</div>';
  }

  function phaseHtml(p, no, ctx) {
    var rows = p.items.length
      ? p.items.map(function (t) { return trigHtml(t, ctx); }).join('')
      : '<div class="phase__empty">No special triggers &mdash; play the phase as normal.</div>';
    return '<section class="phase" id="phase-' + p.id + '" data-group="' + p.group + '">' +
      '<div class="phase__head"><span class="phase__no">' + no + '</span>' +
      '<span class="phase__title">' + esc(p.title) + '</span>' +
      '<span class="phase__count">' + p.items.length + ' trigger' + (p.items.length === 1 ? '' : 's') + '</span></div>' +
      '<div class="phase__body">' + rows + '</div></section>';
  }

  function render(container, built, ctx) {
    ctx = ctx || {};
    var turn = ctx.turn || 'you';
    var visible = built.phases.filter(function (p) {
      if (p.id === 'any') return true;
      return turn === 'you' ? p.group === 'you' : p.group === 'opp';
    });

    var seq = '<div class="seq-bar">' + visible.map(function (p, i) {
      return (i ? '<span class="seq-arrow">&rarr;</span>' : '') +
        '<a class="seq-pill' + (p.items.length ? '' : ' is-empty') + '" data-go="phase-' + p.id + '">' +
        esc(p.title) + '<span class="n">' + p.items.length + '</span></a>';
    }).join('') + '</div>';

    container.innerHTML = seq + visible.map(function (p, i) { return phaseHtml(p, i + 1, ctx); }).join('');
    wire(container, ctx);
  }

  function wire(container, ctx) {
    if (container._wired) return;
    container._wired = true;
    container.addEventListener('change', function (e) {
      if (!e.target.matches('input[type=checkbox]')) return;
      var trig = e.target.closest('.trig'); if (!trig) return;
      var id = trig.getAttribute('data-id');
      trig.classList.toggle('is-done', e.target.checked);
      if (ctx.onToggleCheck) ctx.onToggleCheck(id, e.target.checked);
    });
    container.addEventListener('click', function (e) {
      var pill = e.target.closest('.seq-pill');
      if (pill) {
        var el = document.getElementById(pill.getAttribute('data-go'));
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (e.target.matches('input[type=checkbox]')) return;
      var row = e.target.closest('.trig__row');
      if (row) {
        var det = row.parentNode.querySelector('.trig__detail');
        if (det) det.classList.toggle('is-hidden');
      }
    });
  }

  Pal.checklist = { render: render };
})(window.Pal);
