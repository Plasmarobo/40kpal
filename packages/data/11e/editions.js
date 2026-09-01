/* data/editions.js — game editions (versioning anchors). SAFE seed: facts only. */
(function (Pal) {
  'use strict';
  Pal.rulesdb.register([
    {
      type: 'edition', id: '11e', name: 'Warhammer 40,000 — 11th Edition',
      released: '2026-06', isDefault: true,
      summary: 'Eleventh edition core rules. Detachments are now drawn from a shared pool of ' +
        'Detachment Points (2 DP in a 1,000-point game, 3 DP at 2,000, each detachment costing ' +
        '1-3 DP), so a list can combine several detachments instead of picking exactly one. ' +
        'Missions are no longer drawn independently: each army declares a Force Disposition, ' +
        'and the pairing of both players’ Dispositions determines each side’s Primary Mission ' +
        '(see the season’s mission matrix below).',
      effects: [
        { kind: 'detachmentPoints', pointsAt1000: 2, pointsAt2000: 3, perDetachmentMin: 1, perDetachmentMax: 3 }
      ]
    }
    // 10th edition stays registered in data/10e/ for anyone still tracking it.
  ]);
})(window.Pal);
