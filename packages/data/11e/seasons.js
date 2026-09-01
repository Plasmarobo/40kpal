/* data/seasons.js — tournament/mission seasons. SAFE seed: names + original-worded
   summaries + machine-readable timing effects. No official card text. */
(function (Pal) {
  'use strict';
  Pal.rulesdb.register([
    {
      type: 'season', id: 'chapter-approved-2026-27', name: 'Chapter Approved 2026–27',
      edition: '11e', released: '2026-06', deck: 'chapter-approved-2026-27', isDefault: true,
      summary: 'Launch mission deck for 11th edition. Instead of drawing a shared primary, each ' +
        'army declares a Force Disposition; the matrix of both players’ Dispositions produces ' +
        '(often different) Primary Missions for each side. 30 Primary Mission cards, plus 18 ' +
        'Attacker and 18 Defender Secondary Mission cards. Secondaries are no longer mandatory to ' +
        'score, you draw a replacement even with a full hand, and no more than 15 secondary VP ' +
        'may be scored in a single turn.',
      text: null,
      effects: [
        { kind: 'score', phase: 'command', appliesTo: 'primary' },
        { kind: 'score', phase: 'end', appliesTo: 'secondary', cap: 15 }
      ]
    }
  ]);
})(window.Pal);
