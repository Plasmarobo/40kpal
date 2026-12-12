/* data/11e/chapter-approved-2026-27.js — Chapter Approved Mission Deck 2026-27, the
   11th-edition launch deck and (as of 2026-12) the only 11e matched-play season.
   SAFE seed: card names, VP values, and the disposition matrix are facts;
   summaries are short, original-worded memory joggers. Official card text stays
   null (add it locally in Play Mode). Card list checked against Wahapedia's
   "Mission Deck 2026-27" page on 2026-12-05: 5 Force Dispositions, 25 primaries,
   6 deployments, 6 twists, and 18 secondaries (4 Fixed-eligible).

   11e replaced the old "draw a shared primary" deck with a matrix. Each army picks
   one of five Force Dispositions, and the pairing of both players' Dispositions gives
   each side its own Primary Mission, so the two sides can be playing different
   missions in the same game. `disposition` is the mission's own deck (my army's
   choice); `vsDisposition` is the opponent's Disposition it's played against. When
   both pick the same Disposition, both play that deck's mirror mission.

   Secondary decks: each player has an identical 18-card deck. Wahapedia labels every
   card "Attacker / Defender", meaning it appears in both decks, not that the two
   decks differ.

   Ids keep the `e11-` prefix they shipped with, so saved games and local text keep
   resolving. Names such as Cleanse or Sabotage also exist in the 10e seasons, and an
   unprefixed id would collide with those cards (see the note in data/10e/leviathan.js). */
(function (Pal) {
  'use strict';
  var SEASON = 'chapter-approved-2026-27', ED = '11e', PFX = 'e11-';
  Pal.rulesdb.seedDate('2026-12-05');   // date this file was checked against Wahapedia

  function card(type, name, summary, extra) {
    return Object.assign({
      type: type, id: PFX + Pal.util.slug(name), name: name, edition: ED,
      season: SEASON, seed: true, text: null, summary: summary
    }, extra || {});
  }

  // --- Force Dispositions (chosen once per army before the game) ---------------------
  var dispositions = [
    ['Take and Hold', 'Board control: claim objectives and hold ground across the table.'],
    ['Purge the Foe', 'Attrition: hunt down and destroy enemy units wherever they stand.'],
    ['Disruption', 'Sabotage and misdirection: traps, decoys and actions in the enemy’s territory.'],
    ['Reconnaissance', 'Reach and information: spread across the table and run intel actions.'],
    ['Priority Assets', 'Objective actions at key locations while still holding ground.']
  ].map(function (d) { return card('disposition', d[0], d[1]); });

  // --- Primary missions: the 5x5 Force Disposition matrix --------------------------------
  // Nearly every card has a "from round 2" scoring step at the end of your Command phase
  // (at the end of your turn in round 5), plus extra any-round or end-of-battle scoring.
  // Primary VP is capped at 45 for the game and 15 per battle round.
  function primary(name, disposition, vsDisposition, summary) {
    return card('primary', name, disposition + ' vs ' + vsDisposition + ': ' + summary, {
      disposition: Pal.util.slug(disposition), vsDisposition: Pal.util.slug(vsDisposition),
      mirror: disposition === vsDisposition,
      scoring: { when: 'command', fromRound: 2, lastTurnAt: 'end' },
      effects: [{ kind: 'score', phase: 'command', appliesTo: 'primary' }]
    });
  }
  var NH = 'a non-home objective';
  var primaries = [
    // Take and Hold deck
    primary('Battlefield Dominance', 'Take and Hold', 'Take and Hold',
      'Rounds 1-2: 2VP at the end of your turn for holding more objectives than your opponent. From ' +
      'round 2: 3VP per objective you hold, +2VP for each non-home one if you also hold your home objective.'),
    primary('Immovable Object', 'Take and Hold', 'Purge the Foe',
      '3VP at the end of your turn for holding a central objective. From round 2: 5VP per non-home ' +
      'objective you hold (round 5 scores at the end of your turn).'),
    primary('Determined Acquisition', 'Take and Hold', 'Disruption',
      '2VP at the end of your turn for each non-home objective you took this turn. From round 2: 3VP ' +
      'per objective you hold, +3VP for each one in your opponent’s territory.'),
    primary('Purge and Secure', 'Take and Hold', 'Reconnaissance',
      '3VP at the end of your turn if a unit on an objective destroyed an enemy unit, or an enemy unit ' +
      'that started on an objective died. From round 2: 4VP per non-home objective held, +3VP at the ' +
      'end of your turn for taking a new one.'),
    primary('Inescapable Dominion', 'Take and Hold', 'Priority Assets',
      '4VP at the end of your turn for holding 3+ objectives. From round 2: 5VP for holding 2+ and 4VP ' +
      'for holding more than your opponent. End of battle: 5VP for holding the enemy home objective.'),

    // Purge the Foe deck
    primary('Unstoppable Force', 'Purge the Foe', 'Take and Hold',
      '3VP at the end of your turn if you destroyed an enemy unit. From round 2: 4VP per non-home ' +
      'objective held, +3VP for taking a new one. End of battle: 5VP for holding a central objective.'),
    primary('Meatgrinder', 'Purge the Foe', 'Purge the Foe',
      '3VP at the end of your turn if you destroyed an enemy unit. From round 2: 4VP for holding ' + NH +
      ', 5VP if you destroyed more units this turn than you lost last turn, and 5VP for holding the enemy ' +
      'home objective.'),
    primary('Punishment', 'Purge the Foe', 'Disruption',
      'At the start of your turn, condemn 1-3 enemy units that are on objectives or killed your units last ' +
      'turn. 5VP at the end of any turn in which a condemned unit leaves the table. From round 2: 4VP for ' +
      'holding ' + NH + ', 5VP for holding more than your opponent. End of battle: 8VP for the enemy home objective.'),
    primary('Consecrate', 'Purge the Foe', 'Reconnaissance',
      'A unit that destroys an enemy unit can consecrate a non-home objective it is on (place an operation ' +
      'marker). End of your turn: 3VP for 1-2 consecrated objectives, 6VP for 3+. From round 2: 4VP for ' +
      'holding ' + NH + ', plus more for holding more than your opponent.'),
    primary('Destroyer’s Wrath', 'Purge the Foe', 'Priority Assets',
      '3VP at the end of your turn if you destroyed an enemy unit. From round 2: 4VP for holding ' + NH +
      ', 6VP for holding more than your opponent, and 4VP if you destroyed more units this turn than you ' +
      'lost last turn.'),

    // Disruption deck
    primary('Death Trap', 'Disruption', 'Take and Hold',
      'Booby Trap action on objectives or terrain areas outside your zone: 2VP per area trapped this ' +
      'turn (+3VP if it is an objective), and 3VP when an enemy unit that started in a trapped area dies. ' +
      'From round 2: 4VP for holding ' + NH + '.'),
    primary('Delaying Action', 'Disruption', 'Purge the Foe',
      '2VP per enemy unit destroyed in your turn. From round 2: 4VP for holding ' + NH + ', and 3VP at ' +
      'the end of your turn for holding both a central and an expansion objective.'),
    primary('Outmanoeuvre', 'Disruption', 'Disruption',
      '10VP at the end of your turn for holding the enemy home objective. Per non-home objective held: ' +
      '4VP at the end of your round-1 turn, 5VP in your Command phase in rounds 2-3, 6VP at the end of ' +
      'your turn from round 4.'),
    primary('Smoke and Mirrors', 'Disruption', 'Reconnaissance',
      'Decoy action on non-home objectives: 2VP per decoyed objective at the end of your turn, +2VP if it ' +
      'is in your opponent’s territory. From round 2: 4VP for holding ' + NH + '. End of battle: 10VP ' +
      'if 4+ objectives are decoyed.'),
    primary('Locate and Deny', 'Disruption', 'Priority Assets',
      'Start of battle: put 5 operation markers in terrain areas outside your zone. 4VP for killing an ' +
      'enemy unit that started on an objective, and 4VP when only one of your markers is left and you ' +
      'alone hold its terrain area. From round 2: 4VP for holding ' + NH + '.'),

    // Reconnaissance deck
    primary('Reconnaissance Sweep', 'Reconnaissance', 'Take and Hold',
      'End of your turn: 3VP for units wholly in 3 table quarters (6VP for 4), not within 6" of the ' +
      'centre, plus 1VP per enemy unit destroyed. From round 2: 3VP for holding ' + NH + '.'),
    primary('Triangulation', 'Reconnaissance', 'Purge the Foe',
      'From round 2: 4VP for holding ' + NH + '. Triangulate action (once per turn, from round 2): 3VP, ' +
      '6VP or 10VP for 1, 2 or 3+ triangulated objectives. End of battle: 10VP for holding 4+ objectives.'),
    primary('Surveil the Foe', 'Reconnaissance', 'Disruption',
      'Ending a move on an objective clears the opponent’s operation markers there. 4VP at the end of ' +
      'your turn for surveilling enemy units. From round 2: 4VP for holding ' + NH + ', 4VP for holding ' +
      'more than your opponent, and 5VP if none of their operation markers remain.'),
    primary('Gather Intel', 'Reconnaissance', 'Reconnaissance',
      'Round 1: 6VP for holding a central objective. From round 2: 4VP for holding ' + NH + ', and 7VP ' +
      'per unit completing Extract Intelligence. End of battle: 5VP for 3+ of your operation markers on ' +
      'the table and 5VP for one on the enemy home objective.'),
    primary('Search and Scour', 'Reconnaissance', 'Priority Assets',
      '3VP at the end of your turn for holding a central objective, and 2VP for killing an enemy unit ' +
      'that started in a terrain area. From round 2: 4VP per non-home objective held. End of battle: ' +
      '5VP if no enemy unit is wholly in your territory.'),

    // Priority Assets deck
    primary('Secure Asset', 'Priority Assets', 'Take and Hold',
      'Secure Asset action (once per turn) on a non-home objective: 4VP. 2VP for killing an enemy unit ' +
      'that started on a central objective. From round 2: 4VP for holding ' + NH + ', 4VP for holding 3+.'),
    primary('Vital Link', 'Priority Assets', 'Purge the Foe',
      '2VP at the end of your turn for holding a central objective, +1VP per operation marker on it (from ' +
      'the Maintain Control action). From round 2: 4VP for holding ' + NH + ', +4VP if one is central. ' +
      'End of battle: 10VP for the enemy home objective.'),
    primary('Extract Relic', 'Priority Assets', 'Disruption',
      'Sensor sweep action: 4VP. 3VP for killing an enemy unit that started on an objective, and 4VP when ' +
      'only one enemy operation marker is left and you alone hold its terrain area. From round 2: 4VP for ' +
      'holding ' + NH + '.'),
    primary('Vanguard Operation', 'Priority Assets', 'Reconnaissance',
      'Vanguard Operation action (once per turn) in a terrain area in your opponent’s territory, ' +
      'completing if no enemies are in it: 4VP. 2VP for destroying an enemy unit. From round 2: 4VP for ' +
      'holding ' + NH + '. End of battle: 10VP for the enemy home objective.'),
    primary('Sabotage', 'Priority Assets', 'Priority Assets',
      'Sabotage action on non-home objectives: 3VP per unit that committed sabotage this turn, +2VP for ' +
      'each one in your opponent’s territory. From round 2: 4VP for holding ' + NH + '.')
  ];

  // --- Deployments (same map names as 10e, redrawn for 11e) -------------------------------
  var deployments = [
    ['Tipping Point', 'Stepped zones that bulge toward the centre on opposite sides.'],
    ['Sweeping Engagement', 'Long-edge zones offset from each other, with a step in each zone.'],
    ['Search and Destroy', 'Diagonally opposite table quarters, with a circle cut out around the centre.'],
    ['Hammer and Anvil', 'Deployment zones are deep strips along the two short table edges.'],
    ['Dawn of War', 'Deployment zones are strips along the two long table edges.'],
    ['Crucible of Battle', 'Triangular zones in diagonally opposite corners.']
  ].map(function (d) {
    return card('deployment', d[0], d[1] + ' Each map has recommended terrain layouts A-C. See the ' +
      'official card for measurements, home/central/expansion objectives, and territories.');
  });

  // --- Twists (optional step when setting up the mission) ----------------------------
  var twists = [
    ['Nowhere to Hide', 'Terrain features lose the Solid rule, so models can see through any gap.'],
    ['Mirrored World', 'Both players swap to the same mirror primary (Battlefield Dominance, Meatgrinder, ' +
      'Outmanoeuvre, Gather Intel or Sabotage), either agreed or rolled on a D6.'],
    ['Scrambled Communications', 'The players swap Primary Mission cards.'],
    ['Martial Pride', 'BATTLELINE units can start an action after advancing, and can shoot after starting one.'],
    ['Ruinscape', 'Units have the MOBILE keyword while making normal or advance moves.'],
    ['Night Fighting', 'Units are not visible to enemies more than 18" away, and [INDIRECT FIRE] can’t ' +
      'target them from beyond 18".']
  ].map(function (t) { return card('twist', t[0], t[1]); });

  // --- Secondary missions (identical 18-card deck per player) -------------------------------
  // `fixedEligible` = the card has the Fixed symbol (Fixed play uses two such cards,
  // each capped at 20VP for the game). Secondary VP is capped at 45 for the game and
  // 15 per battle round.
  function sec(name, summary, fixed) {
    return card('secondary', name, summary, {
      tactical: true, fixedEligible: !!fixed, fixed: !!fixed, scoring: { when: 'end' },
      effects: [{ kind: 'score', phase: 'end', appliesTo: 'secondary' }]
    });
  }
  var secondaries = [
    sec('A Grievous Blow', '4VP Fixed or 5VP Tactical per enemy unit with a starting strength of 13+ ' +
      'destroyed (max 5VP a turn). You can redraw it if there are none.', true),
    sec('Assassination', 'Fixed: 3VP per enemy CHARACTER model destroyed, +1VP if it had 4+ Wounds. ' +
      'Tactical: 5VP if an enemy CHARACTER died this turn or none are left.', true),
    sec('Bring It Down', '4VP Fixed or 5VP Tactical per enemy model with 10+ Wounds destroyed (max 5VP ' +
      'a turn). You can redraw it if there are none.', true),
    sec('Engage on All Fronts', 'Presence (units wholly in a quarter, not within 6" of the centre) in 3 ' +
      'quarters: 2VP Fixed or 3VP Tactical. In 4 quarters: 4VP Fixed or 5VP Tactical.', true),
    sec('No Prisoners', '2VP per enemy unit destroyed this turn (max 5VP).'),
    sec('Overwhelming Force', '3VP per enemy unit destroyed that started the turn on an objective (max 5VP).'),
    sec('Plunder', 'Once-per-turn action in a terrain area outside your territory: 5VP. You can redraw ' +
      'it while Cleanse is active.'),
    sec('Display of Might', 'More of your units than the enemy’s wholly in No Man’s Land: 2VP at the end ' +
      'of your turn, 5VP at the end of your opponent’s turn.'),
    sec('Outflank', 'A unit within 6" of a table edge outside your territory: 3VP. Units near opposite ' +
      'edges (at least one outside your territory): 5VP.'),
    sec('Beacon', 'Pick a beacon unit when drawn. At the end of your opponent’s turn: 3VP if it is ' +
      'outside your deployment zone, 5VP if it is outside your territory.'),
    sec('Cleanse', 'Action on non-home objectives you then control: 2VP for one, 5VP for two or more. You ' +
      'can redraw it while Plunder is active.'),
    sec('Defend Stronghold', 'From round 2, hold your home objective at the end of your opponent’s turn ' +
      'for 3VP, +2VP if no enemies are in your deployment zone.'),
    sec('Secure No Man’s Land', 'Hold 2+ No Man’s Land objectives (not home objectives): 5VP.'),
    sec('Forward Position', 'Hold the enemy home objective and/or every expansion objective: 5VP. You ' +
      'can redraw it in round 1.'),
    sec('Centre Ground', 'Your unit within 3" of the centre: 3VP if no enemies are within 3", 5VP if ' +
      'none are within 6".'),
    sec('A Tempting Target', 'Your opponent picks a No Man’s Land objective. Hold it at the end of your ' +
      'turn: 5VP.'),
    sec('Behind Enemy Lines', '3VP per unit wholly inside the enemy deployment zone (max 5VP). You can ' +
      'redraw it in round 1.'),
    sec('Burden of Trust', 'Assign guard units to objectives. At the end of your opponent’s turn, 2VP per ' +
      'objective still guarded (max 5VP).')
  ];

  Pal.rulesdb.register(dispositions.concat(primaries, deployments, twists, secondaries));
})(window.Pal);
