/* data/seasons.js — tournament/mission seasons. SAFE seed: names + original-worded
   summaries + machine-readable timing effects. No official card text. */
(function (Pal) {
  'use strict';
  Pal.rulesdb.register([
    {
      type: 'season', id: 'leviathan', name: 'Leviathan', edition: '10e',
      released: '2023-06', deck: 'leviathan',
      summary: 'First 10th-edition matched-play season. Fixed or Tactical secondaries; ' +
        'primaries scored from the second battle round.',
      text: null,
      effects: [
        // Reserves (incl. Deep Strike) can't arrive on the first battle round.
        { kind: 'reserves', arriveFromTurn: 2, mustArriveByTurn: 3, destroyIfNot: true },
        // Primary scored in the Command phase from round 2; secondaries at end of turn.
        { kind: 'score', phase: 'command', appliesTo: 'primary' },
        { kind: 'score', phase: 'end', appliesTo: 'secondary' }
      ]
    },
    {
      type: 'season', id: 'pariah-nexus', name: 'Pariah Nexus', edition: '10e',
      released: '2024-02', deck: 'pariah-nexus', isDefault: false,
      summary: 'Current matched-play season. Roll a primary mission, a deployment, and a ' +
        'mission rule each game; Fixed or Tactical secondaries with Gambit cards from round 4.',
      text: null,
      effects: [
        { kind: 'reserves', arriveFromTurn: 2, mustArriveByTurn: 3, destroyIfNot: true },
        { kind: 'score', phase: 'command', appliesTo: 'primary' },
        { kind: 'score', phase: 'end', appliesTo: 'secondary' }
      ]
    }
  ]);
})(window.Pal);
