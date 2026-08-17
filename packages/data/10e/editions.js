/* data/editions.js — game editions (versioning anchors). SAFE seed: facts only. */
(function (Pal) {
  'use strict';
  Pal.rulesdb.register([
    {
      type: 'edition', id: '10e', name: 'Warhammer 40,000 — 10th Edition',
      released: '2023-06', isDefault: true,
      summary: 'Tenth edition core rules. Seasons below pick the mission deck and timing rules.'
    }
    // Future editions / a new edition's launch box register here with a new id.
  ]);
})(window.Pal);
