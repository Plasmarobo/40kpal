/* app.js — Horde Mode Command Deck: state machine + rendering for the misery/
   secondary/secret decks, spawn tables and resupply store. All state lives in
   `localStorage` under one key; there is no server and no roster to load. */
window.Pal = window.Pal || {};
(function (Pal) {
  'use strict';
  var DATA = Pal.horde.data;

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h != null) n.innerHTML = h; return n; };
const esc = s => String(s).replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const para = s => esc(s).split('\n').filter(Boolean).map(l => `<p>${l}</p>`).join('');

function shuffle(a) {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}
const ids = arr => arr.map(c => c.n);
const byId = (list, n) => list.find(c => c.n === n);

const miseryFor = r => r <= 1 ? 0 : (r >= 5 ? 3 : 1);
const modFor = r => r >= 5 ? 2 : (r >= 3 ? 1 : 0);

/* ---------- state ---------- */
const KEY = 'horde-deck-v2';
let S;
/* Which sealed cards are currently open for reading, and which are mid-confirm.
   Deliberately outside S: a reload always finds every card sealed again. */
const peeked = new Set();
const confirming = new Set();

function freshSecretDeck(dropMulti) {
  let pool = DATA.secret;
  if (dropMulti) pool = pool.filter(c => !c.tags.some(t => /multiplayer/i.test(t)));
  return shuffle(ids(pool));
}

function newGame(players) {
  S = {
    round: 1,
    players: players || (S ? S.players : 2),
    tab: S ? S.tab : 'misery',
    misery: { deck: shuffle(ids(DATA.misery)), discard: [], active: [] },
    sec: { deck: shuffle(ids(DATA.secondary)), discard: [], active: [], log: [] },
    obj: { dropMulti: false, deck: [], hands: [[], [], [], []], revealed: [] },
    spawn: { faction: DATA.spawn[0].faction, adj: 0, roll: null },
    resupplyTag: 'All',
    sp: [0, 0, 0, 0], spSel: 0, markers: 0, spLog: []
  };
  S.obj.dropMulti = S.players === 1;
  S.obj.deck = freshSecretDeck(S.obj.dropMulti);
}

function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return false;
    const p = JSON.parse(raw);
    if (!p || !p.misery || !p.obj) return false;
    // backfill anything a older saved game predates
    if (!Array.isArray(p.sp) || p.sp.length !== 4) p.sp = [0, 0, 0, 0];
    if (typeof p.spSel !== 'number') p.spSel = 0;
    if (typeof p.markers !== 'number') p.markers = 0;
    if (!Array.isArray(p.spLog)) p.spLog = [];
    S = p; return true;
  } catch (e) { return false; }
}

/* draw from a deck, reshuffling the discard back in when it runs dry */
function draw(d, all) {
  if (!d.deck.length) { d.deck = shuffle(d.discard); d.discard = []; }
  if (!d.deck.length) { d.deck = shuffle(ids(all)); }
  return d.deck.shift();
}

/* ---------- HUD ---------- */
function renderHud() {
  $('#g-round').textContent = S.round;
  $('#g-mod').textContent = (modFor(S.round) >= 0 ? '+' : '') + modFor(S.round);
  $('#g-misery').textContent = miseryFor(S.round);
  $('#m-round-n').textContent = S.round;
  $('#round-dn').disabled = S.round <= 1;
  [...$('#seg-players').children].forEach(b => b.setAttribute('aria-pressed', +b.dataset.p === S.players));
  $('#t-misery').textContent = S.misery.active.length ? `${S.misery.active.length} active` : '';
  $('#t-secondary').textContent = S.sec.active.length ? `${S.sec.active.length} active` : '';
  const dealt = S.obj.hands.slice(0, S.players).reduce((a, h) => a + h.length, 0);
  $('#t-secret').textContent = dealt ? `${dealt} in hand` : '';
}

/* ---------- misery ---------- */
function renderMisery() {
  $('#m-deck').textContent = S.misery.deck.length;
  $('#m-disc').textContent = S.misery.discard.length;
  const host = $('#m-active'); host.innerHTML = '';
  if (!S.misery.active.length) {
    host.appendChild(el('div', 'empty', 'No misery in play &mdash; for now'));
    return;
  }
  S.misery.active.forEach((n, i) => {
    const c = byId(DATA.misery, n);
    const card = el('div', 'card');
    card.innerHTML = `<span class="idx">${String(c.n).padStart(2, '0')}</span>
      <h3>${esc(c.name)}</h3>${para(c.effect)}`;
    const foot = el('div', 'cardfoot');
    const b = el('button', 'btn tiny', 'Discard this card');
    b.onclick = () => { S.misery.discard.push(n); S.misery.active.splice(i, 1); render(); };
    foot.appendChild(b);
    card.appendChild(foot);
    host.appendChild(card);
  });
}
function miseryDraw(k) {
  for (let i = 0; i < k; i++) S.misery.active.push(draw(S.misery, DATA.misery));
  render();
}

/* ---------- secondary ---------- */
function renderSecondary() {
  $('#s-deck').textContent = S.sec.deck.length;
  $('#s-disc').textContent = S.sec.discard.length;
  $('#s-tempt').disabled = S.sec.active.length !== 1;
  $('#s-reveal').disabled = S.sec.active.length >= 2;
  const host = $('#s-active'); host.innerHTML = '';
  if (!S.sec.active.length) {
    host.appendChild(el('div', 'empty', 'No mission revealed this round'));
  }
  S.sec.active.forEach((n, i) => {
    const c = byId(DATA.secondary, n);
    const card = el('div', 'card');
    card.innerHTML = `<span class="idx">${String(c.n).padStart(2, '0')}</span>
      <h3>${esc(c.name)}</h3>
      <div class="field"><span class="k">Condition</span>${para(c.condition)}</div>
      <div class="field win"><span class="k">Success</span>${para(c.reward)}</div>
      <div class="field lose"><span class="k">Failure</span>${para(c.punishment)}</div>`;
    const foot = el('div', 'cardfoot');
    const ok = el('button', 'btn tiny', 'Succeeded');
    ok.onclick = () => resolveSec(i, true);
    const no = el('button', 'btn tiny', 'Failed');
    no.onclick = () => resolveSec(i, false);
    const swap = el('button', 'btn tiny', 'Advanced Tactics &mdash; swap');
    swap.onclick = () => {
      S.sec.discard.push(S.sec.active[i]);
      S.sec.active[i] = draw(S.sec, DATA.secondary);
      render();
    };
    foot.append(ok, no, swap);
    card.appendChild(foot);
    host.appendChild(card);
  });
  const log = $('#s-log'); log.innerHTML = '';
  if (S.sec.log.length) {
    log.appendChild(el('div', 'field', '<span class="k">This game</span>'));
    const ol = el('ol');
    S.sec.log.forEach(e => ol.appendChild(el('li', null, `R${e.r} &middot; ${esc(e.name)} &mdash; ${e.ok ? 'success' : 'failed'}`)));
    log.appendChild(ol);
  }
}
function resolveSec(i, ok) {
  const n = S.sec.active[i];
  S.sec.log.push({ r: S.round, name: byId(DATA.secondary, n).name, ok });
  S.sec.discard.push(n);
  S.sec.active.splice(i, 1);
  render();
}

/* ---------- secret objectives ---------- */
function renderSecret() {
  $('#o-deck').textContent = S.obj.deck.length;
  $('#o-hand').textContent = S.obj.hands.slice(0, S.players).reduce((a, h) => a + h.length, 0);
  $('#o-solo').checked = S.obj.dropMulti;
  const host = $('#o-hands'); host.innerHTML = '';

  for (let p = 0; p < S.players; p++) {
    const hand = S.obj.hands[p];
    const seat = el('div', 'seat');
    const head = el('header');
    const choosing = hand.length > 1;
    const anyOpen = hand.some(n => peeked.has(n));
    head.innerHTML = `<h3>Player ${p + 1}</h3><span class="state">${
      hand.length === 0 ? 'no cards'
      : anyOpen ? 'open &mdash; seal when done'
      : choosing ? 'choose one'
      : (S.obj.revealed.includes(hand[0]) ? 'revealed to all' : 'sealed')}</span>`;
    seat.appendChild(head);

    const stack = el('div', 'stack');
    hand.forEach(n => {
      const c = byId(DATA.secret, n);
      const open = S.obj.revealed.includes(n);
      const sc = el('div', 'sc' + (open ? ' open' : ''));
      const face = el('div', 'face');
      face.innerHTML = `<span class="num">Objective ${String(c.n).padStart(2, '0')}</span>
        <h4>${esc(c.name)}</h4>${para(c.mission)}
        <div class="tags">${c.tags.map(t => `<span class="tag${/traitor/i.test(t) ? ' hot' : /action|early/i.test(t) ? ' act' : ''}">${esc(t)}</span>`).join('')}</div>`;
      const foot = el('div', 'cardfoot');
      if (choosing) {
        const k = el('button', 'btn tiny keep', 'Take this one');
        k.onclick = e => { e.stopPropagation(); chooseSecret(p, n); };
        foot.appendChild(k);
      } else if (!open) {
        const r = el('button', 'btn tiny', 'Reveal to everyone');
        r.onclick = e => { e.stopPropagation(); S.obj.revealed.push(n); peeked.delete(n); render(); };
        foot.appendChild(r);
      }
      if (!open) {
        const s = el('button', 'btn tiny', 'Seal it again');
        s.onclick = e => { e.stopPropagation(); peeked.delete(n); confirming.delete(n); render(); };
        foot.appendChild(s);
      }
      if (foot.children.length) face.appendChild(foot);
      sc.appendChild(face);

      if (!open) {
        if (peeked.has(n)) sc.classList.add('peek');
        if (confirming.has(n)) sc.classList.add('confirm');

        const seal = el('div', 'seal');

        const body = el('div', 'sealbody');
        body.innerHTML = `<span class="mark">Sealed</span><span class="sub">Player ${p + 1} only</span>`;
        const openBtn = el('button', 'btn tiny', 'Open this card');
        openBtn.onclick = () => { confirming.add(n); render(); };
        body.appendChild(openBtn);

        const gate = el('div', 'gate');
        gate.innerHTML = `<span class="band"></span>
          <span class="who">Player ${p + 1}<br>eyes only</span>
          <span class="warn">Everyone else, look away from the screen</span>`;
        const row = el('div', 'row');
        const yes = el('button', 'btn tiny warnbtn', `I'm Player ${p + 1}`);
        yes.onclick = () => { confirming.delete(n); peeked.add(n); render(); };
        const no = el('button', 'btn tiny', 'Cancel');
        no.onclick = () => { confirming.delete(n); render(); };
        row.append(yes, no);
        gate.appendChild(row);

        seal.append(body, gate);
        sc.appendChild(seal);
      }
      stack.appendChild(sc);
    });

    if (!hand.length) stack.appendChild(el('div', 'empty', 'Empty hand'));

    const foot = el('div', 'cardfoot');
    if (hand.length === 1) {
      const cop = el('button', 'btn tiny', 'A Change of Plans');
      cop.onclick = () => changeOfPlans(p);
      foot.appendChild(cop);
    }
    if (hand.length) {
      const dis = el('button', 'btn tiny', 'Return to deck');
      dis.onclick = () => {
        S.obj.deck.push(...hand);
        S.obj.deck = shuffle(S.obj.deck);
        S.obj.revealed = S.obj.revealed.filter(x => !hand.includes(x));
        S.obj.hands[p] = [];
        render();
      };
      foot.appendChild(dis);
    }
    if (foot.children.length) { foot.style.borderTop = '0'; seat.appendChild(stack); seat.appendChild(foot); }
    else seat.appendChild(stack);
    host.appendChild(seat);
  }
}
function dealSecret() {
  // return everything, reshuffle, then deal 2 each (1 each if the deck is thin)
  const back = S.obj.hands.flat();
  S.obj.deck = shuffle(S.obj.deck.concat(back));
  S.obj.hands = [[], [], [], []];
  S.obj.revealed = [];
  const per = S.obj.deck.length >= S.players * 2 ? 2 : 1;
  for (let i = 0; i < per; i++)
    for (let p = 0; p < S.players; p++)
      if (S.obj.deck.length) S.obj.hands[p].push(S.obj.deck.shift());
  render();
}
function chooseSecret(p, n) {
  const rest = S.obj.hands[p].filter(x => x !== n);
  S.obj.hands[p] = [n];
  S.obj.deck = shuffle(S.obj.deck.concat(rest));
  render();
}
function changeOfPlans(p) {
  const take = Math.min(2, S.obj.deck.length);
  for (let i = 0; i < take; i++) S.obj.hands[p].push(S.obj.deck.shift());
  S.obj.revealed = S.obj.revealed.filter(x => !S.obj.hands[p].includes(x));
  render();
}

/* ---------- spawn tables ---------- */
const ALIAS = { 'Imperial Guard': 'Astra Militarum', 'Tau': "T'au Empire", 'Votann': 'Leagues of Votann' };
function ruleFor(sheet) {
  const want = (ALIAS[sheet] || sheet).toLowerCase();
  return DATA.factionRules.find(r => r.faction.toLowerCase() === want)
      || DATA.factionRules.find(r => r.faction.toLowerCase().includes(want) || want.includes(r.faction.toLowerCase()));
}
function bracketIndex(total) {
  if (total <= 4) return 0;
  if (total <= 6) return 1;
  if (total <= 9) return 2;
  return 3;
}
function renderSpawn() {
  const sel = $('#fac');
  if (!sel.children.length) {
    DATA.spawn.forEach(f => { const o = el('option', null, esc(f.faction)); o.value = f.faction; sel.appendChild(o); });
  }
  sel.value = S.spawn.faction;
  $('#r-auto').textContent = (modFor(S.round) >= 0 ? '+' : '') + modFor(S.round);
  $('#r-adj').textContent = (S.spawn.adj > 0 ? '+' : '') + S.spawn.adj;

  const f = DATA.spawn.find(x => x.faction === S.spawn.faction) || DATA.spawn[0];
  const rule = ruleFor(f.faction);
  $('#facrule').innerHTML = rule
    ? `<div class="k">Horde primary faction rule &mdash; ${esc(rule.faction)}</div><h4>${esc(rule.rule)}</h4><p>${esc(rule.text)}</p>`
    : `<div class="k">Horde primary faction rule</div><p>No matching rule listed for this sheet.</p>`;

  const r = S.spawn.roll;
  const out = $('#rollout');
  if (r) {
    out.hidden = false;
    out.innerHTML = r.noSpawn
      ? `<div><div class="who">Result</div><div class="big">2</div></div>
         <div><div class="who">Unmodified 2</div><div class="pick">No Spawn</div></div>`
      : `<div><div class="who">2D6</div><div class="big">${r.dice[0]} + ${r.dice[1]}</div></div>
         <div><div class="who">Modifiers</div><div class="big">${r.mod >= 0 ? '+' : ''}${r.mod}</div></div>
         <div><div class="who">Total &rarr; bracket</div><div class="big">${r.total} &nbsp;<span style="color:var(--brass)">${esc(r.range)}</span></div></div>
         <div><div class="who">Suggested unit</div><div class="pick">${r.unit ? esc(r.unit) : 'bracket is empty &mdash; roll down or pick from a lower bracket'}</div></div>`;
  } else out.hidden = true;

  const host = $('#brackets'); host.innerHTML = '';
  f.brackets.forEach((b, i) => {
    const on = r && !r.noSpawn && r.idx === i;
    const box = el('div', 'bk' + (on ? ' on' : ''));
    box.innerHTML = `<header><h4>${esc(b.range)}</h4><span class="n">${b.units.length} entries</span></header>`;
    if (!b.units.length) {
      box.appendChild(el('div', 'none', 'No units &mdash; spawn from a lower bracket'));
    } else {
      const ul = el('ul');
      b.units.forEach(u => {
        const li = el('li' + '', on && r.unit === u ? 'hit' : null, esc(u));
        ul.appendChild(li);
      });
      box.appendChild(ul);
    }
    host.appendChild(box);
  });

  const nb = $('#spawnnotes');
  nb.innerHTML = '<div class="field"><span class="k">Reminders</span></div>';
  const ul = el('ul');
  f.notes.forEach(n => ul.appendChild(el('li', null, esc(n))));
  nb.appendChild(ul);
}
function rollSpawn() {
  const d = [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)];
  const raw = d[0] + d[1];
  if (raw === 2) { S.spawn.roll = { noSpawn: true }; render(); return; }
  const mod = modFor(S.round) + S.spawn.adj;
  const total = Math.max(3, raw + mod);
  const idx = bracketIndex(total);
  const f = DATA.spawn.find(x => x.faction === S.spawn.faction);
  const units = f.brackets[idx].units;
  S.spawn.roll = {
    dice: d, mod, total, idx, range: f.brackets[idx].range,
    unit: units.length ? units[Math.floor(Math.random() * units.length)] : null
  };
  render();
}

/* ---------- supply points ---------- */
/* Every change snapshots the whole pool, so Undo is exact even after the 0 floor bites. */
function spChange(label, fn) {
  S.spLog.push({ before: S.sp.slice(), label });
  if (S.spLog.length > 30) S.spLog.shift();
  fn();
  S.sp = S.sp.map(v => Math.max(0, v));
  render();
}
const spAdd = (p, d, label) => spChange(label, () => { S.sp[p] += d; });

/* 3.7 — a solo player doubles any gain that would have gone to the whole team */
const awardEach = () => S.players === 1 ? S.markers * 2 : S.markers;

function renderSp() {
  const chips = $('#g-sp'); chips.innerHTML = '';
  for (let p = 0; p < S.players; p++) {
    const c = el('button', 'chip', `P${p + 1} <b>${S.sp[p]}</b>`);
    c.title = `Player ${p + 1}: ${S.sp[p]} SP — open the Resupply tab`;
    c.onclick = () => { S.tab = 'resupply'; S.spSel = p; render(); };
    chips.appendChild(c);
  }

  const host = $('#sptrack'); host.innerHTML = '';
  for (let p = 0; p < S.players; p++) {
    const card = el('div', 'spc' + (p === S.spSel ? ' sel' : ''));
    card.innerHTML = `<header><h4>Player ${p + 1}</h4>
      <span class="pick">${p === S.spSel ? 'spending' : ''}</span></header>
      <div class="amtrow"><span class="amt">${S.sp[p]}</span><span class="unit">Supply<br>points</span></div>`;
    card.onclick = () => { S.spSel = p; render(); };

    const kill = el('div', 'row');
    const k = el('button', 'btn tiny', 'Horde kill +1');
    k.onclick = e => { e.stopPropagation(); spAdd(p, 1, `P${p + 1} destroyed a Horde unit`); };
    kill.appendChild(k);

    const fine = el('div', 'row');
    [[-5, '&minus;5'], [-1, '&minus;1'], [1, '+1'], [5, '+5']].forEach(([d, lbl]) => {
      const b = el('button', 'btn tiny', lbl);
      b.onclick = e => { e.stopPropagation(); spAdd(p, d, `P${p + 1} ${d > 0 ? '+' : ''}${d} SP`); };
      fine.appendChild(b);
    });
    card.append(kill, fine);
    host.appendChild(card);
  }

  $('#obj-n').textContent = S.markers;
  $('#obj-dn').disabled = S.markers <= 0;
  $('#obj-note').innerHTML = S.markers === 0 ? ''
    : S.players === 1
      ? `Solo game &mdash; doubled to <b>${awardEach()} SP</b>`
      : `<b>${awardEach()} SP</b> to each of ${S.players} players`;
  $('#sp-undo').disabled = !S.spLog.length;
  $('#sp-undo').title = S.spLog.length ? 'Undo: ' + S.spLog[S.spLog.length - 1].label : '';
}

/* ---------- resupply ---------- */
function renderResupply() {
  const tags = ['All', ...new Set(DATA.resupply.flatMap(r => r.tags))].filter(Boolean);
  const bar = $('#tagfilter');
  if (!bar.children.length) {
    tags.forEach(t => {
      const b = el('button', 'btn tiny', esc(t));
      b.dataset.tag = t;
      b.onclick = () => { S.resupplyTag = t; render(); };
      bar.appendChild(b);
    });
  }
  [...bar.children].forEach(b => b.classList.toggle('pri', b.dataset.tag === S.resupplyTag));
  const body = $('#resupply'); body.innerHTML = '';
  DATA.resupply
    .filter(r => S.resupplyTag === 'All' || r.tags.includes(S.resupplyTag))
    .forEach(r => {
      const tr = el('tr');
      tr.innerHTML = `<td class="cost">${esc(r.price)}</td>
        <td><span class="nm">${esc(r.name)}</span><span class="ef">${esc(r.effect)}</span></td>
        <td>${r.tags.map(t => `<span class="tag">${esc(t)}</span>`).join(' ')}</td>`;
      const cell = el('td', 'buy');
      const fixed = /^(\d+)SP$/.exec(r.price);
      const cost = fixed ? +fixed[1] : null;
      const b = el('button', 'btn tiny', cost === null ? 'Buy&hellip;' : 'Buy');
      if (cost !== null && S.sp[S.spSel] < cost) {
        b.disabled = true;
        b.title = `Player ${S.spSel + 1} has ${S.sp[S.spSel]} SP, needs ${cost}`;
      } else {
        b.title = `Charge Player ${S.spSel + 1}`;
        b.onclick = () => {
          let amt = cost;
          if (amt === null) {
            const typed = prompt(`${r.name} costs X SP. How much is Player ${S.spSel + 1} paying?`, '1');
            amt = Math.max(0, Math.floor(Number(typed)));
            if (!typed || !isFinite(amt) || amt <= 0) return;
            if (amt > S.sp[S.spSel]) { alert(`Player ${S.spSel + 1} only has ${S.sp[S.spSel]} SP.`); return; }
          }
          spAdd(S.spSel, -amt, `P${S.spSel + 1} bought ${r.name} (${amt} SP)`);
        };
      }
      cell.appendChild(b);
      tr.appendChild(cell);
      body.appendChild(tr);
    });
}

/* ---------- render + wiring ---------- */
function render() {
  renderHud(); renderMisery(); renderSecondary(); renderSecret(); renderSpawn(); renderSp(); renderResupply();
  document.querySelectorAll('.tabs button').forEach(b => {
    const on = b.dataset.tab === S.tab;
    b.setAttribute('aria-selected', on);
    $('#p-' + b.dataset.tab).hidden = !on;
  });
  save();
}

document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { S.tab = b.dataset.tab; render(); });
$('#round-up').onclick = () => { S.round++; render(); };
$('#round-dn').onclick = () => { S.round = Math.max(1, S.round - 1); render(); };
[...$('#seg-players').children].forEach(b => b.onclick = () => {
  peeked.clear(); confirming.clear();
  S.players = +b.dataset.p;
  for (let p = S.players; p < 4; p++) {
    if (S.obj.hands[p].length) { S.obj.deck.push(...S.obj.hands[p]); S.obj.hands[p] = []; }
  }
  S.obj.deck = shuffle(S.obj.deck);
  render();
});
$('#new-game').onclick = () => { if (confirm('Start a new game? All decks, hands, supply points and the round counter reset.')) { peeked.clear(); confirming.clear(); newGame(S.players); render(); } };

$('#m-round').onclick = () => {
  S.misery.discard.push(...S.misery.active);
  S.misery.active = [];
  miseryDraw(miseryFor(S.round));
};
$('#m-one').onclick = () => miseryDraw(1);
$('#m-clear').onclick = () => { S.misery.discard.push(...S.misery.active); S.misery.active = []; render(); };
$('#m-shuffle').onclick = () => { S.misery = { deck: shuffle(ids(DATA.misery)), discard: [], active: [] }; render(); };

$('#s-reveal').onclick = () => { S.sec.active.push(draw(S.sec, DATA.secondary)); render(); };
$('#s-tempt').onclick = () => { S.sec.active.push(draw(S.sec, DATA.secondary)); render(); };
$('#s-shuffle').onclick = () => { S.sec = { deck: shuffle(ids(DATA.secondary)), discard: [], active: [], log: S.sec.log }; render(); };

$('#obj-up').onclick = () => { S.markers++; render(); };
$('#obj-dn').onclick = () => { S.markers = Math.max(0, S.markers - 1); render(); };
$('#obj-award').onclick = () => {
  const each = awardEach();
  if (!each) return;
  spChange(`Objective markers: ${each} SP to each player`, () => {
    for (let p = 0; p < S.players; p++) S.sp[p] += each;
  });
};
$('#sp-undo').onclick = () => {
  const last = S.spLog.pop();
  if (last) { S.sp = last.before.slice(); render(); }
};

$('#o-deal').onclick = () => { peeked.clear(); confirming.clear(); dealSecret(); };
$('#o-seal-all').onclick = () => { peeked.clear(); confirming.clear(); render(); };
$('#o-solo').onchange = e => {
  peeked.clear(); confirming.clear();
  S.obj.dropMulti = e.target.checked;
  S.obj.deck = freshSecretDeck(S.obj.dropMulti);
  S.obj.hands = [[], [], [], []]; S.obj.revealed = [];
  render();
};
$('#o-reset').onclick = () => {
  peeked.clear(); confirming.clear();
  S.obj.deck = freshSecretDeck(S.obj.dropMulti);
  S.obj.hands = [[], [], [], []]; S.obj.revealed = [];
  render();
};

$('#fac').onchange = e => { S.spawn.faction = e.target.value; S.spawn.roll = null; render(); };
$('#roll').onclick = rollSpawn;
$('#adj-up').onclick = () => { S.spawn.adj++; render(); };
$('#adj-dn').onclick = () => { S.spawn.adj--; render(); };

if (!load()) newGame(2);
render();
})(window.Pal);
