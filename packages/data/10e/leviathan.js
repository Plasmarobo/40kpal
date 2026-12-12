/* data/10e/leviathan.js — the Leviathan mission deck (10e's launch season, 2023-24).
   SAFE seed: card names, VP values, and the tournament pool are facts; summaries are
   short, original-worded memory joggers. Official card text stays null (add it
   locally in Play Mode). Card list checked against Wahapedia's Leviathan page on
   2026-12-05: 9 primaries, 5 deployments, 12 mission rules, 16 secondaries, 4 gambits.

   Every id carries the `lev-` prefix. Ids only have to be unique within a type, and
   most card names (Take and Hold, Cleanse, ...) recur from season to season. The
   registry keeps the first entry it sees for an id, so without the prefix these
   cards would be silently dropped in favour of another season's cards. */
(function (Pal) {
  'use strict';
  var SEASON = 'leviathan', ED = '10e', PFX = 'lev-';
  Pal.rulesdb.seedDate('2026-12-05');   // date this file was checked against Wahapedia

  function card(type, name, summary, extra) {
    return Object.assign({
      type: type, id: PFX + Pal.util.slug(name), name: name, edition: ED,
      season: SEASON, seed: true, text: null, summary: summary
    }, extra || {});
  }

  // --- Primary missions ---------------------------------------------------------
  // In rounds 2-4 the player whose turn it is scores at the end of their Command
  // phase. In round 5 the player going second scores at the end of their turn
  // instead (`lastTurnAt: 'end'`).
  function primary(name, summary, scoring) {
    var sc = Object.assign({ when: 'command', fromRound: 2, lastTurnAt: 'end' }, scoring || {});
    return card('primary', name, summary, {
      scoring: sc, effects: [{ kind: 'score', phase: sc.when, appliesTo: 'primary' }]
    });
  }
  var primaries = [
    primary('Take and Hold',
      '5VP per objective you control (max 15VP a turn).', { perTurnCap: 15 }),
    primary('Priority Targets',
      '5VP per objective you control (max 10VP a turn). At the end of the battle, each player ' +
      'scores another 5VP per objective they hold (max 15VP).',
      { perTurnCap: 10, endOfBattle: true, lastTurnAt: 'command' }),
    primary('Scorched Earth',
      'From round 2, a unit can give up shooting and charging to burn an objective you control ' +
      'that it is within 1" of: the objective is removed at your next Command phase. Score 5VP ' +
      'per objective you control (max 10VP a turn), plus bonus VP at the end of the battle for ' +
      'objectives you burned.', { perTurnCap: 10, endOfBattle: true }),
    primary('Purge the Foe',
      'In your Command phase: 4VP if you control 1+ objectives, +4VP if you control more than ' +
      'your opponent. At the end of every battle round: 4VP if you destroyed 1+ enemy units ' +
      'that round, +4VP if you destroyed more units than you lost.'),
    primary('Sites of Power',
      'No Man’s Land objectives are sites of power. Holding one with a CHARACTER in range at ' +
      'the end of your Command phase empowers it. Score 3VP per objective you control plus 3VP ' +
      'per site you have empowered (max 15VP a turn).', { perTurnCap: 15 }),
    primary('The Ritual',
      'Only the central No Man’s Land objective starts on the table. A unit can give up ' +
      'shooting and charging to raise a new No Man’s Land objective next to it (exactly 9" from ' +
      'one objective and more than 6" from the rest). Score 5VP per No Man’s Land objective ' +
      'you control (max 15VP a turn).', { perTurnCap: 15 }),
    primary('Supply Drop',
      'Randomly mark two No Man’s Land objectives Alpha and Omega. Alpha is removed at the start ' +
      'of round 4, and in round 5 every No Man’s Land objective except Omega is removed. Score ' +
      '5VP per No Man’s Land objective in rounds 2-3, 8VP each in round 4, and 15VP for holding ' +
      'Omega in round 5.'),
    primary('Deploy Servo-Skulls',
      'The starting No Man’s Land objectives are servo-skulls, and whoever controls one can move ' +
      'it up to 6" at the end of each turn. At the end of each turn, the active player scores per ' +
      'skull 2VP within 12" of the enemy deployment zone, 5VP within 6", or 8VP inside it (only the ' +
      'highest applies).', { when: 'end', lastTurnAt: 'end' }),
    primary('Vital Ground',
      'Remove the central No Man’s Land objective. Score 2VP for holding your home objective, 5VP ' +
      'per No Man’s Land objective, and 6VP for holding the enemy’s home objective. Redraw this ' +
      'card if Hidden Supplies is also in play.')
  ];

  // --- Deployments ----------------------------------------------------------------
  var deployments = [
    ['Dawn of War', 'Deployment zones are strips along the two long table edges.'],
    ['Hammer and Anvil', 'Deployment zones are deep strips along the two short table edges.'],
    ['Search and Destroy', 'Diagonally opposite table quarters, with a circle cut out around the centre.'],
    ['Sweeping Engagement', 'Long-edge zones offset from each other, with a step in each zone.'],
    ['Crucible of Battle', 'Triangular zones in diagonally opposite corners.']
  ].map(function (d) {
    return card('deployment', d[0], d[1] + ' See the official card for exact measurements and objective positions.');
  });

  // --- Mission rules (registered as `twist`, the Play tab's "Mission rule") --------
  var twists = [
    ['Chosen Battlefield', 'Players alternate placing the objectives instead of using the map ' +
      'positions: one in each deployment zone and the rest in No Man’s Land, each more than 6" ' +
      'from a table edge and more than 9" from other objectives.'],
    ['Chilling Rain', 'Blank card: no extra rule this game.'],
    ['Sweep and Clear', 'An objective you control at the end of your Command phase stays yours ' +
      'with nobody in range, until your opponent takes it at the end of one of their Command phases.'],
    ['Hidden Supplies', 'Add one extra No Man’s Land objective: move the central objective 6" ' +
      'toward a corner, then place the new one 6" from the centre toward the opposite corner.'],
    ['Minefields', 'A unit that rolls a 6 for its Advance roll suffers 1 mortal wound.'],
    ['Targets of Opportunity', 'Players keep up to 3 active secondaries instead of 2. Players ' +
      'using Fixed missions also draw from their deck to top up to 3.'],
    ['Scrambler Fields', 'Infiltrators, Scouts moves, redeploys and units arriving from Reserves ' +
      'cannot set up or end within range of an objective in No Man’s Land or the enemy zone.'],
    ['Delayed Reserves', 'Until round 3, every Reserves or Strategic Reserves unit needs a 3+ on ' +
      'a D6 to arrive.'],
    ['Maelstrom of Battle', 'Draw two more mission rules (more if Chilling Rain comes up) and ' +
      'apply them all.'],
    ['Supply Lines', 'If you hold your home objective at the start of your Command phase, roll a ' +
      'D6. On a 4+ you gain 1CP.'],
    ['Secret Intel', 'The first time you draw secondaries in each Command phase, draw one extra ' +
      'card, then discard one of your active cards.'],
    ['Vox Static', 'Command Re-roll and New Orders cost 2CP.']
  ].map(function (t) { return card('twist', t[0], t[1]); });

  // --- Secondary missions -----------------------------------------------------------
  // Every card can be drawn Tactically. `fixedEligible` marks the cards that can be
  // picked as a Fixed mission (they carry separate Fixed scoring).
  function sec(name, summary, fixed) {
    return card('secondary', name, summary, {
      tactical: true, fixedEligible: !!fixed, scoring: { when: 'end' },
      effects: [{ kind: 'score', phase: 'end', appliesTo: 'secondary' }]
    });
  }
  var secondaries = [
    sec('Assassination', 'Fixed: 4VP for each enemy CHARACTER model destroyed. Tactical: 5VP if ' +
      'an enemy CHARACTER unit died this turn or none are left.', true),
    sec('Behind Enemy Lines', 'Two or more units (not AIRCRAFT) wholly inside the enemy deployment ' +
      'zone at the end of your turn: 4VP Fixed or 5VP Tactical. With only one unit: 3VP.', true),
    sec('Bring It Down', '2VP per enemy MONSTER or VEHICLE model destroyed, +1VP each for 10+, 15+ ' +
      'and 20+ Wounds. Tactical: +1VP when achieved, max 8VP.', true),
    sec('Engage on All Fronts', 'Units wholly within 3 or 4 table quarters (more than 3" from the ' +
      'other quarters, not Battle-shocked): 2VP or 4VP. Tactical adds +1VP.', true),
    sec('Storm Hostile Objective', 'Take an objective your opponent held at the start of your turn: ' +
      '4VP Fixed or 5VP Tactical. Redraw if drawn in round 1.', true),
    sec('Cleanse', 'Action in your Shooting phase: cleanse objectives you control outside your ' +
      'deployment zone. 1 objective = 2VP Fixed or 3VP Tactical; 2+ = 4VP Fixed or 5VP Tactical.', true),
    sec('Deploy Teleport Homer', 'Action with one unit: 3VP within 6" of the centre, or 4VP Fixed / ' +
      '5VP Tactical inside the enemy deployment zone.', true),
    sec('Investigate Signals', 'Action: units wholly within 9" of a table corner scan it, 2VP per ' +
      'corner scanned.'),
    sec('Extend Battle Lines', 'Hold an objective in your deployment zone and one in No Man’s Land: ' +
      '5VP. With a single unit left, hold one No Man’s Land objective for 2VP.'),
    sec('No Prisoners', '2VP per enemy unit destroyed (max 5VP).'),
    sec('Defend Stronghold', 'Hold an objective in your deployment zone at the end of your opponent’s ' +
      'turn: 3VP. Redraw if drawn in round 1.'),
    sec('Overwhelming Force', '3VP per enemy unit destroyed that began the turn on an objective ' +
      '(max 5VP).'),
    sec('Secure No Man’s Land', 'Hold 2+ No Man’s Land objectives: 5VP (just one: 2VP).'),
    sec('Area Denial', 'A unit of yours wholly within 6" of the centre with no enemy unit wholly ' +
      'within 6" of it: 5VP. Enemies within 6" but none within 3": 3VP.'),
    sec('A Tempting Target', 'Your opponent picks a No Man’s Land objective. Hold it at the end of ' +
      'your turn: 5VP.'),
    sec('Capture Enemy Outpost', 'Hold an objective in the enemy deployment zone at the end of your ' +
      'turn: 8VP.')
  ];

  // --- Gambits (chosen at the end of battle round 3; attempting one ends primary scoring) ---
  function gambit(name, summary) {
    return card('gambit', name, summary, { scoring: { when: 'end', fromRound: 5 }, vp: name === 'Proceed as Planned' ? 0 : 30 });
  }
  var gambits = [
    gambit('Proceed as Planned', 'No gambit: you keep scoring your Primary Mission.'),
    gambit('Emergency Evacuation', 'At the end of your 5th turn, roll a D6 for each unit wholly within ' +
      '6" of the centre (-1 if Battle-shocked). Each 4+ is evacuated. Evacuate at least half your ' +
      'units on the table (minimum 4) to score 30VP.'),
    gambit('Orbital Strike Coordinates', 'At the end of your 5th turn, with a unit that is not ' +
      'Battle-shocked wholly within 9" of a corner outside your zone, roll 2D6 +1 for each other ' +
      'corner you occupy. On 12+ you score 30VP.'),
    gambit('Delaying Tactics', 'At the end of your 5th turn, roll a D6 for each enemy unit in ' +
      'Engagement Range of yours (+1 if it is Battle-shocked, -1 if your unit is). Each 4+ is ' +
      'delayed. Delay at least half of them (minimum 4) to score 30VP.')
  ];

  // --- Tournament mission pool (Leviathan Tournament Companion, missions A-O) ------
  function pool(letter, prim, rule, dep, layouts) {
    return {
      type: 'tournament', id: PFX + 'mission-' + letter.toLowerCase(), name: 'Mission ' + letter,
      edition: ED, season: SEASON, seed: true, text: null, letter: letter,
      primary: PFX + Pal.util.slug(prim), twist: PFX + Pal.util.slug(rule),
      deployment: PFX + Pal.util.slug(dep), layouts: layouts,
      summary: prim + ' · ' + rule + ' · ' + dep + ' (terrain layouts ' + layouts.join(', ') + ')'
    };
  }
  var tournament = [
    pool('A', 'Take and Hold', 'Chilling Rain', 'Search and Destroy', [1, 3, 4]),
    pool('B', 'Priority Targets', 'Hidden Supplies', 'Search and Destroy', [1, 3, 4]),
    pool('C', 'The Ritual', 'Scrambler Fields', 'Sweeping Engagement', [1, 2, 3, 4]),
    pool('D', 'Deploy Servo-Skulls', 'Chilling Rain', 'Search and Destroy', [1, 3, 4]),
    pool('E', 'Take and Hold', 'Chosen Battlefield', 'Sweeping Engagement', [1, 2, 3, 4]),
    pool('F', 'Supply Drop', 'Chilling Rain', 'Search and Destroy', [1, 3, 4]),
    pool('G', 'Sites of Power', 'Chilling Rain', 'Hammer and Anvil', [1, 2, 4]),
    pool('H', 'The Ritual', 'Chilling Rain', 'Hammer and Anvil', [1, 2, 4]),
    pool('I', 'Take and Hold', 'Hidden Supplies', 'Hammer and Anvil', [1, 2, 4]),
    pool('J', 'Priority Targets', 'Chilling Rain', 'Crucible of Battle', [1, 3, 4]),
    pool('K', 'Deploy Servo-Skulls', 'Hidden Supplies', 'Crucible of Battle', [1, 3, 4]),
    pool('L', 'Scorched Earth', 'Chilling Rain', 'Dawn of War', [1, 2, 3]),
    pool('M', 'Purge the Foe', 'Chilling Rain', 'Crucible of Battle', [1, 3, 4]),
    pool('N', 'Priority Targets', 'Chosen Battlefield', 'Dawn of War', [1, 2, 3]),
    pool('O', 'Vital Ground', 'Chilling Rain', 'Crucible of Battle', [1, 3, 4])
  ];

  Pal.rulesdb.register(primaries.concat(deployments, twists, secondaries, gambits, tournament));
})(window.Pal);
