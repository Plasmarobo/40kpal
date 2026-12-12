/* data/11e/seasons.js — 11th-edition matched-play seasons. SAFE seed: names, dates,
   and VP limits are facts; summaries are original-worded; effects are
   machine-readable timing rules. Each season's cards live in its own file
   (chapter-approved-2026-27.js). As of 2026-12 Wahapedia lists only this one 11e
   matched-play deck. Dominatus is a campaign system and Crucible of Champions is a
   character builder, so neither registers here. */
(function (Pal) {
  'use strict';
  Pal.rulesdb.register([
    {
      type: 'season', id: 'chapter-approved-2026-27', name: 'Chapter Approved 2026–27',
      edition: '11e', released: '2026-06', deck: 'chapter-approved-2026-27', isDefault: true, order: 1,
      summary: 'Mission Deck 2026-27, the 11th-edition launch deck. Instead of drawing a shared primary, ' +
        'each army declares a Force Disposition, and the matrix of both Dispositions gives each side its ' +
        'own Primary Mission (25 missions, two copies of each card). Optional Twist; six deployments with ' +
        'layouts A-C. Each player has an identical 18-card secondary deck, played as two Fixed cards (max ' +
        '20VP each) or drawn Tactically. Primary and secondary are each capped at 45VP for the game and ' +
        '15VP per battle round, plus 10VP for a Battle Ready army.',
      text: null,
      effects: [
        { kind: 'score', phase: 'command', appliesTo: 'primary', cap: 15, capPer: 'battle-round' },
        { kind: 'score', phase: 'end', appliesTo: 'secondary', cap: 15, capPer: 'battle-round' },
        { kind: 'vpCap', primary: 45, secondary: 45, battleReady: 10, perFixedSecondary: 20 }
      ]
    }
  ]);
})(window.Pal);
