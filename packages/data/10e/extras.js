/* data/extras.js — twists (mission rules) and gambit cards for 10e's Pariah Nexus
   season, plus the homebrew tracks the user runs (Misery / Horde mode, Challenger
   cards, Secret Objectives). The homebrew tracks carry no `edition` — they are house
   rules layered on top of whichever edition is active, not tied to 10e specifically.

   The homebrew tracks ship as empty-but-typed placeholders: structure only, so the
   Play tab can list and edit them, with the actual wording added locally. Replace or
   extend these freely — they are intentionally minimal and flagged seed:true. */
(function (Pal) {
  'use strict';

  // --- Mission rules / "Twists" rolled each game alongside mission + deployment ---
  function twist(name, summary) {
    return {
      type: 'twist', id: Pal.util.slug(name), name: name, edition: '10e',
      season: 'pariah-nexus', seed: true, text: null, summary: summary
    };
  }
  var twists = [
    twist('Nodes of Power', 'Objectives can be "activated" for extra effect/scoring.'),
    twist('Hidden Supplies', 'Extra one-off supply tokens appear on the battlefield.'),
    twist('Prepared Positions', 'Units gain a benefit while stationary / in cover early on.'),
    twist('Smoke and Mirrors', 'Visibility / targeting is restricted in some way this game.'),
    twist('Chilling Rain', 'A board-wide modifier dampens advances or charges.'),
    twist('Supply Drop', 'A roaming objective / supply point moves or is contested.')
  ];

  // --- Gambit cards (Pariah Nexus: swap to a Gambit from battle round 4) ---
  function gambit(name, summary) {
    return {
      type: 'gambit', id: Pal.util.slug(name), name: name, edition: '10e',
      season: 'pariah-nexus', seed: true, text: null, summary: summary,
      scoring: { when: 'end', fromRound: 5 }
    };
  }
  var gambits = [
    gambit('Hold the Line', 'High-risk end-game gambit: big payoff for holding ground in the final rounds.'),
    gambit('Decisive Push', 'High-risk end-game gambit rewarding an aggressive late push.'),
    gambit('Last Stand', 'High-risk end-game gambit scored on surviving / contesting at game end.')
  ];

  // --- Homebrew: Misery / Horde mode ---
  // A track of escalating "misery" effects for a co-op / horde variant. Original-worded,
  // generic tiers (safe to distribute); swap in your own locally.
  var misery = [{
    type: 'misery', id: 'misery-track', name: 'Misery Track (Horde mode)',
    seed: true, text: null,
    summary: 'Horde-mode escalation track. Raise the level as the game intensifies; each ' +
      'tier applies a stronger effect.',
    tiers: [
      { level: 0, name: 'Calm Before', effect: 'No extra pressure yet \u2014 prepare your lines.' },
      { level: 1, name: 'First Stirrings', effect: 'A small wave arrives from a board edge each round.' },
      { level: 2, name: 'Gathering Swarm', effect: 'Waves grow; a roaming board hazard becomes active.' },
      { level: 3, name: 'Full Onslaught', effect: 'Large waves; the horde begins contesting objectives.' },
      { level: 4, name: 'Overrun', effect: 'Relentless assault; reinforcement timers shorten.' },
      { level: 5, name: 'Last Stand', effect: 'Final surge \u2014 simply surviving is a victory.' }
    ],
    effects: []
  }];

  // --- Homebrew: Challenger cards ---
  var challenger = [{
    type: 'challenger', id: 'challenger-deck', name: 'Challenger Deck',
    seed: true, text: null,
    summary: 'Optional challenge cards drawn for handicap / bonus objectives. ' +
      'Add individual cards locally.'
  }];

  // --- Homebrew: Secret Objectives ---
  var secret = [{
    type: 'secret', id: 'secret-objectives', name: 'Secret Objectives',
    seed: true, text: null,
    summary: 'Hidden per-player objective revealed at game end. Add the pool locally.',
    scoring: { when: 'end', fromRound: 5, hidden: true }
  }];

  Pal.rulesdb.register(
    twists.concat(gambits).concat(misery).concat(challenger).concat(secret)
  );
})(window.Pal);
