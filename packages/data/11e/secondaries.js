/* data/secondaries.js — secondary missions. SAFE seed: names are facts; summaries
   are short original-worded joggers; full text null (add officially-worded text
   locally). The Chapter Approved 2026-27 deck splits secondaries into an Attacker
   deck and a Defender deck (18 cards each) rather than 10e's Fixed/Tactical split;
   `role` records which deck a card belongs to. Scoring is no longer mandatory, a
   replacement is drawn each turn even with a full hand, and total secondary VP is
   capped at 15/turn (see the season's `score` effect in data/11e/seasons.js).

   Only the Defender deck's 18 names are verified as of this seed; the Attacker
   deck's 18 names are not yet confirmed — extend this list once verified (e.g. via
   an imported/auto-fetched mechanics pack, see packages/core/remotedb.js). */
(function (Pal) {
  'use strict';

  function sec(name, summary, opts) {
    opts = opts || {};
    return {
      // 11e-prefixed: several of these names (Cleanse, Behind Enemy Lines, ...) also
      // exist in the 10e secondary pool, and register() no-ops on a colliding id
      // rather than merging — see the matching note in data/11e/missions.js.
      type: 'secondary', id: 'e11-' + Pal.util.slug(name), name: name, edition: '11e',
      season: 'chapter-approved-2026-27', seed: true, text: null, summary: summary,
      role: opts.role || 'defender',
      fixed: !!opts.fixed,
      scoring: opts.scoring || { when: 'end' },
      effects: [{ kind: 'score', phase: (opts.scoring && opts.scoring.when) || 'end', appliesTo: 'secondary' }]
    };
  }

  Pal.rulesdb.register([
    sec('A Grievous Blow', 'Score for the biggest single unit you destroy this game.', { fixed: true }),
    sec('A Tempting Target', 'Bait a strong enemy unit into a favourable fight or position.'),
    sec('Assassination', 'Destroy enemy CHARACTER units.', { fixed: true }),
    sec('Beacon', 'Keep a chosen unit alive outside your own deployment zone.'),
    sec('Behind Enemy Lines', 'Have units wholly within the enemy deployment zone at end of turn.'),
    sec('Bring it Down', 'Destroy enemy MONSTER / VEHICLE units; bigger ones score more.', { fixed: true }),
    sec('Burden of Trust', 'Place a token on an objective each round; score extra for holding that one.'),
    sec('Centre Ground', 'Control objectives at the centre of the battlefield.'),
    sec('Cleanse', 'Perform an action on objectives you control to "cleanse" them.'),
    sec('Defend Stronghold', 'Hold the objective in your own deployment zone.'),
    sec('Display of Might', 'Have a strong showing of units near the centre of the table.'),
    sec('Engage on All Fronts', 'Have units in several different table quarters at once.', { fixed: true }),
    sec('Forward Position', 'Hold an objective in the enemy’s half of the table.'),
    sec('No Prisoners', 'Score for the number of enemy models / units destroyed this turn.'),
    sec('Outflank', 'Have units near two different table edges at once.'),
    sec('Overwhelming Force', 'Destroy enemy units while they are on an objective.'),
    sec('Plunder', 'Take and hold an objective the enemy previously controlled.'),
    sec('Secure No Man’s Land', 'Control objectives outside both deployment zones.')
  ]);
})(window.Pal);
