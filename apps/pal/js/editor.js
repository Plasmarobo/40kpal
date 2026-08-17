/* editor.js — Rules Editor tab: add custom reminders, re-file generated triggers,
   and jot per-unit "if the leader dies" notes. Persists via Pal.overlay. */
window.Pal = window.Pal || {};
(function (Pal) {
  'use strict';
  var U = Pal.util, esc = U.escapeHtml;

  function field(label, ctrl) { return U.el('label', { class: 'field' }, [label, ctrl]); }

  function phaseSelect(current, onChange) {
    var sel = U.el('select', { onchange: function () { onChange(this.value); } });
    Pal.reminders.PHASES.forEach(function (p) {
      var o = U.el('option', { value: p.id }, p.title);
      if (p.id === current) o.selected = true;
      sel.appendChild(o);
    });
    return sel;
  }
  function turnSelect(current, onChange) {
    var sel = U.el('select', { onchange: function () { onChange(this.value); } });
    [['you', 'Your turn'], ['opp', "Opponent's turn"]].forEach(function (p) {
      var o = U.el('option', { value: p[0] }, p[1]);
      if (p[0] === current) o.selected = true;
      sel.appendChild(o);
    });
    return sel;
  }

  function group(title, count, rows) {
    var head = U.el('div', { class: 'ed-group__head' }, [
      title, count != null ? U.el('span', { class: 'count' }, count + ' item' + (count === 1 ? '' : 's')) : null
    ]);
    var g = U.el('div', { class: 'ed-group' }, [head]);
    rows.forEach(function (r) { g.appendChild(r); });
    return g;
  }

  function addForm(cb) {
    var title = U.el('input', { type: 'text', placeholder: 'e.g. Rapid Ingress \u2014 1CP' });
    var detail = U.el('textarea', { placeholder: 'Full text / what to remember\u2026' });
    var phase = phaseSelect('command', function () {});
    var turn = turnSelect('you', function () {});
    var btn = U.el('button', { class: 'btn', type: 'button', onclick: function () {
      if (!title.value.trim()) { U.toast('Give the reminder a title', true); return; }
      Pal.overlay.addTrigger({ title: title.value.trim(), detail: detail.value.trim(), phase: phase.value, turn: turn.value, source: 'Custom' });
      U.toast('Reminder added'); cb.all();
    } }, 'Add reminder');

    var body = U.el('div', { class: 'ed-add' }, [
      field('Title', title),
      U.el('div', { class: 'ed-add__row' }, [field('Phase', phase), field('Turn', turn)]),
      field('Text (supports **bold**, ^^keyword^^, [WEAPON KEYWORD])', detail),
      btn
    ]);
    return group('Add a reminder / stratagem', null, [body]);
  }

  function generatedGroup(roster, cb) {
    var base = Pal.reminders.build(roster, {});      // canonical, ignores edits so hidden items still show
    var edits = Pal.overlay.get().edits;
    var rows = base.all.filter(function (t) { return t.kind !== 'custom'; }).map(function (t) {
      var e = edits[t.id] || {};
      var top = U.el('div', { class: 'ed-row__top' }, [
        U.el('span', { class: 'ed-row__title' }, [t.title, U.el('span', { class: 'muted' }, '  \u2014 ' + t.source)]),
        phaseSelect(e.phase || t.phase, function (v) { Pal.overlay.setEdit(t.id, { phase: v === t.phase ? null : v }); cb.views(); }),
        U.el('label', { class: 'chk-inline' }, [
          U.el('input', { type: 'checkbox', checked: e.hidden ? 'checked' : null, onchange: function () {
            Pal.overlay.setEdit(t.id, { hidden: this.checked || null }); cb.views();
          } }), 'Hide'
        ])
      ]);
      return U.el('div', { class: 'ed-row' }, [top]);
    });
    if (!rows.length) rows = [U.el('div', { class: 'ed-row' }, U.el('span', { class: 'muted' }, 'No generated triggers.'))];
    return group('Generated triggers \u2014 re-file or hide', base.all.filter(function (t) { return t.kind !== 'custom'; }).length, rows);
  }

  function customGroup(cb) {
    var customs = Pal.overlay.get().triggers;
    var rows = customs.map(function (t) {
      var titleI = U.el('input', { type: 'text', value: t.title || '', onchange: function () { Pal.overlay.updateTrigger(t.id, { title: this.value }); cb.views(); } });
      var detailT = U.el('textarea', { onchange: function () { Pal.overlay.updateTrigger(t.id, { detail: this.value }); cb.views(); } }, t.detail || '');
      var ph = phaseSelect(t.phase || 'command', function (v) { Pal.overlay.updateTrigger(t.id, { phase: v }); cb.views(); });
      var del = U.el('button', { class: 'btn btn--danger ed-del', type: 'button', onclick: function () { Pal.overlay.removeTrigger(t.id); U.toast('Removed'); cb.all(); } }, 'Delete');
      return U.el('div', { class: 'ed-row' }, [
        U.el('div', { class: 'ed-row__top' }, [titleI, ph, del]),
        detailT
      ]);
    });
    if (!rows.length) rows = [U.el('div', { class: 'ed-row' }, U.el('span', { class: 'muted' }, 'No custom reminders yet \u2014 add stratagems above.'))];
    return group('Custom reminders', customs.length, rows);
  }

  function notesGroup(roster, cb) {
    var notes = Pal.overlay.get().notes;
    var rows = [];
    (roster.forces || []).forEach(function (force) {
      (force.units || []).forEach(function (u) {
        var ta = U.el('textarea', {
          placeholder: u.ledBy && u.ledBy.length ? 'e.g. loses Azrael\u2019s Sustained Hits if he dies' : 'reminder for this unit\u2026',
          onchange: function () { Pal.overlay.setNote(u.name, this.value); cb.views(); }
        }, notes[u.name] || '');
        rows.push(U.el('div', { class: 'ed-row' }, [
          U.el('div', { class: 'ed-row__top' }, [U.el('span', { class: 'ed-row__title' }, u.name + (u.points ? '  (' + u.points + ' pts)' : ''))]),
          ta
        ]));
      });
    });
    return group('Unit notes (printed on cards)', rows.length, rows);
  }

  function render(container, roster, cb) {
    U.clear(container);
    container.appendChild(addForm(cb));
    container.appendChild(generatedGroup(roster, cb));
    container.appendChild(customGroup(cb));
    container.appendChild(notesGroup(roster, cb));
  }

  Pal.editor = { render: render };
})(window.Pal);
