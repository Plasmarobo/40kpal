/* data/10e/chapter-approved-2025-26.js — the Chapter Approved 2025-26 mission deck,
   10e's last matched-play season. SAFE seed: card names, VP values, and the
   tournament pool are facts; summaries are short, original-worded memory joggers.
   Official card text stays null (add it locally in Play Mode). Card list checked
   against Wahapedia's Chapter Approved 2025-26 page on 2026-12-05.

   This deck adds two things earlier seasons don't have:
     - Mission parameters: Incursion and Strike Force share the standard primaries
       and deployment names (each size has its own maps), and Asymmetric War has its
       own primaries and deployments with separate Attacker and Defender roles. Entries
       carry `mode: 'standard' | 'asymmetric-war'`.
     - Challenger cards: the player who is behind draws one. Each card can be played
       as a 0CP Stratagem or kept as a small Challenger mission.
   Mission rules are now called Twists, so they register as `twist` like earlier
   seasons' mission rules.

   Ids carry a `ca25-` prefix (see the note in leviathan.js). */
(function (Pal) {
  'use strict';
  var SEASON = 'chapter-approved-2025-26', ED = '10e', PFX = 'ca25-';
  Pal.rulesdb.seedDate('2026-12-05');   // date this file was checked against Wahapedia

  function card(type, name, summary, extra) {
    return Object.assign({
      type: type, id: PFX + Pal.util.slug(name), name: name, edition: ED,
      season: SEASON, seed: true, text: null, summary: summary
    }, extra || {});
  }

  // --- Primary missions ---------------------------------------------------------
  // From round 2, the player whose turn it is scores at the end of their Command
  // phase. In round 5 the player going second scores at the end of their turn instead.
  function primary(name, summary, scoring, mode) {
    var sc = Object.assign({ when: 'command', fromRound: 2, lastTurnAt: 'end' }, scoring || {});
    return card('primary', name, summary, {
      mode: mode || 'standard', scoring: sc,
      effects: [{ kind: 'score', phase: sc.when, appliesTo: 'primary' }]
    });
  }
  var primaries = [
    primary('Take and Hold', '5VP per objective you control (max 15VP a turn).', { perTurnCap: 15 }),
    primary('Linchpin',
      'If you don’t hold your home objective, score 3VP per objective you control. If you do, score ' +
      '3VP for it plus 5VP for each other objective (max 15VP a turn).', { perTurnCap: 15 }),
    primary('Burden of Trust',
      'Score 4VP per objective you control outside your deployment zone. At the end of your Command ' +
      'phase, assign a guard unit to each objective you hold. At the end of your opponent’s turn, ' +
      'score 2VP for each guard (not Battle-shocked) still on an objective you control.'),
    primary('Terraform',
      'Terraform action on objectives outside your zone, completing at the end of the turn. It ' +
      'flips objectives your opponent terraformed. Score 4VP per objective you control (max 12VP a ' +
      'turn), and at the end of every turn each player scores 1VP per objective they have terraformed.',
      { perTurnCap: 12 }),
    primary('Purge the Foe',
      'At the end of every battle round: 4VP if you destroyed 1+ enemy units, and from round 2 ' +
      'another 4VP if you destroyed more units than you lost. From round 2, in your Command phase: ' +
      '4VP for holding 1+ objectives, +4VP for holding more than your opponent.'),
    primary('Scorched Earth',
      'Burn action (your Shooting phase, from round 2) on an objective you control outside your ' +
      'zone. If you still hold it at the end of your opponent’s next turn, it is removed and you ' +
      'score 5VP (No Man’s Land) or 10VP (enemy deployment zone). Also score 5VP per objective you ' +
      'control in your Command phase (max 10VP a turn).', { perTurnCap: 10 }),
    primary('Unexploded Ordnance',
      'The No Man’s Land objectives are Hazards. An action lets a unit holding one move it up to ' +
      '6". From round 2, at the end of each turn the active player scores per Hazard 2VP within ' +
      '12" of the enemy deployment zone, 5VP within 6", or 8VP inside it.', { when: 'end' }),
    primary('Hidden Supplies',
      'Place one extra No Man’s Land objective: move the central objective 6" toward a corner, then ' +
      'place the new one 6" from the centre toward the opposite corner. Score 5VP for holding one ' +
      'objective outside your zone, +5VP for holding two, and +5VP for holding more objectives than ' +
      'your opponent.'),
    primary('The Ritual',
      'The Ritual action raises a new No Man’s Land objective next to your unit (exactly 12" from ' +
      'another No Man’s Land objective, more than 6" from the rest). Score 5VP per No Man’s Land ' +
      'objective you control (max 15VP a turn).', { perTurnCap: 15 }),
    primary('Supply Drop',
      'Randomly mark two No Man’s Land objectives away from the centre as Alpha and Omega. Alpha is ' +
      'removed at the start of round 4 and Omega at the start of round 5. Score per No Man’s Land ' +
      'objective you control: 5VP in rounds 2-3, 8VP in round 4, and 15VP in round 5.'),

    // Asymmetric War: the Defender digs in, the Attacker assaults.
    primary('Syphoned Power',
      'The Defender starts with 50VP. From round 2, the Attacker’s action syphons objectives they ' +
      'hold, moving VP from the Defender to the Attacker: 2VP in the Attacker’s zone, 3VP in No ' +
      'Man’s Land, 5VP in the Defender’s zone (max 15VP a turn).', { when: 'any' }, 'asymmetric-war'),
    primary('Establish Control',
      'If you don’t hold all your home objectives, score 3VP per objective you control. If you do, ' +
      'score 3VP for each home objective plus 5VP for each other objective (max 15VP a turn).',
      { perTurnCap: 15 }, 'asymmetric-war'),
    primary('Uneven Ground',
      'Score 2VP per objective you control in your zone, 4VP in No Man’s Land, and 6VP in the enemy ' +
      'zone (max 15VP a turn).', { perTurnCap: 15 }, 'asymmetric-war'),
    primary('Denied Resources',
      'Defender: pick an objective at the start of each turn. If you still hold it at the end of the ' +
      'opponent’s next turn it is removed: 7VP in your zone, 10VP in No Man’s Land, 16VP in the ' +
      'enemy zone. Attacker: in your Command phase score 3VP, 5VP or 8VP per objective held in your ' +
      'zone, No Man’s Land, or the enemy zone (max 15VP a turn).', null, 'asymmetric-war'),
    primary('Hold Out', '5VP per objective you control (max 15VP a turn).', { perTurnCap: 15 }, 'asymmetric-war')
  ];

  // --- Deployments ----------------------------------------------------------------
  var MAP = ' See the official card for exact measurements and objective positions.';
  var deployments = [
    ['Tipping Point', 'Stepped zones that bulge toward the centre on opposite sides.'],
    ['Sweeping Engagement', 'Long-edge zones offset from each other, with a step in each zone.'],
    ['Search and Destroy', 'Diagonally opposite table quarters, with a circle cut out around the centre.'],
    ['Hammer and Anvil', 'Deployment zones are deep strips along the two short table edges.'],
    ['Dawn of War', 'Deployment zones are strips along the two long table edges.'],
    ['Crucible of Battle', 'Triangular zones in diagonally opposite corners.']
  ].map(function (d) {
    return card('deployment', d[0], d[1] + ' Incursion and Strike Force each have their own version.' + MAP,
      { mode: 'standard', sizes: ['incursion', 'strike-force'] });
  }).concat([
    ['Tip of the Spear', 'Asymmetric War map: the Attacker drives into a narrow Defender position.'],
    ['Pincer Attack', 'Asymmetric War map: the Attacker comes at the Defender from two sides.'],
    ['Last Stand', 'Asymmetric War map: the Defender holds a heavily fortified pocket, with sparse terrain elsewhere.'],
    ['Defensive Line', 'Asymmetric War map: the Defender holds a fortified line across the diagonal of the table.'],
    ['Breakout', 'Asymmetric War map: the Defender starts in a fortified position and fights its way out.']
  ].map(function (d) {
    return card('deployment', d[0], d[1] + MAP, { mode: 'asymmetric-war' });
  }));

  // --- Twists (this deck's mission rules) ----------------------------------------------
  var twists = [
    ['Martial Pride', 'Non-VEHICLE BATTLELINE units can Advance and still start an Action, and can ' +
      'shoot after starting one.'],
    ['Ruinscape', 'Normal and Advance moves can pass horizontally through terrain features.'],
    ['Night Fighting', 'A unit can only be targeted by ranged attacks from within 18".'],
    ['High Octane', 'Advancing adds a flat 6" to Move instead of rolling.'],
    ['Rapid Escalation', 'In round 1, units can arrive from Strategic Reserves wholly within 6" of any ' +
      'edge (not in the enemy zone, not via Deep Strike), up to 200 pts in Incursion or 400 pts otherwise.'],
    ['Bloodlust', 'Units can declare a charge against enemies within 18", and Charge rolls use 3D6.'],
    ['Adapt or Die', 'Fixed: once per battle, swap one of your secondaries for another Fixed card at ' +
      'the end of your turn. Tactical: twice per battle, draw an extra card and shuffle one of the two back.'],
    ['Lords of War', 'Non-VEHICLE WARLORD models get +3 Attacks on every weapon.'],
    ['Point Blank', 'Ranged weapons (except Blast) gain [PISTOL].']
  ].map(function (t) { return card('twist', t[0], t[1]); });

  // --- Secondary missions -----------------------------------------------------------
  // `fixedEligible` = the card has the Fixed Mission symbol. No Prisoners carries the
  // symbol but can't be taken as Fixed in tournament play (`tournamentFixed: false`).
  function sec(name, summary, fixed, extra) {
    return card('secondary', name, summary, Object.assign({
      tactical: true, fixedEligible: !!fixed, scoring: { when: 'end' },
      effects: [{ kind: 'score', phase: 'end', appliesTo: 'secondary' }]
    }, extra || {}));
  }
  var secondaries = [
    sec('Behind Enemy Lines', 'Units (not AIRCRAFT or Battle-shocked) wholly inside the enemy ' +
      'deployment zone: 3VP for one, 4VP for two or more. You can redraw it in round 1.', true),
    sec('Storm Hostile Objective', '4VP for taking an objective your opponent held at the start of the ' +
      'turn (from round 2, also for taking a new one when they held none). You can redraw it in round 1.', true),
    sec('Engage on All Fronts', 'Have a presence (units not AIRCRAFT or Battle-shocked, wholly in a ' +
      'quarter and more than 6" from the centre) in 2, 3 or 4 table quarters: 1VP, 2VP or 4VP.', true),
    sec('Establish Locus', 'Action with one unit: 2VP if it ends within 6" of the centre, or 4VP ' +
      'inside the enemy deployment zone.', true),
    sec('Cleanse', 'Action on objectives you control outside your zone, completing at the end of ' +
      'your turn. 1 cleansed = 2VP; 2+ = 4VP Fixed or 5VP Tactical.', true),
    sec('Assassination', 'Fixed: 4VP per enemy CHARACTER model destroyed with 4+ Wounds, 3VP for ' +
      'one with less. Tactical: 5VP if an enemy CHARACTER died this turn or none are left.', true),
    sec('No Prisoners', '2VP per enemy unit destroyed (max 5VP). Fixed only counts Bodyguard and ' +
      'non-CHARACTER units, and it can’t be taken as Fixed in tournament play.', true, { tournamentFixed: false }),
    sec('Cull the Horde', 'Enemy INFANTRY units with a Starting Strength of 13+ (Attached units ' +
      'count): Fixed scores 5VP for each one destroyed; Tactical scores 5VP if one died this turn.', true),
    sec('Bring It Down', 'Fixed: 2VP per enemy MONSTER or VEHICLE unit destroyed, +2VP if its total ' +
      'starting Wounds was 15+, and +2VP more for 20+. Tactical: 4VP if one died this turn.', true),
    sec('Defend Stronghold', 'From round 2, hold an objective in your deployment zone at the end of ' +
      'your opponent’s turn: 3VP.'),
    sec('Marked for Death', 'Your opponent picks 3 Alpha targets and you pick 1 Gamma target. Score 5VP ' +
      'at the end of a turn in which an Alpha target dies, or 2VP if only the Gamma target died.'),
    sec('Secure No Man’s Land', 'Hold one No Man’s Land objective for 2VP, or two or more for 5VP.'),
    sec('Sabotage', 'Action with a unit in terrain outside your zone, completing at the end of your ' +
      'opponent’s next turn: 3VP, or 6VP if the unit is in the enemy deployment zone.'),
    sec('Area Denial', 'Your unit within 3" of the centre: 2VP if no enemies are within 3" of it, ' +
      '5VP if none are within 6".'),
    sec('Recover Assets', 'Action with 2+ units, each in a different area (your zone, No Man’s Land, ' +
      'enemy zone): 3VP for two, 5VP for three. You can redraw it in Incursion.'),
    sec('A Tempting Target', 'Your opponent picks a No Man’s Land objective. Hold it at the end of ' +
      'either player’s turn: 5VP.'),
    sec('Extend Battle Lines', 'Hold objectives in both your deployment zone and No Man’s Land for 4VP, ' +
      'or one in No Man’s Land only for 2VP.'),
    sec('Overwhelming Force', '3VP per enemy unit destroyed that started the turn on an objective ' +
      '(max 5VP). Leader and Bodyguard units count separately.'),
    sec('Display of Might', 'More of your units than your opponent’s wholly within No Man’s Land: 4VP. ' +
      'Redraw if drawn in round 1.')
  ];

  // --- Challenger cards (Stratagem OR mission; drawn by the player who is behind) -------
  function challenger(strat, stratSummary, mission, missionSummary) {
    return card('challenger', strat + ' / ' + mission,
      'Stratagem (0CP) ' + strat + ': ' + stratSummary + ' OR mission ' + mission + ': ' + missionSummary,
      { stratagem: strat, mission: mission, vp: 3 });
  }
  var challengers = [
    challenger('Burst of Speed', 'at the end of your Shooting phase, a unit that hasn’t moved this phase can make a D6" Normal move.',
      'Focused Effort', '3VP if two or more of your units hit and wounded the same enemy unit this turn.'),
    challenger('Opportunistic Strike', 'roll six D6 against an enemy unit within 6" that isn’t in Engagement Range of you; 1 mortal wound per 4+.',
      'Sow Chaos', '3VP if models from two or more different enemy units were destroyed this turn.'),
    challenger('Force a Breach', 'a unit can move horizontally through models and terrain this phase.',
      'Secure Extraction Zone', 'action (completes immediately) with a unit outside your zone and wholly within 9" of a table edge: 3VP.'),
    challenger('Great Haste', 'a unit adds D6" to its Move this phase.',
      'Over the Line', '3VP if a unit (not AIRCRAFT or Battle-shocked) is in the enemy deployment zone.'),
    challenger('Pivotal Moment', 'a unit can shoot and charge after Advancing or Falling Back this turn.',
      'Attrition', '3VP if you destroyed an enemy unit this turn.'),
    challenger('Renewed Focus', 'a unit re-rolls Hit rolls of 1 and Wound rolls of 1 this phase.',
      'Establish Comms', 'action (completes immediately) with a unit more than 15" from all your other units: 3VP.'),
    challenger('Harboured Power', 'a unit’s weapons gain [HAZARDOUS] plus your choice of [LETHAL HITS] or [SUSTAINED HITS 1] this phase.',
      'Dug In', '1VP per objective you control (max 3VP).'),
    challenger('All In', 'a unit’s Pile-in and Consolidation moves go up to 6" and don’t have to end closer to the nearest enemy.',
      'Self Preservation', 'action with a unit that ends your turn more than 18" from every enemy unit: 3VP.'),
    challenger('Strategic Retreat', 'remove a unit from the table into Strategic Reserves.',
      'Zone Defence', '1VP per area you occupy (your zone, within 6" of the centre, No Man’s Land, enemy zone), one unit per area, max 3VP.')
  ];

  // --- Tournament mission pool (Chapter Approved Tournament Companion, A-T) -----------
  // This pool fixes only the primary and the deployment (no twist).
  function pool(letter, prim, dep, layouts) {
    return {
      type: 'tournament', id: PFX + 'mission-' + letter.toLowerCase(), name: 'Mission ' + letter,
      edition: ED, season: SEASON, seed: true, text: null, letter: letter,
      primary: PFX + Pal.util.slug(prim), twist: null, deployment: PFX + Pal.util.slug(dep),
      layouts: layouts,
      summary: prim + ' · ' + dep + ' (terrain layouts ' + layouts.join(', ') + ')'
    };
  }
  var TP = [1, 2, 4, 6, 7, 8], HA = [1, 7, 8], SD = [1, 2, 3, 4, 6], CB = [1, 2, 4, 6, 8], SE = [3, 5], DW = [5];
  var tournament = [
    pool('A', 'Take and Hold', 'Tipping Point', TP),
    pool('B', 'Supply Drop', 'Tipping Point', TP),
    pool('C', 'Linchpin', 'Tipping Point', TP),
    pool('D', 'Scorched Earth', 'Tipping Point', TP),
    pool('E', 'Take and Hold', 'Hammer and Anvil', HA),
    pool('F', 'Hidden Supplies', 'Hammer and Anvil', HA),
    pool('G', 'Purge the Foe', 'Hammer and Anvil', HA),
    pool('H', 'Supply Drop', 'Hammer and Anvil', HA),
    pool('I', 'Hidden Supplies', 'Search and Destroy', SD),
    pool('J', 'Linchpin', 'Search and Destroy', SD),
    pool('K', 'Scorched Earth', 'Search and Destroy', SD),
    pool('L', 'Take and Hold', 'Search and Destroy', SD),
    pool('M', 'Purge the Foe', 'Crucible of Battle', CB),
    pool('N', 'Hidden Supplies', 'Crucible of Battle', CB),
    pool('O', 'Terraform', 'Crucible of Battle', CB),
    pool('P', 'Scorched Earth', 'Crucible of Battle', CB),
    pool('Q', 'Supply Drop', 'Sweeping Engagement', SE),
    pool('R', 'Terraform', 'Sweeping Engagement', SE),
    pool('S', 'Linchpin', 'Dawn of War', DW),
    pool('T', 'Purge the Foe', 'Dawn of War', DW)
  ];

  Pal.rulesdb.register(primaries.concat(deployments, twists, secondaries, challengers, tournament));
})(window.Pal);
