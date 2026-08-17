/* data/detachments.js — ONE illustrative detachment entry that exercises the
   `effects` vocabulary the request calls out: granting a resource to a keyword
   subset, and conditionally modifying a statistic. This validates the schema; the
   real, per-faction detachment data is a later milestone. SAFE seed (no GW text). */
(function (Pal) {
  'use strict';
  Pal.rulesdb.register([
    {
      type: 'detachment', id: 'example-detachment', name: 'Example Detachment (schema demo)',
      edition: '10e', seed: true, text: null,
      summary: 'Demonstrates effect kinds: grant a token resource to a keyword subset, ' +
        'and a conditional stat modifier. Replace with real detachment data later.',
      effects: [
        // Give every unit with this keyword a per-unit token resource pool.
        { kind: 'grantResource', toKeyword: 'Infantry',
          resource: { id: 'cmd-token', name: 'Command Token', per: 'unit', base: 1 } },
        // Conditionally improve a stat for a keyword subset under a stated condition.
        { kind: 'modifyStat', toKeyword: 'Adeptus Astartes', stat: 'WS', op: '+', value: 1,
          when: 'while the unit is below Starting Strength' }
      ]
    }
  ]);
})(window.Pal);
