/* cards.js — render printable, datasheet-style reminder cards (text only). */
window.Pal = window.Pal || {};
(function (Pal) {
  'use strict';
  var U = Pal.util;
  var esc = U.escapeHtml, fmt = U.fmt;

  var KNOWN_FACTIONS = {
    'dark-angels': 1, 'blood-angels': 1, 'ultramarines': 1, 'space-wolves': 1,
    'imperial-fists': 1, 'salamanders': 1, 'iron-hands': 1, 'raven-guard': 1
  };
  function factionClass(force) {
    if (force.factionSlug && KNOWN_FACTIONS[force.factionSlug]) return 'fac-' + force.factionSlug;
    return 'fac-' + (force.broad || 'imperium');
  }

  /* ---------- enhancement / modifier helpers ---------- */
  function extractKw(text) {
    var out = [], re = /\[([^\]]+)\]/g, m;
    while ((m = re.exec(text || ''))) out.push(m[1]);
    return out;
  }
  function statKeyOf(name) {
    var n = (name || '').toLowerCase();
    if (/objective control/.test(n)) return 'OC';
    if (/leadership/.test(n)) return 'Ld';
    if (/\bwounds?\b/.test(n)) return 'W';
    if (/toughness/.test(n)) return 'T';
    if (/movement/.test(n)) return 'M';
    if (/\bsave\b/.test(n)) return 'Sv';
    return null;
  }
  function sourceFrom(text, fallback) {
    var m = (text || '').match(/contains an?\s+([A-Z][\w'\-]+(?:\s+[A-Z][\w'\-]+)*)/);
    return m ? m[1].trim() : fallback;
  }
  // -> { weaponKw:[{kw,source}], inv:{value,source}|null, stat:{KEY:{add,source}} }
  function computeMods(unit, leaders) {
    var mods = { weaponKw: [], inv: null, stat: {} };
    function scan(text, source) {
      var t = text || '';
      var sc = t.match(/add\s+(\d+)\s+to\s+(?:the\s+)?(objective control|leadership|wounds?|toughness|movement|save)\b/i);
      if (sc) { var k = statKeyOf(sc[2]); if (k && !mods.stat[k]) mods.stat[k] = { add: parseInt(sc[1], 10), source: source }; }
      var iv = t.match(/(\d)\+\s*invulnerable save/i);
      if (iv && /unit|bearer/i.test(t) && !mods.inv) mods.inv = { value: iv[1] + '+', source: source };
    }
    (unit.abilities || []).forEach(function (a) {
      var t = a.text || '';
      if (/this unit|models in this unit|bearer/i.test(t) && /add \d+ to the|invulnerable save/i.test(t)) scan(t, sourceFrom(t, a.name));
    });
    (leaders || []).forEach(function (L) {
      (L.abilities || []).forEach(function (a) {
        var t = a.text || '';
        if (/leading a unit|models in (that|this) unit|bearer.?s unit/i.test(t)) {
          extractKw(t).forEach(function (kw) { mods.weaponKw.push({ kw: kw, source: L.name }); });
          scan(t, L.name);
        }
      });
    });
    return mods;
  }
  function statBox(num, lbl, mod) {
    if (mod) {
      return '<div class="stat stat--enh"><div class="stat__num"><span class="enh-underline">' +
        '<span class="enh-val">' + esc(mod.value) + '</span> <span class="enh-base">(' + esc(mod.base) + ')</span></span></div>' +
        '<div class="stat__lbl">' + lbl + '</div><div class="enh-src">' + esc(mod.source) + '</div></div>';
    }
    return '<div class="stat"><div class="stat__num">' + esc(num || '\u2013') + '</div><div class="stat__lbl">' + lbl + '</div></div>';
  }
  function invBox(val, mod) {
    if (mod) {
      return '<div class="stat stat--inv stat--enh"><div class="stat__num"><span class="enh-underline">' +
        '<span class="enh-val">' + esc(mod.value) + '</span> <span class="enh-base">(' + esc(mod.base) + ')</span></span></div>' +
        '<div class="stat__lbl">INV</div><div class="enh-src">' + esc(mod.source) + '</div></div>';
    }
    return '<div class="stat stat--inv"><div class="stat__num">' + esc(val) + '</div><div class="stat__lbl">INV</div></div>';
  }
  function statlineRow(sl, label, mods, withInv, ownInv) {
    var name = label ? '<div class="statline__name">' + esc(label) + '</div>' : '';
    var defs = [['M', 'M', sl.M], ['T', 'T', sl.T], ['Sv', 'SV', sl.Sv], ['W', 'W', sl.W], ['Ld', 'LD', sl.Ld], ['OC', 'OC', sl.OC]];
    var boxes = defs.map(function (d) {
      var key = d[0], lbl = d[1], val = d[2];
      var m = mods && mods.stat && mods.stat[key];
      if (m && /^-?\d+$/.test(String(val == null ? '' : val))) {
        return statBox(null, lbl, { value: String(parseInt(val, 10) + m.add), base: val, source: m.source });
      }
      return statBox(val, lbl, null);
    }).join('');
    var inv = '';
    if (withInv) {
      if (mods && mods.inv) inv = invBox(null, { value: mods.inv.value, base: ownInv || '\u2013', source: mods.inv.source });
      else if (ownInv) inv = invBox(ownInv, null);
    }
    return '<div class="statline">' + name + boxes + inv + '</div>';
  }
  function statlineHtml(unit, leaders, mods) {
    if (!unit.statlines.length && !leaders.length) return '<div class="statline"><span class="statline__name">No profile</span></div>';
    var rows = [];
    unit.statlines.forEach(function (sl, i) {
      var lbl = leaders.length ? unit.name : (unit.statlines.length > 1 ? sl.name : '');
      rows.push(statlineRow(sl, lbl, mods, i === 0, unit.invuln));
    });
    leaders.forEach(function (L) {
      (L.statlines || []).forEach(function (sl) { rows.push(statlineRow(sl, L.name, mods, true, L.invuln)); });
    });
    return rows.join('');
  }

  function sectHead(title, cols) {
    var c = cols ? '<span class="cols">' + cols.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</span>' : '';
    return '<div class="sect__head">' + esc(title) + c + '</div>';
  }
  function weaponRow(w, extraKw, source) {
    var cnt = (w.count && w.count > 1) ? '<span class="wpn__count">' + w.count + '\u00d7</span> ' : '';
    var nm = cnt + esc(w.name) + (w.mode ? ' <span class="mode">\u2013 ' + esc(w.mode) + '</span>' : '');
    if (source) nm = '<span class="prov">' + nm + '<span class="enh-src">' + esc(source) + '</span></span>';
    var cells = [w.range, w.a, w.skill, w.s, w.ap, w.d].map(function (v) {
      return '<span>' + esc(v || '\u2013') + '</span>';
    }).join('');
    var kwParts = [];
    if (w.keywords && w.keywords !== '-') {
      w.keywords.split(/,\s*/).forEach(function (k) { kwParts.push('<span class="wkw">[' + esc(k) + ']</span>'); });
    }
    (extraKw || []).forEach(function (e) {
      kwParts.push('<span class="enh-kw"><span class="enh-underline"><span class="wkw">[' + esc(e.kw) + ']</span></span>' +
        '<span class="enh-src">' + esc(e.source) + '</span></span>');
    });
    var kwHtml = kwParts.length ? '<div class="wpn__kw">' + kwParts.join(' ') + '</div>' : '';
    return '<div class="wpn"><div class="wpn__name">' + nm + '</div><div class="wpn__stats">' + cells + '</div>' + kwHtml + '</div>';
  }
  function weaponsColInner(unit, leaders, mods) {
    var ranged = [], melee = [];
    unit.weapons.ranged.forEach(function (w) { ranged.push({ w: w, source: null }); });
    unit.weapons.melee.forEach(function (w) { melee.push({ w: w, source: null }); });
    leaders.forEach(function (L) {
      (L.weapons.ranged || []).forEach(function (w) { ranged.push({ w: w, source: L.name }); });
      (L.weapons.melee || []).forEach(function (w) { melee.push({ w: w, source: L.name }); });
    });
    var ex = mods.weaponKw, out = '';
    if (ranged.length) out += sectHead('Ranged Weapons', ['R', 'A', 'BS', 'S', 'AP', 'D']) +
      ranged.map(function (e) { return weaponRow(e.w, ex, e.source); }).join('');
    if (melee.length) out += sectHead('Melee Weapons', ['R', 'A', 'WS', 'S', 'AP', 'D']) +
      melee.map(function (e) { return weaponRow(e.w, ex, e.source); }).join('');
    return out;
  }

  function abItem(a, core, full, source) {
    var cls = 'ab' + (core ? ' ab--core' : '');
    var nm = source
      ? '<span class="ab__name enh-rule"><span class="enh-underline">' + esc(a.name) + (full ? ':' : '') + '</span>' +
        '<span class="enh-src">' + esc(source) + '</span></span>'
      : '<span class="ab__name">' + esc(a.name) + (full ? ':' : '') + '</span>';
    if (!full) return '<div class="' + cls + '">' + nm + '</div>';
    return '<div class="' + cls + '">' + nm + ' <span class="ab__text">' + fmt(a.text) + '</span></div>';
  }
  function abilitiesColInner(unit, leaders, opts) {
    var items = [];
    (unit.coreRules || []).forEach(function (a) { items.push(abItem(a, true, opts.abilityText, null)); });
    (unit.abilities || []).forEach(function (a) { items.push(abItem(a, a.core, opts.abilityText, null)); });
    leaders.forEach(function (L) {
      (L.coreRules || []).forEach(function (a) { items.push(abItem(a, true, opts.abilityText, L.name)); });
      (L.abilities || []).forEach(function (a) { items.push(abItem(a, a.core, opts.abilityText, L.name)); });
    });
    var head = items.length ? sectHead('Abilities') : '';
    return head + items.join('') + damagedBlocks(unit, leaders) + leaderBlocks(unit, leaders, opts);
  }
  function damagedBlocks(unit, leaders) {
    var ds = (unit.damaged || []).slice();
    (leaders || []).forEach(function (L) { (L.damaged || []).forEach(function (d) { ds.push(d); }); });
    return ds.map(function (d) {
      return '<div class="ab ab--damage degrade"><b>' + esc(d.name) + ':</b> ' + fmt(d.text) + '</div>';
    }).join('');
  }

  function leaderBlocks(unit, leaders, opts) {
    var parts = [];
    if (leaders.length) {
      var names = leaders.map(function (l) { return l.name; });
      parts.push('<div class="warn">\u2694 Attached unit</div>');
      parts.push('<div><b>' + esc(unit.name) + '</b> + <b>' + esc(names.join(', ')) +
        '</b>. <span class="enh-val">Blue</span> values &amp; sourced rules are granted by an attached Character and end if it is slain.</div>');
    } else {
      if (unit.isCharacter && unit.leads && unit.leads.length) {
        var conf = (unit.conferred || []).map(function (c) {
          return '<div class="buff"><b>' + esc(c.name) + ':</b> ' + fmt(c.text) + '</div>';
        }).join('');
        parts.push('<div><b>Leads:</b> ' + esc(unit.leads.join(', ')) + '</div>' + conf);
      }
      if (opts.leaderNotes && unit.ledBy && unit.ledBy.length) {
        var ldrs = unit.ledBy.map(function (l) { return l.leader; });
        var buffs = [];
        unit.ledBy.forEach(function (l) {
          (l.conferred || []).forEach(function (c) {
            buffs.push('<li class="buff"><b>' + esc(l.leader) + ':</b> ' + fmt(c.text) + '</li>');
          });
        });
        parts.push('<div class="warn">\u26a0 Leader-dependent</div>' +
          '<div>Can be joined by: <b>' + esc(ldrs.join(', ')) + '</b>. Bonuses end if that Character is slain.</div>' +
          (buffs.length ? '<ul>' + buffs.join('') + '</ul>' : ''));
      }
    }
    var note = opts.notes && opts.notes[unit.name];
    if (note) parts.push('<div><b>Note:</b> ' + fmt(note) + '</div>');
    if (!parts.length) return '';
    return '<div class="ab ab--leader card__leader">' + parts.join('') + '</div>';
  }

  function keywordsHtml(kw, fk) {
    return '<div class="card__keywords"><b>Keywords:</b> ' + esc(kw.join(', ') || '\u2014') +
      (fk.length ? ' &nbsp;|&nbsp; <b>Faction:</b> ' + esc(fk.join(', ')) : '') + '</div>';
  }

  function buildCardInnerHtml(unit, force, opts, leaders) {
    leaders = leaders || [];
    var mods = computeMods(unit, leaders);
    var warlord = (unit.isWarlord || leaders.some(function (l) { return l.isWarlord; }))
      ? '<span class="card__warlord" title="Warlord">\u2605</span>' : '';
    var pts = (unit.points || 0) + leaders.reduce(function (s, l) { return s + (l.points || 0); }, 0);
    var sub = esc(force.faction || '');
    if (leaders.length) sub += ' \u00b7 with ' + esc(leaders.map(function (l) { return l.name; }).join(', '));
    var kw = (unit.keywords || []).slice(), fk = (unit.factionKeywords || []).slice();
    leaders.forEach(function (l) {
      (l.keywords || []).forEach(function (k) { if (kw.indexOf(k) < 0) kw.push(k); });
      (l.factionKeywords || []).forEach(function (k) { if (fk.indexOf(k) < 0) fk.push(k); });
    });
    return '<article class="card ' + factionClass(force) + (leaders.length ? ' card--attached' : '') + '">' +
      '<div class="card__banner">' + warlord +
        '<div class="card__titlewrap"><div class="card__title">' + esc(unit.name) + '</div>' +
          (sub ? '<div class="card__role">' + sub + '</div>' : '') + '</div>' +
        (pts ? '<div class="card__pts">' + esc(pts) + '</div>' : '') +
      '</div>' +
      '<div class="card__stats">' + statlineHtml(unit, leaders, mods) + '</div>' +
      '<div class="card__cols">' +
        '<div class="col col--wpn">' + weaponsColInner(unit, leaders, mods) + '</div>' +
        '<div class="col col--ab">' + abilitiesColInner(unit, leaders, opts) + '</div>' +
      '</div>' +
      keywordsHtml(kw, fk) +
      '</article>';
  }

  /* ---------- fit to fixed-size cards (compact, then spill to continuation cards) ---------- */
  var MINFS = 6;        // smallest card font before we split to a continuation card
  var CARDS_PER_SHEET = 4;

  function elFromHtml(html) {
    var t = document.createElement('template');
    t.innerHTML = String(html).trim();
    return t.content.firstElementChild;
  }
  function ensureStage() {
    var s = document.getElementById('pal-stage');
    if (!s) {
      s = document.createElement('div');
      s.id = 'pal-stage';
      s.setAttribute('aria-hidden', 'true');
      s.style.cssText = 'position:fixed;left:-10000px;top:0;visibility:hidden;';
      document.body.appendChild(s);
    }
    s.innerHTML = '';
    return s;
  }
  function colOverflow(el) {
    var cols = el.querySelector('.card__cols');
    if (!cols) return el.scrollHeight - el.clientHeight;
    var h = cols.clientHeight, max = 0;
    for (var i = 0; i < cols.children.length; i++) { var s = cols.children[i].scrollHeight; if (s > max) max = s; }
    return max - h;
  }
  function movableCount(el) { return el.querySelectorAll('.card__cols .wpn, .card__cols .ab').length; }
  function fitFont(el) {
    var start = parseFloat(getComputedStyle(el).getPropertyValue('--card-fs')) || 9.5;
    for (var fs = start; fs >= MINFS; fs -= 0.5) {
      el.style.setProperty('--card-fs', fs.toFixed(1) + 'px');
      if (colOverflow(el) <= 1) return true;
    }
    el.style.setProperty('--card-fs', MINFS + 'px');
    return colOverflow(el) <= 1;
  }
  function lastItem(col) {
    for (var i = col.children.length - 1; i >= 0; i--) {
      var c = col.children[i];
      if (c.classList.contains('wpn') || c.classList.contains('ab')) return c;
    }
    return null;
  }
  function pruneHeads(col) {
    [].slice.call(col.children).forEach(function (h) {
      if (!h.classList.contains('sect__head')) return;
      var n = h.nextElementSibling;
      if (!n || n.classList.contains('sect__head')) col.removeChild(h);
    });
  }
  function ensureHead(col, label) {
    var hasItem = col.querySelector('.wpn') || col.querySelector('.ab');
    var firstIsHead = col.firstElementChild && col.firstElementChild.classList.contains('sect__head');
    if (hasItem && !firstIsHead) col.insertBefore(elFromHtml('<div class="sect__head">' + label + '</div>'), col.firstChild);
  }
  function makeCont(el) {
    var title = el.querySelector('.card__title') ? el.querySelector('.card__title').textContent : 'Unit';
    return elFromHtml('<article class="' + el.getAttribute('class') + ' card--cont">' +
      '<div class="card__banner"><div class="card__titlewrap"><div class="card__title">' + esc(title) +
      ' <span class="cont-tag">(cont.)</span></div></div></div>' +
      '<div class="card__cols"><div class="col col--wpn"></div><div class="col col--ab"></div></div></article>');
  }
  function splitCard(el, stage) {
    var cont = makeCont(el); stage.appendChild(cont);
    var cols = el.querySelector('.card__cols');
    var srcW = cols.querySelector('.col--wpn'), srcA = cols.querySelector('.col--ab');
    var dstW = cont.querySelector('.col--wpn'), dstA = cont.querySelector('.col--ab');
    el.style.setProperty('--card-fs', MINFS + 'px');
    var guard = 0;
    while (colOverflow(el) > 1 && guard++ < 800) {
      var it = lastItem(srcA) || lastItem(srcW);
      if (!it) break;
      var dst = it.classList.contains('ab') ? dstA : dstW;
      dst.insertBefore(it, dst.firstChild);
    }
    ensureHead(dstW, 'Weapons (cont.)');
    ensureHead(dstA, 'Abilities (cont.)');
    pruneHeads(srcW); pruneHeads(srcA);
    return cont;
  }
  function fitAndSplit(el, out, stage) {
    fitFont(el);
    if (colOverflow(el) <= 1 || movableCount(el) <= 1) { out.push(el); return; }
    var cont = splitCard(el, stage);
    fitFont(el);
    out.push(el);
    fitAndSplit(cont, out, stage);
  }

  function render(container, roster, overlay, opts) {
    opts = opts || {};
    opts.notes = (overlay && overlay.notes) || {};
    var attach = U.effectiveAttachments(roster, overlay);
    var byUid = {};
    (roster.forces || []).forEach(function (f) { (f.units || []).forEach(function (u) { byUid[u.uid] = u; }); });
    var leadersBySquad = {}, attached = {};
    Object.keys(attach).forEach(function (luid) {
      var sq = byUid[attach[luid]], L = byUid[luid];
      if (sq && L && sq !== L) { (leadersBySquad[sq.uid] = leadersBySquad[sq.uid] || []).push(L); attached[luid] = 1; }
    });
    var specs = [];
    (roster.forces || []).forEach(function (force) {
      (force.units || []).forEach(function (unit) {
        if (attached[unit.uid]) return;
        specs.push({ unit: unit, force: force, leaders: leadersBySquad[unit.uid] || [] });
      });
    });
    if (!specs.length) { container.innerHTML = '<p class="empty-state no-print">No units found in this roster.</p>'; return; }

    var stage = ensureStage();
    var finalCards = [];
    specs.forEach(function (spec) {
      var el = elFromHtml(buildCardInnerHtml(spec.unit, spec.force, opts, spec.leaders));
      stage.appendChild(el);
      fitAndSplit(el, finalCards, stage);
    });

    container.innerHTML = '';
    for (var i = 0; i < finalCards.length; i += CARDS_PER_SHEET) {
      var sheet = document.createElement('div');
      sheet.className = 'sheet';
      for (var j = i; j < Math.min(i + CARDS_PER_SHEET, finalCards.length); j++) sheet.appendChild(finalCards[j]);
      container.appendChild(sheet);
    }
    stage.innerHTML = '';
  }

  Pal.cards = { render: render, factionClass: factionClass };
})(window.Pal);
