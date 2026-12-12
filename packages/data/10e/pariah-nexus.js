/* data/10e/pariah-nexus.js — the Pariah Nexus mission deck (Chapter Approved
   2024-25). SAFE seed: card names, VP values, and the tournament pool are facts;
   summaries are short, original-worded memory joggers. Official card text stays null
   (add it locally in Play Mode). Card list checked against Wahapedia's "Pariah Nexus
   Battles" page on 2026-12-05: 9 primaries, 6 deployments, 10 mission rules, 18
   secondaries (8 Fixed-eligible), and 4 Secret Missions. Pariah Nexus has no Gambits.

   Ids carry a `pn-` prefix (see the note in leviathan.js). Before per-season files
   existed, these cards were registered with bare slugs ('take-and-hold', ...).
   `legacyId` lets rulesdb move any local text, edits, or pins saved under the old
   id onto the new one. */
(function (Pal) {
  'use strict';
  var SEASON = 'pariah-nexus', ED = '10e', PFX = 'pn-';
  Pal.rulesdb.seedDate('2026-12-05');   // date this file was checked against Wahapedia

  function card(type, name, summary, extra) {
    var slug = Pal.util.slug(name);
    return Object.assign({
      type: type, id: PFX + slug, legacyId: slug, name: name, edition: ED,
      season: SEASON, seed: true, text: null, summary: summary
    }, extra || {});
  }

  // --- Primary missions ---------------------------------------------------------
  // From round 2, the player whose turn it is scores at the end of their Command
  // phase. In round 5 the player going second scores at the end of their turn instead.
  function primary(name, summary, scoring) {
    var sc = Object.assign({ when: 'command', fromRound: 2, lastTurnAt: 'end' }, scoring || {});
    return card('primary', name, summary, {
      scoring: sc, effects: [{ kind: 'score', phase: sc.when, appliesTo: 'primary' }]
    });
  }
  var primaries = [
    primary('Take and Hold', '5VP per objective you control (max 15VP a turn).', { perTurnCap: 15 }),
    primary('Purge the Foe',
      'At the end of every battle round: 4VP if you destroyed 1+ enemy units, and from round 2 ' +
      'another 4VP if you destroyed more units than you lost. From round 2, in your Command phase: ' +
      '4VP for holding 1+ objectives, +4VP for holding more than your opponent.'),
    primary('Linchpin',
      'If you don’t hold your home objective, score 3VP per objective you control. If you do, score ' +
      '3VP for it plus 5VP for each other objective (max 15VP a turn).', { perTurnCap: 15 }),
    primary('Scorched Earth',
      'Burn action (your Shooting phase, from round 2) on an objective you control outside your ' +
      'zone. If you still hold it at the end of your opponent’s next turn, it is removed and you ' +
      'score 5VP (No Man’s Land) or 10VP (enemy deployment zone). Held objectives also score in ' +
      'your Command phase.'),
    primary('Unexploded Ordnance',
      'The No Man’s Land objectives are Hazards. An action in your Shooting phase lets a unit ' +
      'holding one move it up to 6". From round 2, at the end of each turn the active player ' +
      'scores for Hazards pushed close to or into the enemy deployment zone.', { when: 'end' }),
    primary('Supply Drop',
      'Randomly mark two No Man’s Land objectives Alpha and Omega. Alpha is removed at the start ' +
      'of round 4, and in round 5 every No Man’s Land objective except Omega is removed. Score 5VP ' +
      'per No Man’s Land objective in rounds 2-3, 8VP in round 4, and the most for holding Omega ' +
      'in round 5.'),
    primary('Terraform',
      'Terraform action on objectives outside your zone. It completes if you still hold the ' +
      'objective at the end of your opponent’s next turn. Score 4VP per objective you control plus ' +
      'extra for objectives you have terraformed (max 15VP a turn).', { perTurnCap: 15 }),
    primary('Burden of Trust',
      'Score 4VP per objective you control outside your deployment zone, then assign a guard unit ' +
      'to each objective you hold. At the end of your opponent’s turn, score 2VP for each guard ' +
      '(not Battle-shocked) still on an objective you control.'),
    primary('The Ritual',
      'Only the central No Man’s Land objective starts on the table. The Ritual action raises a ' +
      'new No Man’s Land objective next to your unit (exactly 12" from another No Man’s Land ' +
      'objective, more than 6" from the rest). Score 5VP per No Man’s Land objective you control.')
  ];

  // --- Deployments ----------------------------------------------------------------
  var deployments = [
    ['Tipping Point', 'Stepped zones that bulge toward the centre on opposite sides.'],
    ['Sweeping Engagement', 'Long-edge zones offset from each other, with a step in each zone.'],
    ['Search and Destroy', 'Diagonally opposite table quarters, with a circle cut out around the centre.'],
    ['Hammer and Anvil', 'Deployment zones are deep strips along the two short table edges.'],
    ['Dawn of War', 'Deployment zones are strips along the two long table edges.'],
    ['Crucible of Battle', 'Triangular zones in diagonally opposite corners.']
  ].map(function (d) {
    return card('deployment', d[0], d[1] + ' See the official card for exact measurements and objective positions.');
  });

  // --- Mission rules (registered as `twist`) ----------------------------------------
  var twists = [
    ['Inspired Leadership', 'While your WARLORD is outside your deployment zone, your units within ' +
      '9" that can see it add 1 to Battle-shock tests.'],
    ['Rapid Escalation', 'In round 1, BATTLELINE units can arrive from Strategic Reserves wholly ' +
      'within 6" of any table edge (not in the enemy zone), up to 10% of the points limit ' +
      '(100/200/300 pts).'],
    ['Smoke and Mirrors', 'After deployment, each player (Attacker first) can move one deployed ' +
      'unit into Strategic Reserves, up to 25% of the points limit (250/500/750 pts).'],
    ['Hidden Supplies', 'Add one extra No Man’s Land objective: move the central objective 6" ' +
      'toward a corner, then place the new one 6" from the centre toward the opposite corner. ' +
      'Redraw this card if The Ritual is the primary.'],
    ['Raise Banners', 'At the end of each turn, a BATTLELINE unit on an objective you control raises ' +
      'a banner for 1VP (counts as secondary VP). Each objective gives you one banner at most.'],
    ['Stalwarts', 'BATTLELINE units can still shoot after performing an Action, and can perform ' +
      'Actions while in Engagement Range.'],
    ['Adapt or Die', 'Fixed: once per battle, swap one of your secondaries for another Fixed card ' +
      'at the end of your turn. Tactical: twice per battle, draw an extra card and shuffle one of the ' +
      'two back.'],
    ['Swift Action', 'BATTLELINE units can Advance or Fall Back and still perform Actions.'],
    ['Fog of War', 'In round 1 every unit has the Benefit of Cover, and no Core Stratagems except ' +
      'New Orders can be used.'],
    ['Prepared Positions', 'Go to Ground and Heroic Intervention cost 0CP on BATTLELINE units (each ' +
      'once per turn).']
  ].map(function (t) { return card('twist', t[0], t[1]); });

  // --- Secondary missions -----------------------------------------------------------
  function sec(name, summary, fixed) {
    return card('secondary', name, summary, {
      tactical: true, fixedEligible: !!fixed, scoring: { when: 'end' },
      effects: [{ kind: 'score', phase: 'end', appliesTo: 'secondary' }]
    });
  }
  var secondaries = [
    sec('Assassination', 'Fixed: 4VP for each enemy CHARACTER model destroyed. Tactical: 5VP if an ' +
      'enemy CHARACTER died this turn or none are left.', true),
    sec('Behind Enemy Lines', 'Units (not AIRCRAFT or Battle-shocked) wholly inside the enemy ' +
      'deployment zone: 3VP for one, 4VP for two or more. You can redraw it in round 1.', true),
    sec('Bring It Down', '2VP per enemy MONSTER or VEHICLE unit destroyed, +2VP if its total starting ' +
      'Wounds was 15+, and +2VP more for 20+.', true),
    sec('Storm Hostile Objective', '4VP for taking an objective your opponent held at the start of ' +
      'the turn (from round 2, also for taking a new one when they held none). You can redraw it in ' +
      'round 1.', true),
    sec('Cull the Horde', '5VP per enemy INFANTRY unit destroyed that started with 20+ models (or ' +
      '25+ total Wounds, or was paid for at 20+ models).', true),
    sec('Engage on All Fronts', 'Units (not AIRCRAFT or Battle-shocked) wholly within 3 or 4 table ' +
      'quarters, all more than 6" from the centre: 2VP or 4VP.', true),
    sec('Establish Locus', 'Action with one unit: 2VP if it ends within 6" of the centre, or 4VP ' +
      'inside the enemy deployment zone.', true),
    sec('Cleanse', 'Action on objectives you control outside your zone, completing at the end of ' +
      'your turn. 1 cleansed = 2VP, 2+ = 4VP.', true),
    sec('Recover Assets', 'Action with units in two or three different areas (your zone, No Man’s ' +
      'Land, enemy zone), completing at the end of your opponent’s next turn. Three areas score more ' +
      'than two.'),
    sec('Area Denial', 'Your unit within 3" of the centre: 2VP if no enemies are within 3" of it, ' +
      '5VP if none are within 6".'),
    sec('Secure No Man’s Land', 'Hold one No Man’s Land objective for 2VP, or two or more for 5VP.'),
    sec('Containment', 'Action with units wholly within 9" of different table edges (outside your ' +
      'zone): 3VP per edge contained, max 6VP.'),
    sec('Marked for Death', 'Your opponent picks 3 of their units on the table. Score 5VP at the end ' +
      'of any turn in which one of them is destroyed or removed.'),
    sec('No Prisoners', '2VP per enemy unit destroyed (max 5VP).'),
    sec('Defend Stronghold', 'From round 2, hold an objective in your deployment zone at the end of ' +
      'your opponent’s turn: 3VP.'),
    sec('Sabotage', 'Action with a unit in terrain outside your zone, completing at the end of your ' +
      'opponent’s next turn: 3VP, or 6VP if the unit is in the enemy deployment zone.'),
    sec('Overwhelming Force', '3VP per enemy unit destroyed that started the turn on an objective ' +
      '(max 5VP).'),
    sec('Extend Battle Lines', 'Hold an objective in your deployment zone and one in No Man’s Land: ' +
      '5VP. With a single unit left, hold one No Man’s Land objective for 2VP.')
  ];

  // --- Secret Missions (Pariah Nexus's replacement for Gambits) ----------------------
  // Taking one means scoring no primary VP in round 5, with primary VP capped at 20.
  function secret(name, summary) {
    return card('secret', name, summary, { vp: 20, scoring: { when: 'end', fromRound: 5, hidden: true } });
  }
  var secrets = [
    secret('Unbroken Wall', 'At the end of the battle, control 3+ objectives outside your deployment zone.'),
    secret('Shatter Cohesion', 'At the end of the battle, your opponent has no units left, or every one ' +
      'of their units is Battle-shocked, Below Half-strength, or more than 3" from all objectives.'),
    secret('Command Insertion', 'At the end of the battle, your WARLORD is on an objective you control ' +
      'in the enemy deployment zone.'),
    secret('War of Attrition', 'At the end of the battle, you have a BATTLELINE unit in the enemy zone, ' +
      'and your opponent has no BATTLELINE units left or all of them are in their own zone.')
  ];

  // --- Tournament mission pool (Pariah Nexus Tournament Companion, missions A-T) ----
  function pool(letter, prim, rule, dep, layouts) {
    return {
      type: 'tournament', id: PFX + 'mission-' + letter.toLowerCase(), name: 'Mission ' + letter,
      edition: ED, season: SEASON, seed: true, text: null, letter: letter,
      primary: PFX + Pal.util.slug(prim), twist: PFX + Pal.util.slug(rule),
      deployment: PFX + Pal.util.slug(dep), layouts: layouts,
      summary: prim + ' · ' + rule + ' · ' + dep + ' (terrain layouts ' + layouts.join(', ') + ')'
    };
  }
  var TP = [1, 2, 4, 6, 7, 8], HA = [1, 7, 8], SD = [1, 2, 3, 4, 6], CB = [1, 2, 4, 6, 8], SE = [3, 5], DW = [5];
  var tournament = [
    pool('A', 'Take and Hold', 'Raise Banners', 'Tipping Point', TP),
    pool('B', 'Purge the Foe', 'Smoke and Mirrors', 'Tipping Point', TP),
    pool('C', 'Linchpin', 'Fog of War', 'Tipping Point', TP),
    pool('D', 'Scorched Earth', 'Swift Action', 'Tipping Point', TP),
    pool('E', 'Take and Hold', 'Prepared Positions', 'Hammer and Anvil', HA),
    pool('F', 'Burden of Trust', 'Hidden Supplies', 'Hammer and Anvil', HA),
    pool('G', 'The Ritual', 'Stalwarts', 'Hammer and Anvil', HA),
    pool('H', 'Supply Drop', 'Smoke and Mirrors', 'Hammer and Anvil', HA),
    pool('I', 'Burden of Trust', 'Prepared Positions', 'Search and Destroy', SD),
    pool('J', 'Linchpin', 'Raise Banners', 'Search and Destroy', SD),
    pool('K', 'Scorched Earth', 'Stalwarts', 'Search and Destroy', SD),
    pool('L', 'Take and Hold', 'Hidden Supplies', 'Search and Destroy', SD),
    pool('M', 'Purge the Foe', 'Rapid Escalation', 'Crucible of Battle', CB),
    pool('N', 'The Ritual', 'Swift Action', 'Crucible of Battle', CB),
    pool('O', 'Terraform', 'Stalwarts', 'Crucible of Battle', CB),
    pool('P', 'Scorched Earth', 'Inspired Leadership', 'Crucible of Battle', CB),
    pool('Q', 'Supply Drop', 'Rapid Escalation', 'Sweeping Engagement', SE),
    pool('R', 'Terraform', 'Swift Action', 'Sweeping Engagement', SE),
    pool('S', 'Linchpin', 'Raise Banners', 'Dawn of War', DW),
    pool('T', 'Unexploded Ordnance', 'Inspired Leadership', 'Dawn of War', DW)
  ];

  Pal.rulesdb.register(primaries.concat(deployments, twists, secondaries, secrets, tournament));
})(window.Pal);
