/* data/10e/seasons.js — 10th-edition matched-play seasons. SAFE seed: names, dates,
   and VP limits are facts; summaries are original-worded; effects are
   machine-readable timing rules. Each season's cards live in its own file
   (leviathan.js, pariah-nexus.js, chapter-approved-2025-26.js). */
(function (Pal) {
  'use strict';

  // Shared by every 10e season: Reserves can't arrive in round 1 and are destroyed if
  // still off the table after round 3. The primary scores in the Command phase from
  // round 2, secondaries at the end of the turn. VP caps: 50 primary, 40 secondary,
  // 10 for a Battle Ready army.
  function base() {
    return [
      { kind: 'reserves', arriveFromTurn: 2, mustArriveByTurn: 3, destroyIfNot: true },
      { kind: 'score', phase: 'command', appliesTo: 'primary' },
      { kind: 'score', phase: 'end', appliesTo: 'secondary' },
      { kind: 'vpCap', primary: 50, secondary: 40, battleReady: 10 }
    ];
  }

  Pal.rulesdb.register([
    {
      type: 'season', id: 'leviathan', name: 'Leviathan', edition: '10e',
      released: '2023-06', deck: 'leviathan', order: 1,
      summary: 'The 10th-edition launch deck. Draw a primary, a mission rule and a deployment (or use ' +
        'the 15-mission tournament pool). Secondaries are Fixed (two picked cards) or Tactical (draw two ' +
        'each turn). At the end of round 3 each player can swap their primary for a 30VP Gambit.',
      text: null,
      effects: base().concat([
        { kind: 'gambit', chooseAt: 'end-of-round', round: 3, abandonsPrimary: true }
      ])
    },
    {
      type: 'season', id: 'pariah-nexus', name: 'Pariah Nexus', edition: '10e',
      released: '2024-06', deck: 'pariah-nexus', order: 2,
      summary: 'Chapter Approved 2024-25. Draw a primary, a mission rule and a deployment (or use the ' +
        '20-mission tournament pool). Fixed or Tactical secondaries. Gambits are replaced by 20VP Secret ' +
        'Missions: choosing one means no primary VP in round 5 and a 20VP cap on primary.',
      text: null,
      effects: base().concat([
        { kind: 'secretMission', vp: 20, primaryCap: 20, noPrimaryInRound: 5 }
      ])
    },
    {
      type: 'season', id: 'chapter-approved-2025-26', name: 'Chapter Approved 2025–26', edition: '10e',
      released: '2025-06', deck: 'chapter-approved-2025-26', order: 3,
      summary: 'The last 10th-edition deck. Pick a mission parameter (Incursion, Strike Force or ' +
        'Asymmetric War), then draw a primary and deployment for it, with an optional Twist (or use the ' +
        '20-mission tournament pool). Fixed or Tactical secondaries. The player who is behind draws ' +
        'Challenger cards, each usable as a 0CP Stratagem or a 3VP mission.',
      text: null,
      effects: base().concat([
        { kind: 'missionModes', modes: ['incursion', 'strike-force', 'asymmetric-war'] },
        { kind: 'challenger', drawnBy: 'trailing-player' }
      ])
    }
  ]);
})(window.Pal);
