/* data/missions.js — Force Dispositions + the 11e primary mission matrix. SAFE seed:
   names and the disposition/vsDisposition pairing are facts (verified against the
   published mission matrix); summaries are short, original-worded memory joggers —
   full official text stays null (add it locally in Play Mode). Entries are flagged
   seed:true so they are easy to spot, verify, and extend against the current pack.

   11e replaced the old "draw a shared primary" deck with a matrix: each army picks
   one of five Force Dispositions, and the pairing of both players' Dispositions
   looks up each side's Primary Mission (so the two sides can be playing different
   missions in the same game). `disposition` is the mission's own deck (my army's
   choice); `vsDisposition` is the opponent's Disposition it's played against. */
(function (Pal) {
  'use strict';

  // --- Force Dispositions (chosen once per army before the game) ---
  var dispositions = [
    { name: 'Take and Hold', summary: 'Board control: claim objectives and hold ground across the table.' },
    { name: 'Purge the Foe', summary: 'Attrition: hunt down and destroy enemy units wherever they stand.' },
    { name: 'Disruption', summary: 'Infiltration: push fast, resilient units into the enemy’s own territory to act.' },
    { name: 'Reconnaissance', summary: 'Mobility and reach: contest ground across the whole table rather than a fixed line.' },
    { name: 'Priority Assets', summary: 'Objective actions: perform actions at key locations while still holding ground.' }
  ].map(function (d) {
    return {
      // 11e-prefixed: `id` is only unique *within a type*, and disposition/primary/
      // secondary names are exactly the kind of thing GW reuses across editions
      // (e.g. "Cleanse", "Behind Enemy Lines" both existed in 10e) — an unprefixed
      // id here would silently collide with (and lose to) the already-registered
      // 10e entry of the same name, since register() no-ops on an existing id.
      type: 'disposition', id: 'e11-' + Pal.util.slug(d.name), name: d.name, edition: '11e',
      season: 'chapter-approved-2026-27', seed: true, text: null, summary: d.summary
    };
  });

  // --- Primary missions: the 5x5 Force Disposition matrix (25 named missions) ---
  function primary(name, disposition, vsDisposition, summary) {
    return {
      type: 'primary', id: 'e11-' + Pal.util.slug(name), name: name, edition: '11e',
      season: 'chapter-approved-2026-27', seed: true, text: null,
      disposition: Pal.util.slug(disposition), vsDisposition: Pal.util.slug(vsDisposition),
      summary: disposition + ' vs ' + vsDisposition + ' — ' + summary,
      scoring: { when: 'command', fromRound: 2 },
      effects: [{ kind: 'score', phase: 'command', appliesTo: 'primary' }]
    };
  }

  var GENERIC = 'see the official card for the exact objectives and scoring.';

  var primaries = [
    // Take and Hold deck
    primary('Battlefield Dominance', 'Take and Hold', 'Take and Hold', 'mirror match — both sides dig in for the same ground; ' + GENERIC),
    primary('Determined Acquisition', 'Take and Hold', 'Disruption', 'hold ground against an infiltrator; ' + GENERIC),
    primary('Immovable Object', 'Take and Hold', 'Purge the Foe', 'dig in and don’t give an inch to an army built to kill; ' + GENERIC),
    primary('Inescapable Dominion', 'Take and Hold', 'Priority Assets', 'hold ground while the foe runs actions around you; ' + GENERIC),
    primary('Purge and Secure', 'Take and Hold', 'Reconnaissance', 'hold the table against a fast, spread-out foe; ' + GENERIC),

    // Purge the Foe deck
    primary('Unstoppable Force', 'Purge the Foe', 'Take and Hold', 'break a dug-in defender by destroying it; ' + GENERIC),
    primary('Punishment', 'Purge the Foe', 'Disruption', 'punish an infiltrator for overextending; ' + GENERIC),
    primary('Meatgrinder', 'Purge the Foe', 'Purge the Foe', 'mirror match — whoever kills more, faster, wins the primary; ' + GENERIC),
    primary('Destroyer’s Wrath', 'Purge the Foe', 'Priority Assets', 'race to destroy units before objective actions complete; ' + GENERIC),
    primary('Consecrate', 'Purge the Foe', 'Reconnaissance', 'hunt down a spread-out, mobile foe; ' + GENERIC),

    // Disruption deck
    primary('Death Trap', 'Disruption', 'Take and Hold', 'slip past a dug-in line to act behind it; ' + GENERIC),
    primary('Outmanoeuvre', 'Disruption', 'Disruption', 'mirror match — both sides race for the same actions; ' + GENERIC),
    primary('Delaying Action', 'Disruption', 'Purge the Foe', 'stay alive and finish the job while being hunted; ' + GENERIC),
    primary('Locate and Deny', 'Disruption', 'Priority Assets', 'beat the foe to the actions that matter; ' + GENERIC),
    primary('Smoke and Mirrors', 'Disruption', 'Reconnaissance', 'out-manoeuvre a foe built for reach and mobility; ' + GENERIC),

    // Reconnaissance deck
    primary('Reconnaissance Sweep', 'Reconnaissance', 'Take and Hold', 'range across the table against a dug-in defender; ' + GENERIC),
    primary('Surveil the Foe', 'Reconnaissance', 'Disruption', 'contest ground against a foe slipping through it; ' + GENERIC),
    primary('Triangulation', 'Reconnaissance', 'Purge the Foe', 'stay spread out and mobile against a killing spree; ' + GENERIC),
    primary('Search and Scour', 'Reconnaissance', 'Priority Assets', 'range across the table while the foe runs objective actions; ' + GENERIC),
    primary('Gather Intel', 'Reconnaissance', 'Reconnaissance', 'mirror match — both sides spread out for reach and contest; ' + GENERIC),

    // Priority Assets deck
    primary('Secure Asset', 'Priority Assets', 'Take and Hold', 'run objective actions against a dug-in defender; ' + GENERIC),
    primary('Extract Relic', 'Priority Assets', 'Disruption', 'complete an extraction action while being infiltrated; ' + GENERIC),
    primary('Vital Link', 'Priority Assets', 'Purge the Foe',
      'you score for controlling central objectives plus placing Operation Markers on them; the ' +
      'Purge the Foe player instead scores for destroying units each turn, with a bonus for out-' +
      'killing their own total from the round before; ' + GENERIC),
    primary('Sabotage', 'Priority Assets', 'Priority Assets', 'mirror match — both sides race to complete the same actions; ' + GENERIC),
    primary('Vanguard Operation', 'Priority Assets', 'Reconnaissance', 'run objective actions against a fast, spread-out foe; ' + GENERIC)
  ];

  Pal.rulesdb.register(dispositions.concat(primaries));
})(window.Pal);
