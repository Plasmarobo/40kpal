/* data/secondaries.js — secondary missions. SAFE seed: names are facts; summaries
   are short original-worded joggers; full text null (add officially-worded text
   locally). The Fixed vs Tactical choice is a game-setup option (both draw from this
   same pool), so each card carries `tactical` (drawable) and `fixedEligible` flags.
   Gambit cards live in data/extras.js. */
(function (Pal) {
  'use strict';

  function sec(name, summary, opts) {
    opts = opts || {};
    return {
      type: 'secondary', id: Pal.util.slug(name), name: name, edition: '10e',
      season: 'pariah-nexus', seed: true, text: null, summary: summary,
      tactical: opts.tactical !== false,        // drawable in the Tactical deck
      fixedEligible: opts.fixedEligible !== false,
      scoring: opts.scoring || { when: 'end' },
      effects: [{ kind: 'score', phase: (opts.scoring && opts.scoring.when) || 'end', appliesTo: 'secondary' }]
    };
  }

  Pal.rulesdb.register([
    sec('Behind Enemy Lines', 'Have units wholly within the enemy deployment zone at end of turn.'),
    sec('Engage on All Fronts', 'Have units in several different table quarters / far apart.'),
    sec('Storm Hostile Objective', 'Take control of an objective in the enemy deployment zone.'),
    sec('Secure No Man\u2019s Land', 'Control objectives outside both deployment zones.'),
    sec('Cleanse', 'Perform an action on objectives you control to "cleanse" them.'),
    sec('Area Denial', 'Control the centre of the table free of enemy models nearby.'),
    sec('Bring It Down', 'Destroy enemy MONSTER / VEHICLE units; bigger ones score more.'),
    sec('Assassination', 'Destroy enemy CHARACTER units.'),
    sec('Overwhelming Force', 'Destroy enemy units while they are on an objective.'),
    sec('Sabotage', 'Perform an action near terrain in the enemy half to "sabotage" it.'),
    sec('No Prisoners', 'Score for the number of enemy models / units destroyed this turn.'),
    sec('Containment', 'Keep the enemy out of their own no-man\u2019s-land / push them back.'),
    sec('Recover Assets', 'Perform an action on objectives to recover assets.'),
    sec('Marked for Death', 'Destroy a set of enemy units marked at the start of the game.'),
    sec('Defend Stronghold', 'Hold the objective in your own deployment zone.'),
    sec('Cull the Horde', 'Score more for destroying larger enemy units.'),
    sec('Establish Locus', 'Perform an action on an objective you control to establish a locus.'),
    sec('Extend Battle Lines', 'Control objectives in your own and in no-man\u2019s-land.')
  ]);
})(window.Pal);
