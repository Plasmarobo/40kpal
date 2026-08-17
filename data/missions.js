/* data/missions.js — primary missions + deployments. SAFE seed: names are facts;
   summaries are short, original-worded memory joggers; full text stays null (add
   official wording locally in Play Mode). Entries are flagged seed:true so they are
   easy to spot, verify, and extend against the current pack.

   Versioning: an errata re-registers the SAME id with a later `version` date; the
   newest version is used automatically (or pin an older one in the DB). */
(function (Pal) {
  'use strict';

  // --- Deployments (rolled separately from the primary in Pariah Nexus) ---
  var deployments = [
    'Crucible of Battle', 'Hammer and Anvil', 'Search and Destroy',
    'Sweeping Engagement', 'Tipping Point', 'Dawn of War'
  ].map(function (name) {
    return {
      type: 'deployment', id: Pal.util.slug(name), name: name, edition: '10e',
      season: 'pariah-nexus', seed: true, text: null,
      summary: 'Deployment map: see the official diagram for zones, no-deploy gap, and ' +
        'objective placement.'
    };
  });

  // --- Primary missions ---
  function primary(name, summary, extra) {
    return Object.assign({
      type: 'primary', id: Pal.util.slug(name), name: name, edition: '10e',
      season: 'pariah-nexus', seed: true, text: null, summary: summary,
      scoring: { when: 'command', fromRound: 2 },
      effects: [{ kind: 'score', phase: 'command', appliesTo: 'primary' }]
    }, extra || {});
  }

  var primaries = [
    primary('Take and Hold',
      'Hold objective markers; score for objectives you control in your Command phase.'),
    primary('Purge the Foe',
      'Score for objectives you control and for controlling more than your opponent.'),
    primary('Scorched Earth',
      'Hold objectives; later in the game you may burn an objective for points and remove it.'),
    primary('The Ritual',
      'Reveal/empower objectives over the game; score the ones you control.'),
    primary('Linchpin',
      'A central objective is worth more; weight scoring toward holding the middle.'),
    primary('Terraform',
      'Spend actions to "terraform" objectives you hold for bonus scoring.'),
    primary('Burden of Trust',
      'Place a special token on an objective each round; score extra for holding that one.'),
    primary('Names of the Fallen',
      'Score primary plus extra points tied to units destroyed / objectives held.')
  ];

  Pal.rulesdb.register(deployments.concat(primaries));
})(window.Pal);
