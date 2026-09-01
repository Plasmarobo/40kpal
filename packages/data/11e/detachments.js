/* data/detachments.js — ONE illustrative detachment entry for 11e's Detachment Point
   system (a list can now combine several detachments; each costs 1-3 DP out of the
   pool set by game size — see the `detachmentPoints` effect on the 11e edition entry
   in data/11e/editions.js). This validates the schema; the ~70 real, per-faction
   detachments GW shipped at launch are a later milestone. SAFE seed (no GW text). */
(function (Pal) {
  'use strict';
  Pal.rulesdb.register([
    {
      type: 'detachment', id: 'example-detachment-11e', name: 'Example Detachment (schema demo)',
      edition: '11e', seed: true, text: null, cost: 1,
      summary: 'Demonstrates the 11e detachment shape: a Detachment Point cost, plus the same ' +
        'effect kinds as 10e (grant a token resource to a keyword subset; a conditional stat ' +
        'modifier). Replace with real per-faction detachment data later.',
      effects: [
        { kind: 'grantResource', toKeyword: 'Infantry',
          resource: { id: 'cmd-token', name: 'Command Token', per: 'unit', base: 1 } },
        { kind: 'modifyStat', toKeyword: 'Adeptus Astartes', stat: 'WS', op: '+', value: 1,
          when: 'while the unit is below Starting Strength' }
      ]
    }
  ]);
})(window.Pal);
