/* data/extras.js — the homebrew tracks the user runs (Misery / Horde mode, Challenger
   cards, Secret Objectives). They carry no `edition` or `season`: they are house rules
   layered on top of whichever edition is active, not tied to 10e specifically. Each
   season's official mission rules, gambits, Secret Missions and Challenger cards live
   in that season's own file (leviathan.js, pariah-nexus.js, ...).

   The homebrew tracks ship as empty-but-typed placeholders: structure only, so the
   Play tab can list and edit them, with the actual wording added locally. Replace or
   extend these freely — they are intentionally minimal and flagged seed:true. */
(function (Pal) {
  'use strict';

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

  Pal.rulesdb.register(misery.concat(challenger).concat(secret));
})(window.Pal);
