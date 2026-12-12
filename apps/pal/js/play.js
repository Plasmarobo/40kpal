/* play.js — Play Mode tab (milestone 1: rules-database browser + ruleset I/O).
 *
 * This is the validation surface for the rules database: pick a season, browse the
 * mechanics, and attach your own copyrighted text locally. The two import/export
 * flows are kept separate on purpose:
 *   - Mechanics pack  : text-agnostic, shareable, defines the consistent experience.
 *   - Text pack       : copyrighted wording, manual only, never auto-synced.
 * The signature badge is what two clients compare to confirm they share a ruleset
 * before a game is synced (a later milestone).
 */
window.Pal = window.Pal || {};
(function (Pal) {
  'use strict';
  var U = Pal.util, esc = U.escapeHtml, fmt = U.fmt;
  var DB = Pal.rulesdb, E = Pal.engine;
  var _root = null, _cfgSig = '', _subbed = false;

  // Optional systems are gated by the per-game config (set in the game shell setup).
  var GATE = { twist: 'twists', gambit: 'gambits', secret: 'secret', misery: 'misery', challenger: 'challenger' };
  function gameConfig() { try { return (E.getState().game || {}).config || {}; } catch (e) { return {}; } }
  function gated(type) { var k = GATE[type]; return k ? !!gameConfig()[k] : true; }

  // Display order + labels. Types without a season still render (edition-scoped).
  var SECTIONS = [
    { type: 'disposition', label: 'Force Dispositions' },
    { type: 'primary', label: 'Primary Missions' },
    { type: 'deployment', label: 'Deployments' },
    { type: 'tournament', label: 'Tournament Mission Pool' },
    { type: 'secondary', label: 'Secondary Missions' },
    { type: 'twist', label: 'Mission Rules / Twists' },
    { type: 'gambit', label: 'Gambits' },
    { type: 'secret', label: 'Secret Missions / Objectives' },
    { type: 'misery', label: 'Misery (Horde Mode)' },
    { type: 'challenger', label: 'Challenger Cards' },
    { type: 'detachment', label: 'Detachments (effects schema)' }
  ];

  function entryHtml(e) {
    var k = e.type + ':' + e.id;
    var badges =
      (e.version ? '<span class="pl-badge pl-badge--ver">' + esc(e.version) + '</span>'
        : '<span class="pl-badge">base</span>') +
      (e.seed ? '<span class="pl-badge pl-badge--seed">seed</span>' : '') +
      (e.hasLocalText ? '<span class="pl-badge pl-badge--text">text added</span>' : '');
    var effects = (e.effects && e.effects.length)
      ? '<div class="pl-fx">' + e.effects.map(function (fx) {
          return '<code>' + esc(fx.kind) + '</code>';
        }).join(' ') + '</div>'
      : '';
    var body = e.hasLocalText
      ? '<div class="pl-text">' + fmt(e.text) + '</div>'
      : '<div class="pl-text pl-text--none">No official text on this machine \u2014 add it locally.</div>';
    return '<div class="pl-entry" data-key="' + esc(k) + '" data-type="' + esc(e.type) + '" data-id="' + esc(e.id) + '">' +
      '<div class="pl-entry__head"><span class="pl-name">' + esc(e.name) + '</span>' + badges +
      '<button class="btn btn--ghost btn--xs pl-edit" type="button">' + (e.hasLocalText ? 'Edit text' : 'Add text') + '</button>' +
      (e.hasLocalText ? '<button class="btn btn--ghost btn--xs pl-clear" type="button">Clear</button>' : '') +
      '</div>' +
      (e.summary ? '<div class="pl-sum">' + esc(e.summary) + '</div>' : '') +
      effects + body +
      '<div class="pl-edit-box is-hidden"><textarea class="pl-ta" rows="5" placeholder="Paste the official wording for this entry (stays on this machine only)\u2026"></textarea>' +
      '<div class="pl-edit-actions"><button class="btn btn--xs pl-save" type="button">Save</button>' +
      '<button class="btn btn--ghost btn--xs pl-cancel" type="button">Cancel</button></div></div>' +
      '</div>';
  }

  function sectionHtml(sec, season) {
    var list = DB.all(sec.type, { season: season });
    if (!list.length) return '';
    return '<section class="pl-section"><h3 class="pl-section__title">' + esc(sec.label) +
      '<span class="pl-section__n">' + list.length + '</span></h3>' +
      list.map(entryHtml).join('') + '</section>';
  }

  function remoteStatusHtml() {
    if (!Pal.remotedb) return '';
    var st = Pal.remotedb.status();
    var label = st
      ? 'Rules updated ' + esc(String(st.fetchedAt).slice(0, 10)) + ' (' + st.entryCount + ' entries)'
      : 'No rules update fetched yet \u2014 using the bundled seed';
    return '<span class="pl-remote" id="plRemoteStatus">' + label + '</span>' +
      '<button class="btn btn--ghost btn--xs" id="plFetch" type="button">\u21bb Check for rules updates</button>';
  }

  function controlsHtml() {
    // Every season of every edition, newest edition first, grouped by edition. Picking
    // a season also switches the active edition (rulesdb.setActiveSeason), so older
    // editions' seasons stay reachable after a newer edition becomes the default.
    var active = DB.activeSeason();
    var eds = DB.editions().sort(function (a, b) { return String(b.released || '').localeCompare(String(a.released || '')); });
    var opts = eds.map(function (ed) {
      var list = DB.seasons(ed.id);
      if (!list.length) return '';
      return '<optgroup label="' + esc(ed.name) + '">' + list.map(function (s) {
        return '<option value="' + esc(s.id) + '"' + (s.id === active ? ' selected' : '') + '>' + esc(s.name) + '</option>';
      }).join('') + '</optgroup>';
    }).join('');
    return '<div class="pl-controls no-print">' +
      '<label class="ctl">Season <select id="plSeason">' + opts + '</select></label>' +
      '<span class="pl-sig" title="Both clients must match this to share a game">ruleset&nbsp;' +
        '<code id="plSig">' + esc(DB.signature()) + '</code></span>' +
      remoteStatusHtml() +
      '<span class="pl-spacer"></span>' +
      '<button class="btn btn--ghost btn--xs" id="plImpMech" type="button">Import mechanics\u2026</button>' +
      '<button class="btn btn--ghost btn--xs" id="plExpMech" type="button">Export mechanics</button>' +
      '<button class="btn btn--ghost btn--xs" id="plImpText" type="button">Import text pack\u2026</button>' +
      '<button class="btn btn--ghost btn--xs" id="plExpText" type="button">Export text pack</button>' +
      '<input id="plFile" type="file" accept=".json" hidden>' +
      '</div>';
  }

  function render(container) {
    if (!container) return;
    _root = container;
    var season = DB.activeSeason();
    _cfgSig = JSON.stringify(gameConfig());
    container.innerHTML = controlsHtml() +
      '<div class="pl-body">' + SECTIONS.filter(function (s) { return gated(s.type); }).map(function (s) { return sectionHtml(s, season); }).join('') + '</div>';
    wire(container);
    // Re-render when the feature gates change (subscribe once).
    if (!_subbed && E && E.subscribe) {
      _subbed = true;
      E.subscribe(function () { var sig = JSON.stringify(gameConfig()); if (sig !== _cfgSig && _root) render(_root); });
    }
  }

  function download(name, text) {
    var blob = new Blob([text], { type: 'application/json' });
    var a = U.el('a', { href: URL.createObjectURL(blob), download: name });
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 0);
  }

  function wire(container) {
    var pendingImport = null; // 'mechanics' | 'text'
    var fileInput = container.querySelector('#plFile');

    container.querySelector('#plSeason').addEventListener('change', function () {
      DB.setActiveSeason(this.value);
      render(container);
      // The game setup and secondary pickers list cards from the active season too.
      if (Pal.gameshell && Pal.gameshell.render) Pal.gameshell.render();
      if (Pal.scoring && Pal.scoring.render) Pal.scoring.render();
    });
    container.querySelector('#plExpMech').addEventListener('click', function () {
      download('pal-mechanics.json', DB.exportMechanics()); U.toast('Exported mechanics pack');
    });
    container.querySelector('#plExpText').addEventListener('click', function () {
      download('pal-textpack.json', DB.exportText()); U.toast('Exported your text pack (local wording)');
    });
    var fetchBtn = container.querySelector('#plFetch');
    if (fetchBtn) {
      fetchBtn.addEventListener('click', function () {
        fetchBtn.disabled = true; fetchBtn.textContent = 'Checking…';
        Pal.remotedb.fetchNow().then(function (st) {
          U.toast('Rules updated — ' + st.entryCount + ' entries');
          render(container);
        }).catch(function (err) {
          U.toast('Couldn’t fetch rules update: ' + err.message, true);
          fetchBtn.disabled = false; fetchBtn.textContent = '↻ Check for rules updates';
        });
      });
    }
    container.querySelector('#plImpMech').addEventListener('click', function () { pendingImport = 'mechanics'; fileInput.click(); });
    container.querySelector('#plImpText').addEventListener('click', function () { pendingImport = 'text'; fileInput.click(); });
    fileInput.addEventListener('change', function () {
      var f = this.files[0]; this.value = ''; if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        var ok = pendingImport === 'text' ? DB.importText(reader.result, { merge: true }) : DB.importMechanics(reader.result);
        if (ok) { U.toast(pendingImport === 'text' ? 'Text pack imported (local)' : 'Mechanics pack imported'); render(container); }
        else U.toast('That file isn\u2019t a valid ' + pendingImport + ' pack', true);
      };
      reader.readAsText(f);
    });

    container.addEventListener('click', function (e) {
      var entry = e.target.closest('.pl-entry');
      if (e.target.closest('.pl-edit') && entry) {
        var box = entry.querySelector('.pl-edit-box');
        var ta = entry.querySelector('.pl-ta');
        ta.value = DB.getLocalText(entry.dataset.type, entry.dataset.id) || '';
        box.classList.remove('is-hidden'); ta.focus();
        return;
      }
      if (e.target.closest('.pl-cancel') && entry) {
        entry.querySelector('.pl-edit-box').classList.add('is-hidden');
        return;
      }
      if (e.target.closest('.pl-save') && entry) {
        DB.setLocalText(entry.dataset.type, entry.dataset.id, entry.querySelector('.pl-ta').value);
        U.toast('Saved \u2014 stays on this machine'); render(container);
        return;
      }
      if (e.target.closest('.pl-clear') && entry) {
        DB.setLocalText(entry.dataset.type, entry.dataset.id, '');
        render(container);
        return;
      }
    });
  }

  Pal.play = { render: render };
})(window.Pal);
