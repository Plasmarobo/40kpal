/* parser.js — NewRecruit / BattleScribe roster -> normalized model.
   Supports JSON (NewRecruit native) and XML (.ros / unzipped .rosz) via a thin
   accessor layer so the heavy logic is written once. */
window.Pal = window.Pal || {};
(function (Pal) {
  'use strict';

  /* ---------- DOM helpers for XML ---------- */
  function kids(el, name) {
    var o = [];
    if (!el) return o;
    var ch = el.children;
    for (var i = 0; i < ch.length; i++) if (ch[i].localName === name) o.push(ch[i]);
    return o;
  }
  function kid(el, name) { return kids(el, name)[0] || null; }

  /* ---------- accessors ---------- */
  var jsonAcc = {
    attr: function (n, k) { return n ? n[k] : null; },
    name: function (n) { return n && n.name; },
    type: function (n) { return n && n.type; },
    selections: function (n) { return (n && n.selections) || []; },
    profiles: function (n) { return (n && n.profiles) || []; },
    categories: function (n) { return (n && n.categories) || []; },
    rules: function (n) { return (n && n.rules) || []; },
    costs: function (n) { return (n && n.costs) || []; },
    pType: function (p) { return p && p.typeName; },
    pName: function (p) { return p && p.name; },
    chars: function (p) {
      var m = {};
      ((p && p.characteristics) || []).forEach(function (c) {
        var v = c.$text != null ? c.$text : (c.text != null ? c.text : c.value);
        m[String(c.name || '').trim()] = v == null ? '' : String(v).trim();
      });
      return m;
    },
    catName: function (c) { return c && c.name; },
    ruleName: function (r) { return r && r.name; },
    ruleText: function (r) { return r && (r.description != null ? r.description : r.text) || ''; },
    costName: function (c) { return c && c.name; },
    costVal: function (c) { return c && c.value; }
  };

  var xmlAcc = {
    attr: function (n, k) { return n ? n.getAttribute(k) : null; },
    name: function (n) { return n && n.getAttribute('name'); },
    type: function (n) { return n && n.getAttribute('type'); },
    selections: function (n) { return kids(kid(n, 'selections'), 'selection'); },
    profiles: function (n) { return kids(kid(n, 'profiles'), 'profile'); },
    categories: function (n) { return kids(kid(n, 'categories'), 'category'); },
    rules: function (n) { return kids(kid(n, 'rules'), 'rule'); },
    costs: function (n) { return kids(kid(n, 'costs'), 'cost'); },
    pType: function (p) { return p && p.getAttribute('typeName'); },
    pName: function (p) { return p && p.getAttribute('name'); },
    chars: function (p) {
      var m = {};
      kids(kid(p, 'characteristics'), 'characteristic').forEach(function (c) {
        m[String(c.getAttribute('name') || '').trim()] = String(c.textContent || '').trim();
      });
      return m;
    },
    catName: function (c) { return c && c.getAttribute('name'); },
    ruleName: function (r) { return r && r.getAttribute('name'); },
    ruleText: function (r) { var d = kid(r, 'description'); return d ? d.textContent : (r.getAttribute('description') || ''); },
    costName: function (c) { return c && c.getAttribute('name'); },
    costVal: function (c) { return c && c.getAttribute('value'); }
  };

  /* ---------- small utilities ---------- */
  function g(c, k) {
    if (c[k] != null && c[k] !== '') return c[k];
    var ks = Object.keys(c);
    for (var i = 0; i < ks.length; i++) if (ks[i].toUpperCase() === k.toUpperCase()) return c[ks[i]];
    return '';
  }
  function norm(s) { return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function ptsFrom(A, costs) {
    var v = 0;
    (costs || []).forEach(function (c) { if (/^pts$/i.test(A.costName(c) || '')) v = parseFloat(A.costVal(c)) || 0; });
    return v;
  }
  function isCoreName(nm) {
    return /^(leader|scouts|infiltrators|lone operative|deep strike|stealth|feel no pain|deadly demise|fights first|firing deck|transport|fire and fade|assault ramp)\b/i.test(nm || '');
  }
  function splitMode(raw) {
    var nm = String(raw || '').replace(/^\s*[\u27a4>\u25ba]\s*/, '').trim();
    var idx = nm.lastIndexOf(' - ');
    if (idx > 0) return { name: nm.slice(0, idx).trim(), mode: nm.slice(idx + 3).trim() };
    return { name: nm, mode: '' };
  }
  function parseLeads(tx) {
    var out = [], cut = String(tx || '').split(/You can attach|If you attach/i)[0];
    var re = /[\u25a0\u2022]\s*([^\n\u25a0\u2022]+)/g, m;
    while ((m = re.exec(cut))) { var s = m[1].trim(); if (s) out.push(s); }
    return out;
  }

  /* ---------- collectors ---------- */
  function collectProfiles(A, s, acc, exclude) {
    A.profiles(s).forEach(function (p) {
      acc.push({ type: A.pType(p) || '', name: A.pName(p) || '', chars: A.chars(p) });
    });
    A.selections(s).forEach(function (c) {
      if (exclude && exclude.indexOf(c) >= 0) return;
      collectProfiles(A, c, acc, exclude);
    });
    return acc;
  }
  function deepCats(A, s, acc, exclude) {
    A.categories(s).forEach(function (c) { acc.push(A.catName(c) || ''); });
    A.selections(s).forEach(function (c) {
      if (exclude && exclude.indexOf(c) >= 0) return;
      deepCats(A, c, acc, exclude);
    });
    return acc;
  }
  // A child selection is an attached Leader if its own subtree carries both a Unit
  // profile and a "Leader" ability (NewRecruit nests attached Characters this way).
  function findEmbeddedLeaders(A, s) {
    var out = [];
    A.selections(s).forEach(function (c) {
      var cp = collectProfiles(A, c, []);
      var hasUnit = cp.some(function (p) { return /^unit$/i.test(p.type); });
      var hasLeader = cp.some(function (p) { return /abilities/i.test(p.type) && /^leader$/i.test(p.name || ''); });
      if (hasUnit && hasLeader) out.push(c);
    });
    return out;
  }

  /* ---------- builders ---------- */
  function buildWeapon(p, kind) {
    var c = p.chars, sm = splitMode(p.name);
    return {
      kind: kind, name: sm.name, mode: sm.mode,
      range: g(c, 'Range'), a: g(c, 'A'),
      skill: kind === 'melee' ? g(c, 'WS') : g(c, 'BS'),
      s: g(c, 'S'), ap: g(c, 'AP'), d: g(c, 'D'),
      keywords: g(c, 'Keywords'), count: 1
    };
  }
  function weaponSig(w) {
    return [w.kind, w.name, w.mode, w.range, w.a, w.skill, w.s, w.ap, w.d].join('|');
  }
  // Walk the selection subtree and tally how many of each weapon the unit carries.
  // Each weapon-bearing selection stores its own absolute count in `number`
  // (NewRecruit propagates the model count to the leaf, e.g. Bolt Rifle x8 under
  // an 8-model group; Flamestorm Cannon x2 on a single Land Raider). Weapons with
  // an identical profile across different models are summed. Returns ordered
  // [{ kind, w }] preserving first-seen (depth-first) order.
  function collectWeapons(A, s, exclude) {
    var order = [], seen = {};
    (function visit(sel) {
      if (exclude && exclude.indexOf(sel) >= 0) return;
      var n = parseInt(A.attr(sel, 'number'), 10); if (!(n > 0)) n = 1;
      A.profiles(sel).forEach(function (p) {
        var t = A.pType(p) || '';
        var kind = /melee weapons/i.test(t) ? 'melee' : (/ranged weapons/i.test(t) ? 'ranged' : null);
        if (!kind) return;
        var w = buildWeapon({ name: A.pName(p) || '', chars: A.chars(p) }, kind);
        var sig = weaponSig(w);
        if (seen[sig]) { seen[sig].count += n; }
        else { w.count = n; seen[sig] = w; order.push({ kind: kind, w: w }); }
      });
      A.selections(sel).forEach(visit);
    })(s);
    return order;
  }

  function buildUnit(A, s, profs, exclude) {
    var topCats = A.categories(s).map(A.catName).filter(Boolean);
    var deep = deepCats(A, s, [], exclude);
    var unit = {
      name: A.name(s) || 'Unit',
      points: ptsFrom(A, A.costs(s)),
      keywords: [], factionKeywords: [],
      isCharacter: false, isVehicle: false, isWarlord: false,
      statlines: [], invuln: null,
      weapons: { ranged: [], melee: [] },
      abilities: [], coreRules: [], coreKeywords: [], damaged: [], conferred: [],
      leads: [], ledBy: []
    };

    topCats.forEach(function (c) {
      if (/^configuration$/i.test(c) || /^warlord$/i.test(c)) return;
      if (/^faction:\s*/i.test(c)) { unit.factionKeywords.push(c.replace(/^faction:\s*/i, '')); return; }
      unit.keywords.push(c);
    });
    unit.isCharacter = topCats.some(function (c) { return /^character$/i.test(c); });
    unit.isVehicle = topCats.some(function (c) { return /^(vehicle|monster)$/i.test(c); });
    unit.isWarlord = deep.some(function (c) { return /^warlord$/i.test(c); });

    // statlines (dedup by signature)
    var sseen = {};
    profs.forEach(function (p) {
      if (!/^unit$/i.test(p.type)) return;
      var c = p.chars;
      var sl = { name: p.name, M: g(c, 'M'), T: g(c, 'T'), Sv: g(c, 'SV'), W: g(c, 'W'), Ld: g(c, 'LD'), OC: g(c, 'OC') };
      var sig = [sl.M, sl.T, sl.Sv, sl.W, sl.Ld, sl.OC].join('|');
      if (!sseen[sig]) { sseen[sig] = 1; unit.statlines.push(sl); }
    });

    // weapons (tallied with per-weapon counts; respects excluded leader subtrees)
    collectWeapons(A, s, exclude).forEach(function (e) { unit.weapons[e.kind].push(e.w); });

    // abilities (special-case invuln / leader / damaged / conferred)
    var aseen = {};
    profs.forEach(function (p) {
      if (!/abilities/i.test(p.type || '')) return;
      var nm = p.name || '', tx = p.chars.Description != null ? p.chars.Description : '';
      if (/^invulnerable save$/i.test(nm)) { if (!unit.invuln) unit.invuln = String(tx).trim(); return; }
      if (/^leader$/i.test(nm)) { unit.leads = parseLeads(tx); if (unit.coreKeywords.indexOf('Leader') < 0) unit.coreKeywords.push('Leader'); return; }
      if (/^damaged/i.test(nm)) { unit.damaged.push({ name: nm, text: tx }); return; }
      var key = nm + '|' + tx; if (aseen[key]) return; aseen[key] = 1;
      var core = isCoreName(nm);
      unit.abilities.push({ name: nm, text: tx, core: core });
      if (core && unit.coreKeywords.indexOf(nm) < 0) unit.coreKeywords.push(nm);
      if (/while this model is leading a unit/i.test(tx)) unit.conferred.push({ name: nm, text: tx });
    });

    // core / faction rules live on the unit's own `rules` (Scouts, Infiltrators,
    // Stealth, Lone Operative, Deadly Demise, Feel No Pain, ...). Exclude weapon
    // keywords, the generic Leader rule, and the army-wide Oath of Moment.
    var WK = /^(pistol|assault|heavy|rapid ?fire|devastating wounds|anti-|hazardous|blast|precision|torrent|melta|twin-?linked|sustained hits|lethal hits|ignores cover|indirect fire|lance|one shot|extra attacks|psychic|conversion|melee|range)\b/i;
    var cseen = {};
    A.rules(s).forEach(function (r) {
      var nm = A.ruleName(r) || '', tx = A.ruleText(r) || '';
      if (!nm || cseen[nm]) return;
      if (/^leader$/i.test(nm) || /^oath of moment$/i.test(nm) || WK.test(nm)) return;
      cseen[nm] = 1;
      unit.coreRules.push({ name: nm, text: tx });
      if (unit.coreKeywords.indexOf(nm) < 0) unit.coreKeywords.push(nm);
    });

    return unit;
  }

  function linkLeaders(force) {
    var byName = {};
    force.units.forEach(function (u) { (byName[norm(u.name)] = byName[norm(u.name)] || []).push(u); });
    force.units.forEach(function (leader) {
      (leader.leads || []).forEach(function (targetName) {
        (byName[norm(targetName)] || []).forEach(function (t) {
          if (t !== leader) t.ledBy.push({ leader: leader.name, conferred: leader.conferred || [] });
        });
      });
    });
  }

  function factionInfo(catalogueName) {
    var parts = String(catalogueName || '').split(/\s*[-\u2013]\s*/).filter(Boolean);
    var faction = parts.length ? parts[parts.length - 1] : (catalogueName || 'Army');
    var broad = /chaos|daemon|heretic/i.test(catalogueName) ? 'chaos'
      : /imperium|astartes|imperial|adepta|astra militarum|custodes|knights|inquisition|agents/i.test(catalogueName) ? 'imperium'
      : 'xenos';
    return { faction: faction, slug: Pal.util.slug(faction), broad: broad };
  }

  function dedupeRules(A, arr) {
    var seen = {}, out = [];
    arr.forEach(function (r) {
      var nm = A.ruleName(r) || '', tx = A.ruleText(r) || '';
      if (seen[nm]) return; seen[nm] = 1;
      out.push({ name: nm, text: tx });
    });
    return out;
  }

  function classifyTop(A, s, force) {
    var profs = collectProfiles(A, s, []);
    if (profs.some(function (p) { return /^unit$/i.test(p.type); })) {
      var leaderKids = findEmbeddedLeaders(A, s);
      if (leaderKids.length) {
        var squad = buildUnit(A, s, collectProfiles(A, s, [], leaderKids), leaderKids);
        force.units.push(squad);
        leaderKids.forEach(function (c) {
          var L = buildUnit(A, c, collectProfiles(A, c, []), null);
          L._attachToUnit = squad;
          force.units.push(L);
        });
      } else {
        force.units.push(buildUnit(A, s, profs, null));
      }
      return;
    }
    var nm = A.name(s) || '';
    force.configuration.push(nm);
    if (/detachment/i.test(nm)) {
      var children = A.selections(s);
      if (children.length) {
        if (!force.detachmentName) force.detachmentName = A.name(children[0]);
        children.forEach(function (ch) {
          A.rules(ch).forEach(function (r) { force.detachmentRules.push({ name: A.ruleName(r), text: A.ruleText(r) }); });
        });
      }
    }
    // sweep for stratagem / enhancement / detachment profiles (rare in NR exports)
    profs.forEach(function (p) {
      var t = p.type || '';
      if (/stratagem/i.test(t)) force.stratagems.push({ name: p.name, text: p.chars.Description || joinChars(p.chars), chars: p.chars });
      else if (/enhancement/i.test(t)) force.enhancements.push({ name: p.name, text: p.chars.Description || '' });
      else if (/detachment/i.test(t)) force.detachmentRules.push({ name: p.name, text: p.chars.Description || '' });
    });
  }

  function joinChars(c) {
    return ['When', 'Target', 'Effect', 'Restrictions', 'Cost'].map(function (k) {
      return c[k] ? (k + ': ' + c[k]) : '';
    }).filter(Boolean).join('\n');
  }

  function buildForce(A, f) {
    var force = {
      catalogueName: A.attr(f, 'catalogueName') || A.name(f) || '',
      faction: '', factionSlug: '', broad: 'imperium',
      rules: dedupeRules(A, A.rules(f)),
      detachmentName: null, detachmentRules: [], stratagems: [], enhancements: [],
      configuration: [], units: []
    };
    var fi = factionInfo(force.catalogueName);
    force.faction = fi.faction; force.factionSlug = fi.slug; force.broad = fi.broad;

    A.selections(f).forEach(function (s) { classifyTop(A, s, force); });
    // dedupe detachment rules
    var dseen = {}; force.detachmentRules = force.detachmentRules.filter(function (r) {
      var k = (r.name || '') + '|' + (r.text || ''); if (dseen[k]) return false; dseen[k] = 1; return !!(r.name || r.text);
    });
    linkLeaders(force);
    return force;
  }

  function buildRoster(A, top) {
    var roster = {
      name: top.name || 'Untitled Army',
      system: top.system || '',
      points: ptsFrom(A, top.costs),
      forces: []
    };
    (top.forces || []).forEach(function (f) { roster.forces.push(buildForce(A, f)); });
    var uid = 0;
    roster.forces.forEach(function (f) { (f.units || []).forEach(function (u) { u.uid = 'u' + (uid++); }); });
    roster.autoAttachments = {};
    roster.forces.forEach(function (f) {
      (f.units || []).forEach(function (u) {
        if (u._attachToUnit) { roster.autoAttachments[u.uid] = u._attachToUnit.uid; delete u._attachToUnit; }
      });
    });
    return roster;
  }

  /* ---------- entry points ---------- */
  function parseJson(obj) {
    var root = obj && obj.roster ? obj.roster : obj;
    if (!root) throw new Error('Empty roster JSON.');
    return buildRoster(jsonAcc, {
      name: root.name, system: root.gameSystemName,
      costs: root.costs || [], forces: root.forces || []
    });
  }
  function parseXml(text) {
    var doc = new DOMParser().parseFromString(text, 'application/xml');
    if (doc.querySelector('parsererror')) throw new Error('Could not parse XML roster.');
    var r = doc.documentElement;
    return buildRoster(xmlAcc, {
      name: r.getAttribute('name'), system: r.getAttribute('gameSystemName'),
      costs: kids(kid(r, 'costs'), 'cost'), forces: kids(kid(r, 'forces'), 'force')
    });
  }
  function parseText(text) {
    var t = String(text || '').replace(/^\uFEFF/, '').trim();
    if (!t) throw new Error('Empty file.');
    if (t.charAt(0) === '<') return parseXml(t);
    return parseJson(JSON.parse(t));
  }

  Pal.parser = { parseText: parseText, parseJson: parseJson, parseXml: parseXml };
})(window.Pal);
