/* app.js — controller: file loading, tabs, rendering, print, overlay I/O. */
(function (Pal) {
  'use strict';
  var U = Pal.util;
  function $(id) { return document.getElementById(id); }

  var state = {
    roster: null,
    built: null,
    turn: 'you',
    checkState: {},
    cardOpts: { leaderNotes: true, abilityText: true }
  };

  /* ---------- rendering ---------- */
  function renderSummary() {
    var el = $('armySummary');
    if (!state.roster) { el.innerHTML = '<span class="muted">No roster loaded</span>'; return; }
    var r = state.roster, f = (r.forces && r.forces[0]) || {};
    var units = (r.forces || []).reduce(function (n, ff) { return n + (ff.units ? ff.units.length : 0); }, 0);
    el.innerHTML = '<div class="a-name">' + U.escapeHtml(r.name) + '</div>' +
      '<div class="a-meta"><b>' + U.escapeHtml(r.points) + '</b> pts &middot; <b>' + U.escapeHtml(f.faction || '') + '</b>' +
      (f.detachmentName ? ' &middot; ' + U.escapeHtml(f.detachmentName) : '') +
      ' &middot; ' + units + ' units</div>';
  }
  function renderChecklist() {
    if (!state.built) return;
    Pal.checklist.render($('checklistRoot'), state.built, {
      turn: state.turn,
      checkState: state.checkState,
      onToggleCheck: function (id, on) { if (on) state.checkState[id] = 1; else delete state.checkState[id]; }
    });
  }
  function renderCards() {
    if (!state.roster) return;
    Pal.cards.render($('cardsRoot'), state.roster, Pal.overlay.get(), state.cardOpts);
  }
  function renderAttachBar() {
    var bar = $('attachBar'); if (!bar) return;
    if (!state.roster) { bar.innerHTML = ''; return; }
    var units = [];
    (state.roster.forces || []).forEach(function (f) { (f.units || []).forEach(function (u) { units.push(u); }); });
    var byName = {};
    units.forEach(function (u) { (byName[u.name] = byName[u.name] || []).push(u); });
    var eff = U.effectiveAttachments(state.roster, Pal.overlay.get());
    var anyAuto = Object.keys(state.roster.autoAttachments || {}).length > 0;
    var rows = units.filter(function (u) { return u.isCharacter && u.leads && u.leads.length; }).map(function (L) {
      var cands = [], seen = {};
      L.leads.forEach(function (nm) {
        (byName[nm] || []).forEach(function (u) { if (u !== L && !seen[u.uid]) { seen[u.uid] = 1; cands.push(u); } });
      });
      if (!cands.length) return '';
      var opts = '<option value="">\u2014 not attached \u2014</option>' + cands.map(function (u) {
        var lbl = u.name + (u.points ? ' (' + u.points + ')' : '');
        return '<option value="' + u.uid + '"' + (eff[L.uid] === u.uid ? ' selected' : '') + '>' + U.escapeHtml(lbl) + '</option>';
      }).join('');
      return '<label class="attach-row"><span class="attach-leader">' + U.escapeHtml(L.name) + '</span>' +
        '<span class="attach-join">joins</span><select data-leader="' + U.escapeHtml(L.uid) + '">' + opts + '</select></label>';
    }).filter(Boolean);
    bar.innerHTML = rows.length
      ? '<span class="attach-bar__title">\u2694 Attachments</span>' +
        '<span class="attach-bar__note">' + (anyAuto ? 'auto-detected from your list \u2014 override if needed' : 'not set in this export \u2014 attach manually if you wish') + '</span>' +
        rows.join('')
      : '';
  }
  function renderEditor() {
    if (!state.roster) return;
    Pal.editor.render($('editorRoot'), state.roster, { views: refreshViews, all: refreshAll });
  }
  function refreshViews() {
    if (!state.roster) return;
    state.built = Pal.reminders.build(state.roster, Pal.overlay.get());
    renderChecklist();
    renderCards();
  }
  function refreshAll() { refreshViews(); renderEditor(); }

  function setRoster(roster) {
    state.roster = roster;
    state.checkState = {};
    renderSummary();
    renderAttachBar();
    if (Pal.units) Pal.units.cacheRoster(roster);
    refreshAll();
  }

  /* ---------- loading ---------- */
  async function loadFile(file) {
    try {
      var name = (file.name || '').toLowerCase();
      var text;
      if (/\.(rosz|zip)$/.test(name)) {
        var buf = new Uint8Array(await file.arrayBuffer());
        var entries = await Pal.unzip(buf);
        var ros = entries.filter(function (e) { return /\.ros$/i.test(e.name); })[0]
          || entries.filter(function (e) { return /\.(xml|json)$/i.test(e.name); })[0]
          || entries[0];
        if (!ros) throw new Error('No roster found inside the archive.');
        text = new TextDecoder().decode(ros.data);
      } else {
        text = await file.text();
      }
      var roster = Pal.parser.parseText(text);
      setRoster(roster);
      U.toast('Loaded: ' + (roster.name || 'roster') + ' (' + roster.points + ' pts)');
    } catch (err) {
      console.error(err);
      U.toast('Could not load that file: ' + (err && err.message || err), true);
    }
  }

  function loadSample() {
    fetch('GottaBlast.json')
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.text(); })
      .then(function (t) { setRoster(Pal.parser.parseText(t)); U.toast('Loaded sample \u2014 Dark Angels Gladius Task Force'); })
      .catch(function () {
        U.toast('Sample needs a local server. Use \u201cLoad roster\u2026\u201d and pick GottaBlast.json instead.', true);
      });
  }

  /* ---------- helpers ---------- */
  function activateTab(name) {
    var tabs = document.querySelectorAll('.tab');
    for (var i = 0; i < tabs.length; i++) tabs[i].classList.toggle('is-active', tabs[i].getAttribute('data-tab') === name);
    var panels = document.querySelectorAll('.tab-panel');
    for (var j = 0; j < panels.length; j++) panels[j].classList.toggle('is-active', panels[j].id === 'tab-' + name);
  }
  function setPaper(size) {
    document.body.classList.toggle('paper-a4', size === 'A4');
    document.body.classList.toggle('paper-letter', size !== 'A4');
    var margin = size === 'A4' ? '6mm' : '0.18in';
    $('pageStyle').textContent = '@page { size: ' + size + ' landscape; margin: ' + margin + '; }';
    if (state.roster) renderCards();
  }
  function setDensity(cls) {
    ['dens-comfortable', 'dens-compact', 'dens-tiny'].forEach(function (c) { document.body.classList.remove(c); });
    document.body.classList.add(cls);
    if (state.roster) renderCards();
  }
  function download(filename, text, type) {
    var blob = new Blob([text], { type: type || 'application/json' });
    var a = U.el('a', { href: URL.createObjectURL(blob), download: filename });
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 0);
  }

  /* ---------- wiring ---------- */
  function init() {
    Pal.overlay.load();

    // Play Mode (beta) — each subsystem is isolated so a failure can never break
    // core navigation/wiring (which is attached below).
    function safe(label, fn) { try { fn(); } catch (e) { console.error('[play init] ' + label + ' failed:', e); } }
    safe('rulesdb', function () {
      if (Pal.rulesdb) {
        if (Pal.remotedb) Pal.remotedb.applyCached(); // re-apply any previously-fetched pack, no network
        Pal.rulesdb.init();
        if (Pal.play) Pal.play.render($('playRoot'));
      }
    });
    safe('engine', function () {
      if (Pal.engine) Pal.engine.init({
        seats: { attacker: { cp: 0, vp: 0 }, defender: { cp: 0, vp: 0 } },
        game: { started: false, firstSeat: 'attacker', round: 1, active: 'attacker', phase: 'command', over: false, mission: { primary: null, deployment: null, twist: null }, config: { secondaries: 'tactical', twists: true, gambits: true, secret: false, misery: false, challenger: false } },
        scoring: { attacker: { fixed: [null, null], hand: [] }, defender: { fixed: [null, null], hand: [] } },
        detachment: { attacker: null, defender: null },
        tracks: { misery: { level: 0 }, challenger: { attacker: [], defender: [] }, secret: { attacker: { set: false, revealed: false, text: '' }, defender: { set: false, revealed: false, text: '' } } }
      });
    });
    safe('clock', function () { if (Pal.clock) Pal.clock.init($('clockRoot')); });
    safe('gametrack', function () { if (Pal.gametrack) Pal.gametrack.init($('trackRoot')); });
    safe('gameshell', function () { if (Pal.gameshell) Pal.gameshell.init($('shellRoot')); });
    safe('units', function () { if (Pal.units) Pal.units.init($('unitsRoot')); });
    safe('scoring', function () { if (Pal.scoring) Pal.scoring.init($('scoreRoot')); });
    safe('tracks', function () { if (Pal.tracks) Pal.tracks.init($('tracksRoot')); });
    safe('sync', function () { if (Pal.sync) Pal.sync.init(); });
    safe('syncui', function () { if (Pal.syncui) Pal.syncui.init($('syncRoot')); });

    $('tabs').addEventListener('click', function (e) {
      var b = e.target.closest('.tab'); if (b) activateTab(b.getAttribute('data-tab'));
    });

    $('file').addEventListener('change', function () { if (this.files[0]) loadFile(this.files[0]); this.value = ''; });
    $('btnSample').addEventListener('click', loadSample);

    // turn toggle
    $('turnSeg').addEventListener('click', function (e) {
      var b = e.target.closest('.seg__btn'); if (!b) return;
      state.turn = b.getAttribute('data-turn');
      var btns = this.querySelectorAll('.seg__btn');
      for (var i = 0; i < btns.length; i++) btns[i].classList.toggle('is-active', btns[i] === b);
      renderChecklist();
    });
    $('btnNewTurn').addEventListener('click', function () {
      state.checkState = {}; renderChecklist(); U.toast('New turn \u2014 checklist reset');
    });
    $('optDense').addEventListener('change', function () {
      $('checklistRoot').classList.toggle('is-dense', this.checked);
    });

    // cards controls
    $('paperSize').addEventListener('change', function () { setPaper(this.value); });
    $('density').addEventListener('change', function () { setDensity(this.value); });
    $('optLeaderNotes').addEventListener('change', function () { state.cardOpts.leaderNotes = this.checked; renderCards(); });
    $('optAbilityText').addEventListener('change', function () { state.cardOpts.abilityText = this.checked; renderCards(); });
    $('attachBar').addEventListener('change', function (e) {
      var sel = e.target.closest('select[data-leader]'); if (!sel) return;
      Pal.overlay.setAttachment(sel.getAttribute('data-leader'), sel.value || null);
      renderCards();
    });
    $('btnPrint').addEventListener('click', function () {
      if (!state.roster) { U.toast('Load a roster first', true); return; }
      window.print();
    });

    // overlay import/export/reset
    $('btnExportOverlay').addEventListener('click', function () {
      download('40kpal-notes.json', Pal.overlay.exportText());
      U.toast('Exported your notes');
    });
    $('btnImportOverlay').addEventListener('click', function () { $('overlayFile').click(); });
    $('overlayFile').addEventListener('change', function () {
      var f = this.files[0]; if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        try { Pal.overlay.importObj(JSON.parse(reader.result)); renderAttachBar(); refreshAll(); U.toast('Notes imported'); }
        catch (e) { U.toast('That file isn\u2019t valid notes JSON', true); }
      };
      reader.readAsText(f); this.value = '';
    });
    $('btnResetOverlay').addEventListener('click', function () {
      if (!confirm('Clear all your custom reminders, phase overrides, and unit notes?')) return;
      Pal.overlay.reset(); renderAttachBar(); refreshAll(); U.toast('Your edits were cleared');
    });

    // drag & drop anywhere
    var dropEl = $('dropOverlay'), depth = 0;
    window.addEventListener('dragover', function (e) { e.preventDefault(); });
    window.addEventListener('dragenter', function (e) {
      if (e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], 'Files') >= 0) {
        e.preventDefault(); depth++; dropEl.classList.add('is-active');
      }
    });
    window.addEventListener('dragleave', function () { depth--; if (depth <= 0) { depth = 0; dropEl.classList.remove('is-active'); } });
    window.addEventListener('drop', function (e) {
      e.preventDefault(); depth = 0; dropEl.classList.remove('is-active');
      var f = e.dataTransfer && e.dataTransfer.files[0]; if (f) loadFile(f);
    });

    setPaper('Letter');
    setDensity('dens-compact');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window.Pal);
