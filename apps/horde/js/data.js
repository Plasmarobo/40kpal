/* data.js — Horde Mode content: misery/secondary/secret decks, spawn tables, resupply store.
   Transcribed from "40K Horde Mode Rules v1.0" and the v1.0 Spawn Tables Master (fan community format). */
window.Pal = window.Pal || {};
(function (Pal) {
  'use strict';
  Pal.horde = Pal.horde || {};
  Pal.horde.data = {
  "misery": [
    {
      "n": 1,
      "name": "Unnatural Stamina",
      "effect": "Horde units are eligible to shoot and declare a charge in a turn in which they advanced."
    },
    {
      "n": 2,
      "name": "Grudge Match",
      "effect": "Each time a Horde model makes an attack, add 1 to the hit roll and add 1 to the wound roll."
    },
    {
      "n": 3,
      "name": "Rip and Tear",
      "effect": "Each time a Horde model makes an attack, improve the Armour Penetration characteristic of that attack by 1."
    },
    {
      "n": 4,
      "name": "Blistering Speed",
      "effect": "Do not roll advance or charge rolls for the Horde. The Horde's advance rolls are automatically 6 and charge rolls are automatically 12."
    },
    {
      "n": 5,
      "name": "Untouchable",
      "effect": "Horde models have a 3+ Invulnerable save."
    },
    {
      "n": 6,
      "name": "Stray Orbital Bombardment",
      "effect": "Split the battlefield evenly into a 2x3 grid. Assign each area a different number from 1 to 6. Roll one D6 . Each unit within the rolled area suffers 2D3 mortal wounds."
    },
    {
      "n": 7,
      "name": "Unlucky Night",
      "effect": "When making Spawn Rolls for the Horde, roll 3D6 and drop the lowest."
    },
    {
      "n": 8,
      "name": "Death Denied",
      "effect": "Every Horde unit on the battlefield returns to their Starting Strength. Horde models regain all lost wounds."
    },
    {
      "n": 9,
      "name": "Terrifying Shockwave",
      "effect": "Player units automatically fail Battle-shock rolls."
    },
    {
      "n": 10,
      "name": "Planetquake",
      "effect": "Select one terrain piece at random. Units within it suffer 2D3 mortal wounds. Destroy that terrain piece."
    },
    {
      "n": 11,
      "name": "Errant Explosion",
      "effect": "Destroy one objective marker in No Man's Land at random."
    },
    {
      "n": 12,
      "name": "Nowhere is Safe",
      "effect": "Destroy all objective markers in the Defender's deployment zone."
    },
    {
      "n": 13,
      "name": "Pincer Maneuver",
      "effect": "Roll to spawn an extra Horde unit into the Horde's Reserves, applying all Spawn Roll modifiers active this round. The unit deploys during the Horde's Reinforcement step as if using Deep Strike, except it may be set up anywhere that is more than 3\" from all player units and deploys within the players' deployment zone if able. If unable, it attempts to deploy within No Man's Land if possible, then the Horde's deployment zone if not."
    },
    {
      "n": 14,
      "name": "No Hard Feelings",
      "effect": "One random player's SP is set to 0. If playing Single Player, instead reveal 2 more Misery Cards."
    },
    {
      "n": 15,
      "name": "Bad Investment",
      "effect": "Remove 5SP from all players. (The minimum SP is 0.)"
    },
    {
      "n": 16,
      "name": "Fair and Balanced",
      "effect": "Weapons equipped by Horde models have the Devastating Wounds ability."
    },
    {
      "n": 17,
      "name": "Unfettered Fury",
      "effect": "Weapons equipped by Horde models have the Sustained Hits 1 and Lethal Hits abilities."
    },
    {
      "n": 18,
      "name": "A Worthless Sacrifice",
      "effect": "Players discuss and then secretly vote for a player unit to be destroyed by the horde. If the result of the vote is not unanimous, randomly choose a unit to be destroyed from among all of the units that received at least one vote."
    },
    {
      "n": 19,
      "name": "Fog of War",
      "effect": "Horde models gain Stealth and have the Benefit of Cover."
    },
    {
      "n": 20,
      "name": "Lamentable Luck",
      "effect": "Reveal 2 more Misery cards."
    },
    {
      "n": 21,
      "name": "Bunkers Busted",
      "effect": "Remove all Fortified markers from all objective markers.\nPlayers cannot make Fortify purchases."
    },
    {
      "n": 22,
      "name": "Comms Jammed",
      "effect": "Players cannot use Stratagems or spend Command Points.\nPlayers cannot make Supply, Spawn, or Strike purchases."
    },
    {
      "n": 23,
      "name": "The Mind Killer",
      "effect": "Remove all Enhancements from all Characters. Player units must make a Battle-shock test every Battle-shock Step.\nPlayers cannot make Tactics purchases."
    },
    {
      "n": 24,
      "name": "Seller's Market",
      "effect": "SP costs are doubled for all purchases."
    },
    {
      "n": 25,
      "name": "Hotter Shots",
      "effect": "Ranged weapons equipped by Horde models that are not Melta weapons have the Melta 1 ability."
    },
    {
      "n": 26,
      "name": "Sinking Showboats",
      "effect": "Ranged weapons equipped by Horde models have the Precision ability."
    },
    {
      "n": 27,
      "name": "Chitinous Growths",
      "effect": "Each time an attack targets a Horde unit, worsen the Armour Penetration characteristic of that attack by 1."
    },
    {
      "n": 28,
      "name": "They Fly Now",
      "effect": "Horde units have Fly and ignore vertical distances when moving. Ignore all terrain when determining visibility for ranged attacks made by Horde models."
    },
    {
      "n": 29,
      "name": "Fate's Fetters",
      "effect": "Remove 4SP from the player with the most SP. Reveal 3 extra Secondary Objectives. Ignore the limit on Secondary Objectives this battle round.\nPlayers cannot make Secondary purchases."
    },
    {
      "n": 30,
      "name": "Aim for the Heads",
      "effect": "Each time a Horde model is destroyed, roll one D6: on a 4+, do not remove it from play. After the attacking model's unit has finished making its attacks, the destroyed model may fight if it is the Fight phase, or shoot if it is not. The destroyed model is then removed from play."
    },
    {
      "n": 31,
      "name": "Debris Storm",
      "effect": "Ranged attacks against Horde units require an unmodified Hit roll of 6 to score a hit unless the attacking unit is within 12\"."
    },
    {
      "n": 32,
      "name": "Glowing Eyes",
      "effect": "Each time a Horde model makes an attack, they may re-roll the hit roll."
    }
  ],
  "secondary": [
    {
      "n": 1,
      "name": "Secure Drop Zones",
      "condition": "Randomly select two objectives in No Man's Land (if fewer exist, select that number instead.)\nIf you control those selected objective markers at the end of the battle round this mission is successful.",
      "reward": "3 SP, One random player saves this card. You may discard this card during the Resupply Step to make a Tactics purchase without paying SP.",
      "punishment": "+1 Misery cards"
    },
    {
      "n": 2,
      "name": "Back to Basics",
      "condition": "Keep a tally, X, of how many Horde units are destroyed this battle round after the horde is spawned and you have revealed this mission. If X is zero, this mission fails.",
      "reward": "(X+1) SP",
      "punishment": "+2 Misery cards"
    },
    {
      "n": 3,
      "name": "Show No Fear",
      "condition": "If any player units are Battle-shocked at the end of the battle round, this mission fails.",
      "reward": "3 SP, -1 to Spawn Rolls",
      "punishment": "+2 Misery cards, +1 to Spawn Rolls"
    },
    {
      "n": 4,
      "name": "Establish Orbital Comms",
      "condition": "In your shooting phase, select a Player unit within 6\" of the center of the battlefield to do an action, Establish Orbital Comms.\nThis action completes at the end of your turn. If the action is completed, this mission is successful.",
      "reward": "One at a time, each player without a revealed Secret Objective immediately uses A Change of Plans.",
      "punishment": "One at a time, each player without a revealed Secret Objective immediately uses A Change of Plans, but they do not choose a card; instead they select one at random."
    },
    {
      "n": 5,
      "name": "Search for Supplies",
      "condition": "In your shooting phase, select any number of Player units on different objective markers in No Man's Land or the enemy deployment zone to do an action, Search for Supplies.\nThe action completes at the end of your turn. Keep a tally, X, of how many units complete this action. If X = 0 at the end of the battle round, this mission fails.",
      "reward": "(X+1) SP, One random player saves this card. You may discard this card during the Resupply step to make a Supply purchase without paying SP.",
      "punishment": "+2 Misery cards"
    },
    {
      "n": 6,
      "name": "Clear the Evac Zone",
      "condition": "If no Horde units are within the Defender's deployment zone at the end of the battle round this mission is successful.",
      "reward": "3 SP",
      "punishment": "Reinforcements Arrive is removed from the SP Purchase Table"
    },
    {
      "n": 7,
      "name": "Decapitation Strike",
      "condition": "If a player destroys a Horde Character model or no Horde Character models exist at the end of the battle round this mission is successful.",
      "reward": "2 SP 2 CP",
      "punishment": "+2 Misery cards"
    },
    {
      "n": 8,
      "name": "Dragon Slayer",
      "condition": "Keep track of the first time a player destroys a Horde Monster or Vehicle model this battle round. If a Vehicle or Monster was destroyed or if none exist at the end of the battle round this mission is successful.",
      "reward": "1 free Field Promotion use (including additional costs) to the player who triggers it. If no player triggers, 2SP",
      "punishment": "+6 to the first Spawn Roll."
    },
    {
      "n": 9,
      "name": "Paint Targets",
      "condition": "To succeed in this mission; until the end of the battle round:\nNo player unit may fall back.\nNo player unit may normal move, advance, or charge out of range of any objective they began the turn in range of.",
      "reward": "1 Free use of Air Strike to a random player, 1 Free use of Defensive Positions to a random player.",
      "punishment": "Search for Stray Orbital Bombardment in the Misery Deck and discard pile and immediately resolve it."
    },
    {
      "n": 10,
      "name": "Study Behaviors",
      "condition": "At the start of the player movement phase, choose a Horde unit on the battlefield at random; that unit must have no wounds lost from that point until the end of the battle round or this mission fails.",
      "reward": "2 SP, One random player saves this card. You may discard this card to discard and nullify the effect of a revealed Misery card.",
      "punishment": "+3 to Spawn Roll"
    },
    {
      "n": 11,
      "name": "Use It or Lose It",
      "condition": "Keep a tally of how much SP is spent during the battle round after revealing this card. If the tally is greater than 6 this mission is successful. If this Secondary Mission is drawn during the first battle round, reveal another Secondary Mission card, then shuffle this back into the Secondary Mission deck.",
      "reward": "10 SP to a random player.",
      "punishment": "-3SP, +1 Misery card"
    },
    {
      "n": 12,
      "name": "Control the Battlefield",
      "condition": "At the end of the battle round if you have at least one player unit wholly within each table quarter, outside of 6\" of the center of the battlefield this mission is successful.",
      "reward": "-1 to Spawn Rolls, One random player saves this card. You may discard this card during the Resupply step to make a Secondary purchase without paying SP.",
      "punishment": "+1 Misery card, +1 to Spawn Rolls"
    },
    {
      "n": 13,
      "name": "The Smell of Napalm",
      "condition": "If 2 Strike purchases were made this battle round this mission is successful. If this Secondary Mission is drawn during the first battle round, reveal another Secondary Mission card, then shuffle this back into the Secondary Mission deck.",
      "reward": "2SP, -1 to Spawn Rolls",
      "punishment": "+1 Misery card, +1 to Spawn Rolls"
    },
    {
      "n": 14,
      "name": "Marching on Stomachs",
      "condition": "If 2 Supply purchases were made this battle round this mission is successful. If this Secondary Mission is drawn during the first battle round, reveal another Secondary Mission card, then shuffle this back into the Secondary Mission deck.",
      "reward": "1SP, One random player saves this card. You may discard this card during the Resupply step to reduce the cost of Reinforcements Arrive by 5.",
      "punishment": "+1 Misery card, each Horde unit on the battlefield heals 3 wounds in the method described by a Field Hospital"
    },
    {
      "n": 15,
      "name": "Baiting the Trap",
      "condition": "In your shooting phase pick a Player unit within 6\" of the center of the battlefield to perform an action, Baiting the Trap.\nThis action is completed at the end of your turn. If this action is successful this mission is successful.",
      "reward": "4SP, +12 to the first Spawn Roll.",
      "punishment": "+2 Misery cards, +2 to Spawn Rolls"
    },
    {
      "n": 16,
      "name": "Lead from the Front",
      "condition": "Keep a tally of damage dealt to Horde models by Player Character models this battle round, X, up to a maximum of 4.\nAt the end of the battle round this mission is successful if X is greater than 0 and there are at least as many Player Characters on the battlefield as there were at the start of the Battle Round.",
      "reward": "X SP",
      "punishment": "+1 Misery card, -1 to Battle-shock tests made by Player units."
    },
    {
      "n": 17,
      "name": "Spruce This Place Up",
      "condition": "If at least 2 objective markers are Fortified at the end of the battle round this mission is successful.\nIf this Secondary Mission is drawn during the first battle round, reveal another Secondary Mission card, then shuffle this back into the Secondary Mission deck.",
      "reward": "1SP, One random player saves this card. You may discard this card to discard and nullify the effect of a revealed Misery card.",
      "punishment": "+1 Misery card, Remove all Fortified Markers from Objectives."
    },
    {
      "n": 18,
      "name": "Calling Shots",
      "condition": "At the end of the Horde's Movement phase, pick one or more Horde units. Mark them with a reminder token and keep track of the chosen number of units, X.\nKeep a tally of the amount of marked units destroyed during the battle round. If the tally at the end of the battle round equals X, this mission is successful.\nIf Calling Shots is revealed after the Horde's Movement Phase, reveal another Secondary Objective and shuffle Calling Shots back into the Secondary Objective Deck.",
      "reward": "(X * 2) SP",
      "punishment": "+X Misery cards, +X to Spawn Rolls"
    },
    {
      "n": 19,
      "name": "Dive into Hell",
      "condition": "If a Player unit entered the battlefield from Reserves for any reason this battle round and is still on the battlefield at the end of the battle round this mission is successful.\nIf this Secondary Mission is drawn during the first battle round, reveal another Secondary Mission card, then shuffle this back into the Secondary Mission deck.",
      "reward": "1SP, One random player saves this card. You may discard this card during the Resupply step to make a Strike purchase without paying SP.",
      "punishment": "+1 Misery card"
    },
    {
      "n": 20,
      "name": "Insane Gambit",
      "condition": "In your shooting phase pick a friendly unit within range of an objective marker to perform an action, Scuttle the Objective. This action is completed at the end of your turn. If this action is successful, destroy the objective marker and this mission is successful.",
      "reward": "4SP, One random player saves this card. You may discard this card during the Resupply step to make a Fortify purchase without paying SP.",
      "punishment": "+2 Misery cards"
    }
  ],
  "secret": [
    {
      "n": 1,
      "name": "Forward Extraction",
      "mission": "End the game with at least one unit wholly within a Horde Spawning Zone.",
      "tags": [
        "End of Game"
      ]
    },
    {
      "n": 2,
      "name": "A Noble Sacrifice",
      "mission": "Reveal this objective at the end of your turn if there is at least one unit from your army within range of an objective marker within the Attacker's deployment zone.",
      "tags": [
        "Early Reveal"
      ]
    },
    {
      "n": 3,
      "name": "Cleanse Sacred Ground",
      "mission": "At the end of the game control at least one objective in No Man's Land with no other players or Horde units within range of the objective.",
      "tags": [
        "End of Game"
      ]
    },
    {
      "n": 4,
      "name": "Take Research Subjects",
      "mission": "Reveal this objective after destroying an enemy unit in the Fight phase that was within the Defender's deployment zone.",
      "tags": [
        "Early Reveal"
      ]
    },
    {
      "n": 5,
      "name": "Recover the Lost Relic",
      "mission": "Reveal this objective in your shooting phase during the second battle round or later. During any shooting phase, pick one of your units within 6\" of the center of the battlefield to do an action, Recover the Lost Relic. This action completes at the end of your next Command phase. This objective is completed after successfully completing this action. You must still survive until the end of the game to complete this objective.",
      "tags": [
        "Action",
        "Early Reveal",
        "Survival Required"
      ]
    },
    {
      "n": 6,
      "name": "Two Birds, One Stone",
      "mission": "End the game with at least one other player not surviving.",
      "tags": [
        "End of Game",
        "Multiplayer",
        "Traitor"
      ]
    },
    {
      "n": 7,
      "name": "Team Player",
      "mission": "End the game with all players surviving.",
      "tags": [
        "End of Game",
        "Multiplayer"
      ]
    },
    {
      "n": 8,
      "name": "Majority Rules",
      "mission": "End the game with the most units of any player on the battlefield.",
      "tags": [
        "End of Game",
        "Multiplayer",
        "Traitor"
      ]
    },
    {
      "n": 9,
      "name": "VIP",
      "mission": "End the game with your Warlord on the battlefield.",
      "tags": [
        "End of Game"
      ]
    },
    {
      "n": 10,
      "name": "Rear Extraction",
      "mission": "End the game with all of your units within the Defender's deployment zone.",
      "tags": [
        "End of Game"
      ]
    },
    {
      "n": 11,
      "name": "Show Off",
      "mission": "End the game with 12 or more Supply Points.",
      "tags": [
        "End of Game"
      ]
    },
    {
      "n": 12,
      "name": "Kill Confirmed",
      "mission": "Reveal this objective after a Horde Character model is destroyed while in engagement range of one of your character units.",
      "tags": [
        "Early Reveal"
      ]
    },
    {
      "n": 13,
      "name": "Master Sculptor",
      "mission": "Keep a tally of the amount of uses of both Air Strike and Defensive Positions you use during the game. Reveal this objective after your 5th total tally. You must still survive until the end of the game to complete this objective.",
      "tags": [
        "Secret Tally",
        "Early Reveal",
        "Survival Required"
      ]
    },
    {
      "n": 14,
      "name": "Hand of Fate",
      "mission": "Succeed in at least 7 Secondary Objectives by the end of the game.",
      "tags": [
        "End of Game"
      ]
    },
    {
      "n": 15,
      "name": "Saboteur",
      "mission": "At the end of the fifth battle round, before resolving any active Secondary Missions, reveal this card if at least one Secondary Mission has failed this game. You must still survive until the end of the game to complete this objective.",
      "tags": [
        "Early Reveal",
        "Multiplayer",
        "Traitor",
        "Survival Required"
      ]
    },
    {
      "n": 16,
      "name": "Hold the Line",
      "mission": "End the game with no Horde units within the Defender's deployment zone at the end of the game.",
      "tags": [
        "End of Game"
      ]
    },
    {
      "n": 17,
      "name": "Pure Spite",
      "mission": "Reveal this objective after another player's Warlord is destroyed.",
      "tags": [
        "Early Reveal",
        "Multiplayer",
        "Traitor"
      ]
    },
    {
      "n": 18,
      "name": "Aspect of Change",
      "mission": "End the game with 2 units you spawned via Field Promotion on the battlefield.",
      "tags": [
        "End of Game"
      ]
    },
    {
      "n": 19,
      "name": "Benevolence",
      "mission": "Keep a tally of the amount of uses of Share Supplies you purchase. Reveal this objective after your 5th tally.",
      "tags": [
        "Secret Tally",
        "Early Reveal",
        "Multiplayer"
      ]
    },
    {
      "n": 20,
      "name": "Tacticool",
      "mission": "Keep a tally of the amount of times you use at least 1CP on a Stratagem. Reveal this objective after your 8th tally. You must still survive until the end of the game to complete this objective.",
      "tags": [
        "Secret Tally",
        "Early Reveal",
        "Survival Required"
      ]
    },
    {
      "n": 21,
      "name": "Camp Counselor",
      "mission": "Keep a tally of the amount of times you remove Battle-shock from another player's unit by purchasing Pizza Party. Reveal this objective after your 2nd tally. You must still survive until the end of the game to complete this objective.",
      "tags": [
        "Secret Tally",
        "Early Reveal",
        "Multiplayer",
        "Survival Required"
      ]
    },
    {
      "n": 22,
      "name": "Adornable",
      "mission": "Keep a tally of the amount of objective markers you successfully Fortify. Reveal this objective after your 3rd tally. You must still survive until the end of the game to complete this objective.",
      "tags": [
        "Secret Tally",
        "Early Reveal",
        "Survival Required"
      ]
    },
    {
      "n": 23,
      "name": "Acceptable Collateral",
      "mission": "Reveal this objective after successfully destroying at least one Horde model and at least one model owned by another player with a single use of Artillery Strike. You must still survive until the end of the game to complete this objective.",
      "tags": [
        "Early Reveal",
        "Multiplayer",
        "Traitor",
        "Survival Required"
      ]
    },
    {
      "n": 24,
      "name": "Action Hero",
      "mission": "Reveal this objective after a unit you own completes any action on a Secondary Mission or at the end of the fifth battle round if no Secondary Missions with actions on them were drawn during the game besides those discarded by Advanced Tactics.",
      "tags": [
        "Early Reveal"
      ]
    },
    {
      "n": 25,
      "name": "Triangulate Signal",
      "mission": "You may reveal this objective in your shooting phase when you have a different unit within range of three objective markers and there are no Horde units within range of those objective markers.\nWith this objective revealed in your shooting phase, you may pick exactly three units within range of three different objective markers to do an action, Triangulate Signal. This action completes at the end of your turn. If all three units complete the action this objective is completed.",
      "tags": [
        "Action",
        "Early Reveal"
      ]
    },
    {
      "n": 26,
      "name": "Destroy the Evidence",
      "mission": "You may reveal this objective during your Shooting phase in the third battle round.\nWith this objective revealed in your shooting phase, you may pick a unit within range of an objective marker you control to do an action, Destroy the Evidence. This action completes at the end of your turn, if the unit completes the action:\nDestroy the unit.\nDestroy each other unit within range of the objective marker.\nEach unit within 9\" of the objective marker suffers D6 mortal wounds.\nDestroy the objective marker.\nNext battle round: Before drawing any Misery cards, search for Debris Storm in the Misery Deck and Discard Pile and add it to the active Misery cards.\nThis objective is completed.",
      "tags": [
        "Action",
        "Early Reveal",
        "Multiplayer",
        "Traitor"
      ]
    },
    {
      "n": 27,
      "name": "Lancelot",
      "mission": "Keep a tally of the amount of Horde Monster, Vehicle, and Character models you destroy. Models with 10 or more wounds count as 2. Titanic models count as 3. Reveal this objective after your 4th tally.",
      "tags": [
        "Secret Tally",
        "Early Reveal"
      ]
    },
    {
      "n": 28,
      "name": "Chaos Incarnate",
      "mission": "Keep a tally of the amount of Misery cards activated over the course of the game. Reveal this objective after the 9th tally, even if you are removed from the game. You complete this objective if at least one other player survives and you did not survive.",
      "tags": [
        "Secret Tally",
        "Early Reveal",
        "Multiplayer",
        "Traitor"
      ]
    },
    {
      "n": 29,
      "name": "Deus ex Machina",
      "mission": "Reveal this Secret Objective after you are removed from the game. Ignore the normal rules regarding SP and CP usage while removed from the game. You may instead use your saved Secondary Reward Cards, SP, and CP as though you were any surviving player. Resources you use, events you purchase, and damage you deal this way count toward that player's secret tallies. When rolling on the Spawning Table for purchases made for them use their faction's Spawning Table. You may gain SP and CP as though you were still in the game, but you never gain SP for destroying units.\nKeep tally of the SP and CP you use while removed from the game. This objective is completed after you mark your 13th tally.",
      "tags": [
        "Early Reveal",
        "Multiplayer"
      ]
    },
    {
      "n": 30,
      "name": "Supervisor",
      "mission": "Keep a tally of the amount of Horde units destroyed by yourself, and keep a second tally of the number of Horde units destroyed by all other players. Reveal this objective when the amount of Horde units you have destroyed is at least 4 less than the amount destroyed by other players. You must still survive until the end of the game to complete this objective.",
      "tags": [
        "Early Reveal",
        "Multiplayer",
        "Traitor",
        "Survival Required"
      ]
    }
  ],
  "resupply": [
    {
      "price": "1SP",
      "name": "A Name Earned",
      "effect": "Add an enhancement to a character without one. Follow all Index/Codex rules. For each player, only one copy of any enhancement may exist at once.",
      "tags": [
        "Tactics"
      ]
    },
    {
      "price": "2SP",
      "name": "Basic Tactics",
      "effect": "Gain 1CP.",
      "tags": [
        "Tactics"
      ]
    },
    {
      "price": "3SP",
      "name": "Air Strike",
      "effect": "Select an area terrain. Each unit within it suffers 2D3 mortal wounds, then remove that area terrain from the battlefield.",
      "tags": [
        "Strike"
      ]
    },
    {
      "price": "3SP",
      "name": "Deploy Short Range Teleporter",
      "effect": "Place a 40mm marker wholly within 3\" of a target unit you own that is not locked in combat and more than 1\" away from all enemy models and objective markers. This marker is a Teleporter. No more than 3 Teleporters may exist at once. If you use this ability with 3 Teleporters already deployed, place a 4th and then choose one to remove from the battlefield.\nFriendly units who end a movement wholly within 3\" of a Teleporter while there are at least 2 Teleporters on the battlefield may Teleport.\nIf a Horde unit ends a turn within 1\" of a Teleporter, remove the Teleporter from the Battlefield.\nTeleport: Remove this unit from the battlefield and place it into Reserves, then immediately disembark the unit from a different Teleporter following normal disembarkation rules. If the unit cannot disembark from the other Teleporter it is destroyed.",
      "tags": [
        "Supply"
      ]
    },
    {
      "price": "3SP",
      "name": "Forward Operating Base",
      "effect": "Place a FOB Marker on a non-Fortified objective marker, it is now Fortified and considered a Forward Operating Base. No more than 1 Forward Operating Base can exist at once.\nPlayers gain an additional SP for controlling a Forward Operating Base when gaining SP for controlling objective markers.\nFortified Markers on objective markers are destroyed if a Horde unit gains control of that objective marker.",
      "tags": [
        "Fortify"
      ]
    },
    {
      "price": "3SP",
      "name": "Pizza Party",
      "effect": "Choose a Battle-shocked unit owned by any player. That unit is no longer Battle-shocked.",
      "tags": [
        "Tactics",
        "Supply"
      ]
    },
    {
      "price": "3SP",
      "name": "Share Supplies",
      "effect": "Grant 2SP to another player.",
      "tags": [
        "Tactics"
      ]
    },
    {
      "price": "3SP",
      "name": "Supply Drop",
      "effect": "Add a new objective marker to No Man's Land, at least 6\" from all board edges and other objective markers.\n(A maximum of 6 objective markers may be in play at once.)",
      "tags": [
        "Supply"
      ]
    },
    {
      "price": "4SP",
      "name": "Arm Experimental Defenses",
      "effect": "Place a Lightning Marker on a non-Fortified objective marker, it is now Fortified and considered an Warp-Relic Outpost. No more than 1 Warp-Relic Outpost can exist at once.\nAt the beginning of the Player Fight phase, each Horde unit within 9\" of a Warp-Relic Outpost suffers 3 mortal wounds. Player units within engagement range of any of those Horde units suffer 1 mortal wound.\nFortified Markers on objective markers are destroyed if a Horde unit gains control of that objective marker.",
      "tags": [
        "Fortify"
      ]
    },
    {
      "price": "4SP",
      "name": "Defensive Positions",
      "effect": "Set up a ruin with maximum dimensions of 9\" by 9\" anywhere on the battlefield. It must be placed more than 3\" from all other terrain, and must not have walls that cover the base of any model on the battlefield.\n(Maximum one use per turn for the entire team.)",
      "tags": [
        "Supply",
        "Fortify"
      ]
    },
    {
      "price": "4SP",
      "name": "Deploy Razor Wire",
      "effect": "Place a 40mm marker wholly within 3\" of a target unit you own that is not locked in combat and more than 1\" away from all enemy models and objective markers. This marker is Razor Wire. No more than 2 Razor Wire may exist at once. If you use this ability with 2 Razor Wire already deployed, place a 3rd and then choose one to remove from the battlefield.\nIf a unit begins or ends a move within 1\" of Razor Wire during any movement or charge phase that unit suffers D3 mortal wounds. Units within 1\" of Razor Wire reduce their Move characteristic by 1\" and subtract 2 from their Advance and Charge rolls.",
      "tags": [
        "Supply",
        "Strike"
      ]
    },
    {
      "price": "4SP",
      "name": "Emergency Shovel Stash",
      "effect": "Place a Shovel Marker on a non-Fortified objective marker, it is now Fortified and considered a Memelord Fort. No more than 1 Memelord Fort can exist at once.\nEach time a friendly model in a unit wholly within 3\" of a Memelord Fort makes a melee attack, add 1 to the Strength characteristic of that attack and improve the AP of that attack by 1.\nFortified Markers on objective markers are destroyed if a Horde unit gains control of that objective marker.",
      "tags": [
        "Fortify"
      ]
    },
    {
      "price": "4SP",
      "name": "Field Hospital",
      "effect": "Place a MASH Marker on a non-Fortified objective marker, it is now Fortified and considered a Field Hospital. No more than 1 Field Hospital can exist at once. Humming Suicide is Painless while placing this marker is entirely optional, but encouraged.\nIn the Reinforcements step of your Movement phase, Players can heal up to 3 wounds for each unit they own wholly within range of a Field Hospital. Each time such a unit heals a wound:\nIf that unit contains one or more models with fewer than their starting number of wounds remaining, select one of those models; that model regains one lost wound\nIf all models in that unit have their starting number of wounds, but that unit is not at its Starting Strength, one destroyed model is returned to that unit with one wound remaining.\nThis ability cannot be used to return destroyed Character models in Attached units.\nFortified Markers on objective markers are destroyed if a Horde unit gains control of that objective marker.",
      "tags": [
        "Fortify"
      ]
    },
    {
      "price": "4SP",
      "name": "Tempt Fate",
      "effect": "Reveal a second Secondary Mission. Resolve each Secondary Mission separately. Their rewards and punishments stack, but no more than two can be active in any round. (Maximum one use per turn for the whole team.)",
      "tags": [
        "Secondary"
      ]
    },
    {
      "price": "5SP",
      "name": "Activate Jamming Station",
      "effect": "Place an Jammer Marker on a non-Fortified objective marker, it is now Fortified and considered a Jamming Station. No more than 1 Jamming Station can exist at once.\nWhen making Spawn Rolls for the Horde, subtract 1 from the roll as long as the players control a Jamming Station.\nFortified Markers on objective markers are destroyed if a Horde unit gains control of that objective marker.",
      "tags": [
        "Fortify"
      ]
    },
    {
      "price": "5SP",
      "name": "Advanced Tactics",
      "effect": "Remove one active Secondary Mission and reveal a new one.\n(Maximum one use per turn for the whole team.)",
      "tags": [
        "Secondary",
        "Tactics"
      ]
    },
    {
      "price": "5SP",
      "name": "Ammo Supplies",
      "effect": "Place an Ammo Marker on a non-Fortified objective marker, it is now Fortified and considered an Ammo Dump. No more than 1 Ammo Dump can exist at once.\nWhile wholly within 3\" of an Ammo Dump, ranged weapons equipped by friendly units have the Sustained Hits 1 ability.\nFortified Markers on objective markers are destroyed if a Horde unit gains control of that objective marker.",
      "tags": [
        "Fortify"
      ]
    },
    {
      "price": "5SP",
      "name": "Emergency Evac",
      "effect": "Choose a unit you own that is not locked in combat. Remove that unit from the battlefield. In the Reinforcements step of your next Movement phase, set that unit up following the rules for Strategic Reserves. Any units that are not on the battlefield at the end of the battle count as destroyed.",
      "tags": [
        "Tactics"
      ]
    },
    {
      "price": "6SP",
      "name": "Activate Shield Generator",
      "effect": "Place a Shield Generator Marker on a non-Fortified objective marker, it is now Fortified and considered a Shield Generator. No more than 1 Shield Generator can exist at once.\nFriendly units wholly within range of a Shield Generator gain the 4+ Feel No Pain ability against ranged attacks made by models not within range of the Shield Generator.\nFortified Markers on objective markers are destroyed if a Horde unit gains control of that objective marker.",
      "tags": [
        "Fortify"
      ]
    },
    {
      "price": "6SP",
      "name": "Deploy Minefield",
      "effect": "Place a 40mm marker wholly within No Man's Land and more than 6\" away from all enemy models and objective markers. This marker is a Minefield. No more than 1 Minefield may exist at once. You cannot place a Minefield marker if one already exists on the battlefield.\nKeep track of damage dealt by this Minefield over the game. If a unit starts or ends a Move, Fallback, Advance, or Charge within 6\" of a Minefield it suffers D6 mortal wounds, a maximum of once per phase per unit.\nAt the end of each battle round, if the total damage dealt by this Minefield is 10 or more, remove the Minefield from the battlefield.",
      "tags": [
        "Supply",
        "Strike"
      ]
    },
    {
      "price": "8SP",
      "name": "A Change of Plans",
      "effect": "Draw up to two additional Secret Objectives from the Secret Objective Deck.\nChoose one of your secret objectives.\nPlace all but the chosen Secret Objective card back onto the Secret Objective deck face down, then shuffle the deck.",
      "tags": []
    },
    {
      "price": "8SP",
      "name": "Artillery Strike",
      "effect": "Place a 40mm marker anywhere on the battlefield more than 1\" away from all models. At the end of the next Fight phase, roll one D6 for every model in each unit within 9\" of the marker. For every 5+, that unit suffers 1 mortal wound. Monster or Vehicle units suffer 3 mortal wounds for each 5+ instead. Remove the marker from the battlefield.",
      "tags": [
        "Strike"
      ]
    },
    {
      "price": "12SP",
      "name": "Reinforcements Arrive",
      "effect": "Roll 2D6 and select a unit of your choice from the corresponding bracket of your army's Spawning Table to add to your Reserves. (They may enter this turn.)\nIf no unit within that spawning bracket is available you may instead select a unit of a lower bracket instead. (A roll of 2 fails.)\n(Maximum one use per turn per player.)",
      "tags": [
        "Spawn"
      ]
    },
    {
      "price": "XSP",
      "name": "Deploy Fortification",
      "effect": "Pick a Fortification unit from your faction's Spawning Table that you own outside of the game. Pay X, an amount of SP equal to the minimum Spawning Bracket roll for that Fortification. Set that Fortification up following Deep Strike rules.\n(Maximum one use per turn per player.)",
      "tags": [
        "Supply",
        "Fortify"
      ]
    },
    {
      "price": "XSP",
      "name": "Patched Up",
      "effect": "Choose a unit you own that is not locked in combat, pay X, an amount of SP equal to the minimum cost of that unit's bracket on the Spawning Table.\nReturn the chosen unit to its starting strength, including any lost attached Characters.\n(Maximum one use per turn per player.)",
      "tags": [
        "Tactics"
      ]
    },
    {
      "price": "XSP",
      "name": "Field Promotion",
      "effect": "Destroy a unit you own that is not locked in combat.\nLook up the Spawning Table bracket of the destroyed unit. If multiple sizes of the unit exist, select the smallest size that the unit fit into at the time you destroyed it. (For example, a Hellblaster squad with 3 models remaining would count as Hellblaster Squad (5), even if its starting strength was 10.)\nRoll one D6, adding a value equal to that bracket's minimum value.\nYou may pay X, an amount of SP equal to the modified roll. If you do, select a unit of your choice from the Spawning Table bracket for your army corresponding to the modified roll. You may pick a unit of any model count to upgrade into, but you may not place more models in the new unit than were in the destroyed unit. (If you did not pay X, Field Promotion ends, the original unit remains destroyed.)\nSet up that unit on the battlefield as close as possible to the original unit's position. The unit may not be set up within engagement range of any enemy models. If the unit cannot be set up, it is destroyed.(Maximum one use per turn per player)",
      "tags": [
        "Spawn"
      ]
    }
  ],
  "factionRules": [
    {
      "faction": "Space Marines",
      "rule": "Transhuman Skills",
      "text": "Reroll hit rolls of 1 for Horde Adeptus Astartes models."
    },
    {
      "faction": "Adepta Sororitas",
      "rule": "Martyrs and Miracles",
      "text": "In the fourth battle round onward, for the first Spawn Roll made, do not roll the dice to determine the roll. It is an unmodified 12."
    },
    {
      "faction": "Adeptus Custodes",
      "rule": "Best of the Best of the Best",
      "text": "Melee weapons equipped by Horde Adeptus Custodes models have the Lethal Hits ability."
    },
    {
      "faction": "Adeptus Mechanicus",
      "rule": "Third Try's the Charm",
      "text": "Improve the Ballistic Skill characteristic of ranged weapons equipped by Horde Adeptus Mechanicus models by 1. Ranged weapons equipped by Horde Adeptus Mechanicus models have the Assault keyword."
    },
    {
      "faction": "Astra Militarum",
      "rule": "Unanimous Orders",
      "text": "Horde Astra Militarum models within 6\" of a friendly Astra Militarum Officer improve the Ballistic Skill characteristics of their ranged weapons by 1."
    },
    {
      "faction": "Grey Knights",
      "rule": "Poor Hammers",
      "text": "Whenever a Horde Grey Knights model makes a melee attack against a Vehicle or Monster, subtract 1 from that attack's hit roll and add 4 to the Strength characteristic of that attack."
    },
    {
      "faction": "Imperial Knights",
      "rule": "Passive Ion Shields",
      "text": "Horde Imperial Knights models have the Feel no Pain 6+ ability."
    },
    {
      "faction": "Chaos Space Marines",
      "rule": "Wanton Slaughter",
      "text": "Horde Chaos Space Marine units gain +1 to their Attacks Characteristic of Melee Weapons on the turn in which they charged."
    },
    {
      "faction": "Chaos Daemons",
      "rule": "Shadow Forms",
      "text": "Each time a ranged attack targets a Horde Legiones Daemonica unit, subtract 1 from the Hit roll unless the attacking model is within 12\"."
    },
    {
      "faction": "Chaos Knights",
      "rule": "God I Wish We Had a Different Theme",
      "text": "Each time a Horde Chaos Knights model makes an attack, if the target is Battle-shocked, add 1 to the Hit roll and to the Wound roll."
    },
    {
      "faction": "Death Guard",
      "rule": "Don't You Miss DR?",
      "text": "Worsen the Toughness, Ballistic Skill, and Weapon Skill Characteristics of enemy units within 6\" of Horde Death Guard units by 1."
    },
    {
      "faction": "Thousand Sons",
      "rule": "Psychic Storms",
      "text": "At the beginning of the Horde Shooting phase each unit within 12\" of a Horde Thousand Sons unit suffers D3 mortal wounds."
    },
    {
      "faction": "World Eaters",
      "rule": "Bloodthirsty",
      "text": "Add 2\" to the Move characteristic of Horde World Eaters models."
    },
    {
      "faction": "Aeldari",
      "rule": "Monomolecular Ammunition",
      "text": "Each time a Horde Aeldari model makes a ranged attack, improve the AP of that attack by 1."
    },
    {
      "faction": "Drukhari",
      "rule": "Monomolecular Edges",
      "text": "Each time a Horde Drukhari model makes a melee attack, improve the AP of that attack by 1."
    },
    {
      "faction": "Necrons",
      "rule": "We're So Back",
      "text": "Horde Necron non-Character Infantry, Beast, and Swarm models have the Feel No Pain 5+ ability."
    },
    {
      "faction": "T'au Empire",
      "rule": "Glasses",
      "text": "When a Horde T'au Empire unit is selected to shoot, roll one D6: on a 4+, improve the Ballistic Skill characteristic of their ranged weapons by 1."
    },
    {
      "faction": "Orks",
      "rule": "High (Green) Tide",
      "text": "On the third battle round reveal one additional Misery card, add 1 to Spawn Rolls, and add 3\" to the Move characteristics of Horde Orks models."
    },
    {
      "faction": "Leagues of Votann",
      "rule": "Grudge Game",
      "text": "Whenever an unmarked unit destroys a Horde Leagues of Votann unit, mark it. Horde Leagues of Votann models add 1 to Hit rolls and 1 to Wound rolls against marked units."
    },
    {
      "faction": "Tyranids",
      "rule": "Neurons Activated",
      "text": "Each time a Horde Tyranids unit suffers a Battle-shock test, take that test on 3D6 instead of 2D6. Each time a Horde Tyranids model makes a melee attack, add 1 to the Strength characteristic of that attack."
    },
    {
      "faction": "Genestealer Cults",
      "rule": "Should Have Just Been a 5+ FNP",
      "text": "Whenever a Horde Genestealer Cults Infantry or Mounted unit is destroyed, roll one D6. On a 5+ set that unit aside. At the start of the next battle round after Spawning the Horde, set up an identical unit (ignoring any previously attached characters) on the battlefield in any Spawning Zone following all Spawning unit placement rules. (See Horde Mode Rules Section 4.5)"
    }
  ],
  "spawn": [
    {
      "faction": "Space Marines",
      "notes": [
        "SPACE MARINE SPECIFIC: FOR LEADER UNITS JUST MOVE UP ONE TIER AND ADD VALID LEADER (Or double leader if you're brave.) (This is to make this remotely readable.)",
        "Unmodified 2 is always \"No Spawn\"",
        "Rounds 3 and 4 +1 to Horde Spawn rolls.",
        "Round 5 +2 to Horde Spawn rolls.",
        "You may instead choose to spawn 2 units from the tier below the rolled tier instead. This can help find valid units to spawn and help give a horde feel in late game.",
        "If there are units missing in this table you wish to play with, the general layout is: 3-4 = 75~ points or less, 5-6 80-170 points, 7-9 175-295 points, 10+ 300+ points.",
        "The term \"(full)\" is any valid unit on the spawning table for that transport to carry. Decide what to fill it with at your discretion. 10 Terminators with a Leader in a Land Raider is the same entry as 5 Intercessors without a leader."
      ],
      "brackets": [
        {
          "range": "3-4",
          "units": [
            "Eliminator Squad (3)",
            "Lieutenant with Combi (1)",
            "Techmarine (1)",
            "Scout Squad (5)",
            "Invader ATV",
            "Assault Intercessor (5)",
            "Firestrike Servo Turrets (1)",
            "Suppressor Squad (3)"
          ]
        },
        {
          "range": "5-6",
          "units": [
            "Aggressor Squad (3)",
            "Assault Intercessor (10)",
            "Assault Intercessors with Jump Packs (5)",
            "Ballistus Dreadnought (1)",
            "Blade Guard Veteran (3)",
            "Centurion Assault Squad (3)",
            "Company Heroes (4) * Must attach Captain",
            "Devastator Squad (5)",
            "Dreadnought (1)",
            "Eradicator Squad (3)",
            "Firestrike Servo Turrets (2)",
            "Gladiator Lancer (1)",
            "Gladiator Reaper (1)",
            "Gladiator Valiant (1)",
            "Heavy Intercessor Squad (5)",
            "Hellblaster Squad (5)",
            "Inceptor Squad (3)",
            "Incursor Squad (5)",
            "Incursor Squad (10)",
            "Infernus Squad (5)",
            "Infernus Squad (10)",
            "Infiltrator Squad (5)",
            "Intercessor Squad (5)",
            "Intercessor Squad (10)",
            "Invictor Tactical Warsuit (1)",
            "Outrider Squad (3)",
            "Predator Annihilator (1)",
            "Predator Destructor (1)",
            "Razorback (1)",
            "Reiver Squad (5)",
            "Reiver Squad (10)",
            "Scout Squad (10)",
            "Sternguard Veteran Squad (5)",
            "Stormhawk Interceptor",
            "Tactical Squad (10)",
            "Stormtalon Gunship",
            "Vanguard Veteran Squad Jump Packs (5)",
            "Whirlwind (1)",
            "Outrider Squad (3) + Invader ATV (1)"
          ]
        },
        {
          "range": "7-9",
          "units": [
            "Impulsor (Full)",
            "Aggressor Squad (6)",
            "Assault Intercessors with Jump Packs (10)",
            "Bladeguard Veteran Squad (6)",
            "Brutalis Dreadnought (1)",
            "Centurion Devastator Squad (3)",
            "Desolation Squad (5)",
            "Devastator Squad (10)",
            "Eradicator Squad (6)",
            "Hammerfall Bunker (1)",
            "Heavy Intercessor Squad (10)",
            "Hellblaster Squad (10)",
            "Inceptor Squad (6)",
            "Infiltrator Squad (10)",
            "Land Raider (1)",
            "Land Raider Crusader (1)",
            "Land Raider Redeemer (1)",
            "Outrider Squad (6)",
            "Outrider Squad (6) + Invader ATV (1)",
            "Redemptor Dreadnought (1)",
            "Repulsor (1)",
            "Repulsor Executioner (1)",
            "Sternguard Veteran Squad (10)",
            "Stormraven Gunship (1)",
            "Terminator Assault Squad (5)",
            "Terminator Squad (5)",
            "Vanguard Veteran Squad With Jump Packs (10)",
            "Vindicator (1)",
            "Rhino (Full)",
            "Razorback (Full)",
            "Drop Pod (Full)"
          ]
        },
        {
          "range": "10+",
          "units": [
            "Centurion Assault Squad (6)",
            "Centurion Devastator Squad (6)",
            "Roboute Guilliman (1)",
            "Terminator Assault Squad (10)",
            "Terminator Squad (10)",
            "10 Terminators + Leader",
            "Land Raider (Full)"
          ]
        }
      ]
    },
    {
      "faction": "Adepta Sororitas",
      "notes": [
        "Unmodified 2 is always \"No Spawn\"",
        "Rounds 3 and 4 +1 to Horde Spawn rolls.",
        "Round 5 +2 to Horde Spawn rolls.",
        "You may instead choose to spawn 2 units from the tier below the rolled tier instead. This can help find valid units to spawn and help give a horde feel in late game.",
        "If there are units missing in this table you wish to play with, the general layout is: 3-4 = 75~ points or less, 5-6 80-170 points, 7-9 175-295 points, 10+ 300+ points.",
        "The term \"(full)\" is any valid unit on the spawning table for that transport to carry. Decide what to fill it with at your discretion. 10 Terminators with a Leader in a Land Raider is the same entry as 5 Intercessors without a leader."
      ],
      "brackets": [
        {
          "range": "3-4",
          "units": [
            "Mortifier (1)",
            "Penitent Engine (1)",
            "Crusader (2)",
            "Death Cult Assassins (2)",
            "Arco-flagellants (3)",
            "Celestian Sacresants(5)",
            "Dogmata",
            "Rhino (Empty)"
          ]
        },
        {
          "range": "5-6",
          "units": [
            "Aestred Thurga",
            "Arco-flagellants (10)",
            "Battle Sister Squad",
            "Castigator",
            "Celestian Sacresants (10)",
            "Demonifuge",
            "Dominion Squad (10)",
            "Mortifier (2)",
            "Penitent Engines (2)",
            "Retributors (10)",
            "Repentia Squad (5)",
            "Sister Novitiate Squad (10)",
            "Seraphim Squad (5)",
            "Seraphim Squad (10)",
            "Zephyrim Squad (5)",
            "10 Battle Sisters + Leader",
            "5 Celestian Sacresants + Leader",
            "10 Dominions + Leader",
            "Daemonifuge",
            "5 Retributors + Leader",
            "10 Arco Flagellants + Leader",
            "Immolator (Empty)"
          ]
        },
        {
          "range": "7-9",
          "units": [
            "10 Seraphim + Leader",
            "Paragon Warsuits",
            "Triumph of Saint Katharine",
            "10 Sacresants + Leader",
            "Immolator (Full)",
            "Rhino (Full)",
            "Exorcist",
            "Zephyrim Squad (10)",
            "Morvenn Vahl",
            "Saint Celestine",
            "Repentia Squad (10)"
          ]
        },
        {
          "range": "10+",
          "units": [
            "Morvenn Vahl + 3 Paragon Warsuits",
            "10 Zephyrim + Leader",
            "Saint Celestine + 10 Seraphim",
            "Saint Celestine + 10 Zephyrim",
            "Triumph + Battle Sister Squad"
          ]
        }
      ]
    },
    {
      "faction": "Adeptus Mechanicus",
      "notes": [
        "Unmodified 2 is always \"No Spawn\"",
        "Rounds 3 and 4 +1 to Horde Spawn rolls.",
        "Round 5 +2 to Horde Spawn rolls.",
        "You may instead choose to spawn 2 units from the tier below the rolled tier instead. This can help find valid units to spawn and help give a horde feel in late game.",
        "If there are units missing in this table you wish to play with, the general layout is: 3-4 = 75~ points or less, 5-6 80-170 points, 7-9 175-295 points, 10+ 300+ points.",
        "The term \"(full)\" is any valid unit on the spawning table for that transport to carry. Decide what to fill it with at your discretion. 10 Terminators with a Leader in a Land Raider is the same entry as 5 Intercessors without a leader."
      ],
      "brackets": [
        {
          "range": "3-4",
          "units": [
            "5 corpuscarii electro-priests",
            "5 fulgurite elctro-priests",
            "1 ironstrider ballistarii",
            "5 pteraxii skystalkers",
            "5 preaxii sterylizers",
            "3 serberys sulphurhounds",
            "4 servitors",
            "5 sicarian infiltrators",
            "5 sicarian ruststalkers",
            "1 sydonian dragoon",
            "3 serberys raiders",
            "The Tallest Boi"
          ]
        },
        {
          "range": "5-6",
          "units": [
            "archaeopter fusilave",
            "archaeopter stratoraptor",
            "archaeopter transvector",
            "10 corpuscarii electro-priests",
            "10 fulgurite elctro-priests",
            "2 ironstrider ballistarii",
            "3 kataphron breachers",
            "3 kataphron destroyers",
            "1 onager dunecrawler",
            "10 pteraxii skystalkers",
            "10 preaxii sterylizers",
            "6 serberys raiders",
            "6 serverys sulphurhounds",
            "10 sicarian infiltrators",
            "10 sicarian ruststalkers",
            "10 skitarii rangers",
            "10 skitarii vanguard",
            "1 skorpius dunerider",
            "2 sydonian dragoons",
            "10 skitarii rangers + Leader",
            "10 skitarii vanguard + Leader",
            "5 corpuscarii electro-priests + Leader",
            "5 fulgurite elctro-priests + Leader",
            "3 kataphron destroyers + Leader",
            "Bellisarius Cawl"
          ]
        },
        {
          "range": "7-9",
          "units": [
            "3 ironstrider ballistarii",
            "2 Kastelan Robots + Cybernetica Datasmith",
            "6 kataphron destroyers",
            "1 skorpius disintergrator",
            "3 kataphron breachers + Leader",
            "10 corpuscarii electro-priests + Leader",
            "10 fulgurite elctro-priests + Leader"
          ]
        },
        {
          "range": "10+",
          "units": [
            "6 kataphron breachers + Leader",
            "4 Kastelan Robots + Cybernetica Datasmith",
            "6 kataphron destroyers + Leader",
            "6 kataphron breachers"
          ]
        }
      ]
    },
    {
      "faction": "Adeptus Custodes",
      "notes": [
        "Unmodified 2 is always \"No Spawn\"",
        "Rounds 3 and 4 +1 to Horde Spawn rolls.",
        "Round 5 +2 to Horde Spawn rolls.",
        "You may instead choose to spawn 2 units from the tier below the rolled tier instead. This can help find valid units to spawn and help give a horde feel in late game.",
        "If there are units missing in this table you wish to play with, the general layout is: 3-4 = 75~ points or less, 5-6 80-170 points, 7-9 175-295 points, 10+ 300+ points.",
        "The term \"(full)\" is any valid unit on the spawning table for that transport to carry. Decide what to fill it with at your discretion. 10 Terminators with a Leader in a Land Raider is the same entry as 5 Intercessors without a leader."
      ],
      "brackets": [
        {
          "range": "3-4",
          "units": [
            "Prosecutors (4)",
            "Vigilators (4)",
            "Witchseekers (4)",
            "Prosecutors (5)",
            "Vigilators (5)",
            "Witchseekers (5)",
            "Knight-Centura"
          ]
        },
        {
          "range": "5-6",
          "units": [
            "Prosecutors (9)",
            "Prosecutors (10)",
            "Vigilators (9)",
            "Witchseekers (9)",
            "Prosecutors (4) + Leader",
            "Prosecutors (5) + Leader",
            "Pallas Grav-attack",
            "Contemptor-Achillus Dreadnought",
            "Vertus Praetors (2)"
          ]
        },
        {
          "range": "7-9",
          "units": [
            "Contemptor-Galatus Dreadnought",
            "Venatari Custodians (3)",
            "Aquilon Custodians (3)",
            "Caladius Grav-tank",
            "Sagittarum Custodians (5)",
            "Telemon Heavy Dreadnought",
            "Agamatus Custodians (3)",
            "Prosecutors (10) + Leader",
            "Venerable Contemptor Dreadnought",
            "Vigilators (9) + Leader",
            "Witchseekers (9) + Leader",
            "Witchseekers (10) + Leader",
            "Custodian Guard (4)",
            "Vigilators (10) + Leader",
            "Allarus Custodians (3)",
            "Custodian Wardens (4)",
            "Vertus Praetors (3)",
            "Custodian Guard (5)",
            "Custodian Wardens (5)",
            "Allarus Custodians (2) + Leader",
            "Anathema Rhino (Full)",
            "Vertus Praetors (2) + Leader"
          ]
        },
        {
          "range": "10+",
          "units": [
            "Custodian Guard with Spears (5)",
            "Sagittarum Custodians (5) + Leader",
            "Aquilion Custodians (3) + Leader",
            "Venatari Custodians (6)",
            "Agamatus Custodians (3) + Leader",
            "Custodian Guard with Spears (5) + Leader",
            "Agamatus Custodians (6)",
            "Aquilion Custodians (6) + Leader",
            "Ares Gunship",
            "Custodian Wardens (4) + Leader",
            "Custodian Guard (4) + Leader",
            "Allarus Custodians (5)",
            "Allarus Custodians (3) + Leader",
            "Custodian Wardens (4) + Leader",
            "Custodian Guard (5) + Leader",
            "Allarus Custodians (6)",
            "Vertus Praetors (3) + Leader",
            "Custodian Wardens (5) + Leader",
            "Allarus Custodians (5) + Leader",
            "Venerable Land Raider (Full)"
          ]
        }
      ]
    },
    {
      "faction": "Grey Knights",
      "notes": [
        "Unmodified 2 is always \"No Spawn\"",
        "Rounds 3 and 4 +1 to Horde Spawn rolls.",
        "Round 5 +2 to Horde Spawn rolls.",
        "You may instead choose to spawn 2 units from the tier below the rolled tier instead. This can help find valid units to spawn and help give a horde feel in late game.",
        "If there are units missing in this table you wish to play with, the general layout is: 3-4 = 75~ points or less, 5-6 80-170 points, 7-9 175-295 points, 10+ 300+ points.",
        "The term \"(full)\" is any valid unit on the spawning table for that transport to carry. Decide what to fill it with at your discretion. 10 Terminators with a Leader in a Land Raider is the same entry as 5 Intercessors without a leader."
      ],
      "brackets": [
        {
          "range": "3-4",
          "units": [
            "Tech Marine",
            "Chaplain",
            "Castellan Crowe"
          ]
        },
        {
          "range": "5-6",
          "units": [
            "Brotherhood Champion",
            "Razorback",
            "Librarian",
            "5 Strike Squad",
            "5 Purifier Squad",
            "5 Interceptor Squad",
            "5 Purgation Squad",
            "GK Venerable Dread",
            "Stormhawk Interceptor",
            "Stormtalon Gunship",
            "4 Servitors with Techmarine"
          ]
        },
        {
          "range": "7-9",
          "units": [
            "5 Strike Squad + Leader",
            "5 Purifier Squad + Leader",
            "5 Purgation Squad + Leader",
            "5 Brotherhood Terminators + Leader",
            "5 Paladins + Leader",
            "Nemesis Dreadknight",
            "Grandmaster Dreadknight",
            "5 Brotherhood Terminators",
            "5 Paladins",
            "10 Strike Squad",
            "10 Purifier Squad",
            "Land Raider (Empty)",
            "Stormraven Gunship",
            "10 Purgation Squad",
            "10 Interceptor Squad",
            "Razorback (Full)"
          ]
        },
        {
          "range": "10+",
          "units": [
            "10 Strike Squad + Leader",
            "10 Purifier Squad + Leader",
            "10 Purgation Squad + Leader",
            "10 Brotherhood Terminators + Leader",
            "10 Paladins + Leader",
            "10 Brotherhood Terminators",
            "10 Paladins",
            "Land Raider (Full)",
            "Rhino (Full)"
          ]
        }
      ]
    },
    {
      "faction": "Imperial Guard",
      "notes": [
        "Unmodified 2 is always \"No Spawn\"",
        "Rounds 3 and 4 +1 to Horde Spawn rolls.",
        "Round 5 +2 to Horde Spawn rolls.",
        "You may instead choose to spawn 2 units from the tier below the rolled tier instead. This can help find valid units to spawn and help give a horde feel in late game.",
        "If there are units missing in this table you wish to play with, the general layout is: 3-4 = 75~ points or less, 5-6 80-170 points, 7-9 175-295 points, 10+ 300+ points.",
        "The term \"(full)\" is any valid unit on the spawning table for that transport to carry. Decide what to fill it with at your discretion. 10 Terminators with a Leader in a Land Raider is the same entry as 5 Intercessors without a leader."
      ],
      "brackets": [
        {
          "range": "3-4",
          "units": [
            "Imperial Guard Specific: ALL INFANTRY SQUAD LISTED CAN BE ANY SPECIAL VARIANT (Krieg/Catachan/Cadian etc) WITH MATCHING LEADER WHEN APPLICABLE",
            "Armored Sentinel (1)",
            "Rough Riders (5)",
            "Cadian Castellan",
            "Cadian Command Squad",
            "Chimera",
            "Commissar",
            "Heavy Weapons Squad",
            "Infantry Squad (10)",
            "Iron Hand Straken",
            "Munitorum Servitors",
            "Nork Deddog",
            "Ogryn Bodyguard",
            "Ogryn Squad (3)",
            "Platoon Command Squad",
            "Primaris Psyker",
            "Ratling Snipers",
            "Regimental Attaches",
            "Regimental Enginseer",
            "Regimental Preacher",
            "Scout Sentinel (1)",
            "Sergeant Harker",
            "Sly Marbo",
            "Taurox",
            "Tempestus Scions (5)",
            "Ursula Creed"
          ]
        },
        {
          "range": "5-6",
          "units": [
            "Tempestus Scions (5) + Double Leader",
            "Tempestus Scions (10) + Leader",
            "Infantry Squad (10) + Leader",
            "Infantry Squad (20) + Leader",
            "Kasrkin + Leader",
            "Regimental Enginseer + Servitors",
            "Aegis Defense Line",
            "Armored Sentinels (x2)",
            "Rough Riders (10)",
            "Basillisk",
            "Bullgryn Squad (3)",
            "Bullgryn Squad (6)",
            "Deathstrike",
            "Field Ordnance Battery",
            "Gaunt's Ghosts",
            "Hellhound",
            "Hydra",
            "Infantry Squad (20)",
            "Kasrkin",
            "Leman Russ Eradicator",
            "Leman Russ Punisher",
            "Leman Russ Vanquisher",
            "Lord Solar Leontus",
            "Manticore",
            "Militarum Tempestus Command Squad",
            "Ogryn Squad (6)",
            "Scout Sentinels (x2)",
            "Taurox Prime",
            "Tempestus Scions (10)",
            "Wyvern"
          ]
        },
        {
          "range": "7-9",
          "units": [
            "Armored Sentinels (3)",
            "Leman russ Battle Tank",
            "Leman Russ Demolisher",
            "Leman Russ Executioner",
            "Leman Russ Exterminator",
            "Rogal Dorn Battle Tank",
            "Scout Sentinels (3)",
            "Tank Commander",
            "Valkyrie",
            "Lord Solar + Attilan Rough Riders (5)",
            "Lord Solar + Attilan Rough Riders (10)",
            "Lord Solar + Infantry Squad (10)",
            "Lord Solar + Infantry Squad (20)",
            "Lord Solar + Kasrkin",
            "Ursula Creed + Infantry Squad (20)",
            "Iron Hand Straken + Catachan Jungle Fighters (20) + Platoon Command Squad",
            "Infantry Squad (20) + Double Leader",
            "Tempestus Scions (10) + Leader",
            "Infantry Squad (10) + Double Leader",
            "Chimera (full)"
          ]
        },
        {
          "range": "10+",
          "units": [
            "Baneblade",
            "Banehammer",
            "Banesword",
            "Doomhammer",
            "Hellhammer",
            "Shadowsword",
            "Stormlord",
            "Infantry x20 + Lord Solar + Matching Command Squad",
            "Lord Solar + Militarum Tempestus Command Squad + Tempestus Scions (10)"
          ]
        }
      ]
    },
    {
      "faction": "Imperial Knights",
      "notes": [
        "Unmodified 2 is always \"No Spawn\"",
        "Rounds 3 and 4 +1 to Horde Spawn rolls.",
        "Round 5 +2 to Horde Spawn rolls.",
        "You may instead choose to spawn 2 units from the tier below the rolled tier instead. This can help find valid units to spawn and help give a horde feel in late game.",
        "If there are units missing in this table you wish to play with, the general layout is: 3-4 = 75~ points or less, 5-6 80-170 points, 7-9 175-295 points, 10+ 300+ points.",
        "The term \"(full)\" is any valid unit on the spawning table for that transport to carry. Decide what to fill it with at your discretion. 10 Terminators with a Leader in a Land Raider is the same entry as 5 Intercessors without a leader."
      ],
      "brackets": [
        {
          "range": "3-4",
          "units": []
        },
        {
          "range": "5-6",
          "units": [
            "Armiger Helverin",
            "Armiger Warglaive",
            "Armiger Moirax"
          ]
        },
        {
          "range": "7-9",
          "units": []
        },
        {
          "range": "10+",
          "units": [
            "Canis Rex",
            "Knight Castellan",
            "Knight Crusader",
            "Knight Errant",
            "Knight Gallant",
            "Knight Paladin",
            "Knight Preceptor",
            "Knight Valiant",
            "Knight Warden",
            "Cerastus Knight Acheron",
            "Cerastus Knight Atrapos",
            "Cerastus Knight Castigator",
            "Cerastus Knight Lancer",
            "Questoris Knight Magera",
            "Questoris Knight Styrix",
            "Acastus Knight Asterius",
            "Acastus Knight Porphyrion"
          ]
        }
      ]
    },
    {
      "faction": "Chaos Knights",
      "notes": [
        "Unmodified 2 is always \"No Spawn\"",
        "Rounds 3 and 4 +1 to Horde Spawn rolls.",
        "Round 5 +2 to Horde Spawn rolls.",
        "You may instead choose to spawn 2 units from the tier below the rolled tier instead. This can help find valid units to spawn and help give a horde feel in late game.",
        "If there are units missing in this table you wish to play with, the general layout is: 3-4 = 75~ points or less, 5-6 80-170 points, 7-9 175-295 points, 10+ 300+ points.",
        "The term \"(full)\" is any valid unit on the spawning table for that transport to carry. Decide what to fill it with at your discretion. 10 Terminators with a Leader in a Land Raider is the same entry as 5 Intercessors without a leader."
      ],
      "brackets": [
        {
          "range": "3-4",
          "units": []
        },
        {
          "range": "5-6",
          "units": [
            "War Dog Brigand",
            "War Dog Executioner",
            "War Dog Huntsman",
            "War Dog Karnivore",
            "War Dog Stalker",
            "War Dog Moirax"
          ]
        },
        {
          "range": "7-9",
          "units": []
        },
        {
          "range": "10+",
          "units": [
            "Knight Abominant",
            "Knight Desecrator",
            "Knight Despoiler",
            "Knight Rampager",
            "Knight Tyrant",
            "Chaos Cerastus Knight Acheron",
            "Chaos Cerastus Knight Atrapos",
            "Chaos Cerastus Knight Castigator",
            "Chaos Cerastus Knight Lancer",
            "Chaos Questoris Knight Magaera",
            "Chaos Questoris Knight Styrix",
            "Chaos Acastus Knight Asterius",
            "Chaos Acastus Knight Porphyrion"
          ]
        }
      ]
    },
    {
      "faction": "Chaos Space Marines",
      "notes": [
        "Unmodified 2 is always \"No Spawn\"",
        "Rounds 3 and 4 +1 to Horde Spawn rolls.",
        "Round 5 +2 to Horde Spawn rolls.",
        "You may instead choose to spawn 2 units from the tier below the rolled tier instead. This can help find valid units to spawn and help give a horde feel in late game.",
        "If there are units missing in this table you wish to play with, the general layout is: 3-4 = 75~ points or less, 5-6 80-170 points, 7-9 175-295 points, 10+ 300+ points.",
        "The term \"(full)\" is any valid unit on the spawning table for that transport to carry. Decide what to fill it with at your discretion. 10 Terminators with a Leader in a Land Raider is the same entry as 5 Intercessors without a leader."
      ],
      "brackets": [
        {
          "range": "3-4",
          "units": [
            "Chaos Lord",
            "Chaos Spawn",
            "Cultist Mob (10)",
            "Dark Commune",
            "Dark Apostle",
            "Master of Executions",
            "Sorcerer",
            "Traitor Enforcer",
            "Traitor Guardsmen",
            "Warpsmith"
          ]
        },
        {
          "range": "5-6",
          "units": [
            "Accursed Cultist (8)",
            "Chaos Bikers (3)",
            "Chaos Bikers (6)",
            "Chaos Terminator Lord",
            "Chaos Pred. A",
            "Chaos Pred. D",
            "Chosen (5)",
            "Cultist Mob (20)",
            "Cypher",
            "Fabius Bile",
            "Felgore Beastmen",
            "Haarken Worldclaimer",
            "Master of Executions",
            "Havocs",
            "Helbrute",
            "Huron Blackheart",
            "Legionaries",
            "Lucius the Eternal",
            "Master of Possession",
            "Maulerfiend",
            "Noctilith Crown",
            "Noise Marines (5)",
            "Noise Marines (10)",
            "Obliterators (2)",
            "Possessed (5)",
            "Raptors (5)",
            "Terminator Sorcerer",
            "Venomcrawler",
            "Warp Talons (5)",
            "Enforcer+Guard",
            "Chaos Lord + 5 Legionaries",
            "Dark Apostle + 10 Cultists",
            "Dark Apostle + 5 Legionaries",
            "Dark Apostle + 8 accursed Cultists",
            "Dark Commune + 10 Cultists",
            "Dark Commune + 20 Cultists",
            "Dark Commune + 8 Accursed Cultists",
            "Master of Executions + 5 Legionaries",
            "Huron + 5 Legionaries",
            "Master of Executions + 5 Legionaries"
          ]
        },
        {
          "range": "7-9",
          "units": [
            "Chaos Terminators (5)",
            "Chaos Vindicator",
            "Chosen (10)",
            "Defiler",
            "Forgefiend",
            "Heldrake",
            "Daemon Prince",
            "Daemon Prince with wings",
            "Legionaries (10)",
            "Lord Discordant",
            "Possessed (10)",
            "Raptors (10)",
            "Vashtorr",
            "Warp Talons (10)",
            "5 Chosen + Leader",
            "10 Legionaries + Leader",
            "5 Termis + Leader",
            "20 Cultists + Leader",
            "16 Accursed Cultists + Leader",
            "5 Raptors + Leader",
            "10 Raptors + Leader",
            "5 Noise Marines + Leader",
            "10 Noise Marines + Leader",
            "Chaos Rhino (Full)"
          ]
        },
        {
          "range": "10+",
          "units": [
            "Chaos Terminators (10)",
            "Khorne Lord of Skulls",
            "Abaddon + 5 Terminators",
            "Abaddon + 10 Terminators",
            "Abaddon + Master of Executions + 5 Chosen",
            "Abaddon + Master of Executions + 10 Chosen",
            "Chaos Lord + 10 Termis",
            "Chaos Land Raider (Full)",
            "10 Chosen + Leader"
          ]
        }
      ]
    },
    {
      "faction": "Chaos Daemons",
      "notes": [
        "Unmodified 2 is always \"No Spawn\"",
        "Rounds 3 and 4 +1 to Horde Spawn rolls.",
        "Round 5 +2 to Horde Spawn rolls.",
        "You may instead choose to spawn 2 units from the tier below the rolled tier instead. This can help find valid units to spawn and help give a horde feel in late game.",
        "If there are units missing in this table you wish to play with, the general layout is: 3-4 = 75~ points or less, 5-6 80-170 points, 7-9 175-295 points, 10+ 300+ points.",
        "The term \"(full)\" is any valid unit on the spawning table for that transport to carry. Decide what to fill it with at your discretion. 10 Terminators with a Leader in a Land Raider is the same entry as 5 Intercessors without a leader."
      ],
      "brackets": [
        {
          "range": "3-4",
          "units": [
            "Screamers (3)",
            "Seekers (5)",
            "Beasts of Nurgle (1)",
            "Bloodmaster",
            "Changecaster",
            "Exalted Flamer",
            "Flesh Hounds (5)",
            "Fluxmaster",
            "Infernal Enrapturess",
            "Karanak",
            "Nurglings (3)",
            "Nurglings (6)",
            "Poxbringer",
            "Seeker Chariot (1)",
            "Sloppity Bilepiper",
            "Spoilpox Scrivener",
            "The Blue Scribes",
            "Tranceweaver",
            "Epidemius"
          ]
        },
        {
          "range": "5-6",
          "units": [
            "Beasts of Nurgle (2)",
            "Bloodcrushers (3)",
            "Bloodletters (10)",
            "Blue Horrors (10)",
            "Burning Chariot",
            "Contorted Epitome",
            "Daemonettes (10)",
            "Exalted Seeker Chariot",
            "Fateskimmer",
            "Fiends (3)",
            "Flamers (3)",
            "Flamers (6)",
            "Flesh Hounds (10)",
            "Hellflayer (1)",
            "Nurglings (9)",
            "Pink Horrors (10)",
            "Plague Drones (3)",
            "Plaguebearers (10)",
            "Rendmaster on Blood Throne",
            "Screamers (6)",
            "Seeker Chariots (2)",
            "Seekers (10)",
            "Skull Cannon",
            "Syll'esske",
            "The Changeling",
            "The Masque of Slaanesh",
            "Tormentbringer on Exalted Seeker Chariot",
            "Flesh Hounds (5) + Karanak",
            "Flamers (3) + Exalted Flamer",
            "Feculent Gnarlmaw"
          ]
        },
        {
          "range": "7-9",
          "units": [
            "Bloodcrushers (6)",
            "Daemon Prince of Chaos",
            "Daemon Prince of Chaos with Wings",
            "Fiends (6)",
            "Great Unclean One",
            "Hellflayer (2)",
            "Lord of Change",
            "Plague Drones (6)",
            "Rotigus",
            "Soul Grinder",
            "Bloodletters + Leader",
            "Bloodcrushers (3) + Leader",
            "Flesh Hounds (10) + Leader",
            "Screamers (6) + Leader",
            "Blue Horrors + Leader",
            "Pink Horrors + Leader",
            "Flamers (6) + Leader",
            "Plaguebearers + Leader",
            "Beasts of Nurgle (2) + Leader",
            "Daemonettes + Leader"
          ]
        },
        {
          "range": "10+",
          "units": [
            "Be'lakor",
            "Bloodthirster",
            "Keeper of Secrets",
            "Shalaxi Helbane",
            "Skarbrand",
            "Bloodcrushers (6) + Skullmaster",
            "Kairos Fateweaver"
          ]
        }
      ]
    },
    {
      "faction": "Thousand Sons",
      "notes": [
        "Unmodified 2 is always \"No Spawn\"",
        "Rounds 3 and 4 +1 to Horde Spawn rolls.",
        "Round 5 +2 to Horde Spawn rolls.",
        "You may instead choose to spawn 2 units from the tier below the rolled tier instead. This can help find valid units to spawn and help give a horde feel in late game.",
        "If there are units missing in this table you wish to play with, the general layout is: 3-4 = 75~ points or less, 5-6 80-170 points, 7-9 175-295 points, 10+ 300+ points.",
        "The term \"(full)\" is any valid unit on the spawning table for that transport to carry. Decide what to fill it with at your discretion. 10 Terminators with a Leader in a Land Raider is the same entry as 5 Intercessors without a leader."
      ],
      "brackets": [
        {
          "range": "3-4",
          "units": [
            "2 Chaos Spawn",
            "10 Thousand Sons Cultists",
            "3 Tzaangor Enlightened",
            "Tzaangor Shaman",
            "10 Tzaangors"
          ]
        },
        {
          "range": "5-6",
          "units": [
            "Ahriman on Disc of Tzeentch",
            "Exalted Sorcerer on Disc of Tzeentch",
            "Infernal Master",
            "Mutalix Vortex Beast",
            "5 Rubric Marines",
            "20 Thousand Sons Cultists",
            "Thousand Sons Forgefiend",
            "Thousand Sons Hellbrute",
            "Thousand Sons Maulerfiend",
            "Thousand Sons Predator Annihilator",
            "Thousand Sons Predator Destructor",
            "6 Tzaangor Enlightened",
            "20 Tzaangors",
            "10 Tzaangors w/Tzaangor Shaman",
            "3 Tzaangor Enlightened w/Tzaangor Shaman",
            "6 Tzaangor Enlightened w/Tzaangor Shaman"
          ]
        },
        {
          "range": "7-9",
          "units": [
            "10 Rubric Marines",
            "5 Scarab Occult Terminators",
            "Thousand Sons Daemon Prince",
            "Thousand Sons Daemon Prince With Wings",
            "Thousand Sons Defiler",
            "Thousand Sons Heldrake",
            "Thousand Sons Land Raider",
            "Thousand Sons Vindicator",
            "5 Rubric Marines + Leader",
            "20 Tzaangors w/Tzaangor Shaman"
          ]
        },
        {
          "range": "10+",
          "units": [
            "Magnus the Red",
            "10 Scarab Occult Terminators",
            "10 Rubric Marines + Leader",
            "5 Scarab Occult Terminators + Leader",
            "10 Scarab Occult Terminators + Leader",
            "Rhino (Full)",
            "Land Raider (Full)"
          ]
        }
      ]
    },
    {
      "faction": "Death Guard",
      "notes": [
        "Unmodified 2 is always \"No Spawn\"",
        "Rounds 3 and 4 +1 to Horde Spawn rolls.",
        "Round 5 +2 to Horde Spawn rolls.",
        "You may instead choose to spawn 2 units from the tier below the rolled tier instead. This can help find valid units to spawn and help give a horde feel in late game.",
        "If there are units missing in this table you wish to play with, the general layout is: 3-4 = 75~ points or less, 5-6 80-170 points, 7-9 175-295 points, 10+ 300+ points.",
        "The term \"(full)\" is any valid unit on the spawning table for that transport to carry. Decide what to fill it with at your discretion. 10 Terminators with a Leader in a Land Raider is the same entry as 5 Intercessors without a leader."
      ],
      "brackets": [
        {
          "range": "3-4",
          "units": [
            "Biologus Putrifier",
            "DG Chaos Lord",
            "DG Chaos Spawn (2)",
            "DG Cultists (10)",
            "DG Icon Bearer",
            "DG Rhino",
            "DG Sorcerer in Term Armour",
            "Malignant Plaguecaster",
            "Poxwalkers (10)"
          ]
        },
        {
          "range": "5-6",
          "units": [
            "Blightlord Terms (5)",
            "DG Chaos Lord in Term Armour",
            "DG Cultists (20)",
            "DG Daemon Prince",
            "DG Helbrute",
            "DG Predator Annihilator",
            "DG Predator Destructor",
            "Deathshroud Terms (3)",
            "Foetid Bloat-Drone",
            "Lord of Contagion",
            "Lord of Virulence",
            "Miasmic Malignifier",
            "Myphitic Blight-Haulers (1)",
            "Plague Marines (5)",
            "Plague Marines (7)",
            "Plague Marines (10)",
            "Plagueburst Crawler",
            "Poxwalkers (20)",
            "Typhus",
            "Typhus + Poxwalkers (10)",
            "Plague Marines (5) + Leader",
            "Plague Marines (7) + Leader"
          ]
        },
        {
          "range": "7-9",
          "units": [
            "DG Daemon Prince with Wings",
            "DG Defiler",
            "DG Land Raider",
            "Deathshroud Terms (6)",
            "Myphitic Blight-Haulers (2)",
            "Typhus + Poxwalkers (20)",
            "Typhus + Deathshroud Terms (3)",
            "Blightlord Terms (5) + Leader",
            "Deathshrouhd Terms (3) + Leader",
            "Plague Marines (10) + Leader",
            "Plague Marines (5) + Double Leader",
            "Plague Marines (7) + Double Leader",
            "Rhino (Full)"
          ]
        },
        {
          "range": "10+",
          "units": [
            "Blightlord Terms (10)",
            "Mortarion",
            "Myphitic Blight-Haulers (3)",
            "Deathshroud Terms (6) + Leader",
            "Blightlord Terms (10) + Leader",
            "Plague Marines (10) + Leader",
            "DG Land Raider (Full)"
          ]
        }
      ]
    },
    {
      "faction": "World Eaters",
      "notes": [
        "Unmodified 2 is always \"No Spawn\"",
        "Rounds 3 and 4 +1 to Horde Spawn rolls.",
        "Round 5 +2 to Horde Spawn rolls.",
        "You may instead choose to spawn 2 units from the tier below the rolled tier instead. This can help find valid units to spawn and help give a horde feel in late game.",
        "If there are units missing in this table you wish to play with, the general layout is: 3-4 = 75~ points or less, 5-6 80-170 points, 7-9 175-295 points, 10+ 300+ points.",
        "The term \"(full)\" is any valid unit on the spawning table for that transport to carry. Decide what to fill it with at your discretion. 10 Terminators with a Leader in a Land Raider is the same entry as 5 Intercessors without a leader."
      ],
      "brackets": [
        {
          "range": "3-4",
          "units": [
            "Jakhals (10)",
            "WE Chaos Spawn (2)"
          ]
        },
        {
          "range": "5-6",
          "units": [
            "Eightbound (3)",
            "Exalted Eightbound (3)",
            "Jakhals (20)",
            "Khorne Berzerkers (5)",
            "Khârn the Betrayer",
            "Lord Invocatus",
            "WE Forgefiend",
            "WE Hellbrute",
            "WE Lord on Juggernaut",
            "WE Master of Executions",
            "WE Maulerfiend",
            "WE Predator Annihilator",
            "WE Predator Destructor"
          ]
        },
        {
          "range": "7-9",
          "units": [
            "Khorne Berzerkers (10)",
            "WE Daemon Prince",
            "WE Daemon Prince w/ Wings",
            "WE Defiler",
            "WE Heldrake",
            "WE Land Raider",
            "WE Terminator Squad (5)",
            "Khârn the Betrayer + Khorne Berzerkers (5)",
            "Lord Invocatus + Khorne Berzerkers (5)",
            "WE Lord on Juggernaut + Eightbound (3)",
            "WE Lord on Juggernaut + Exalted Eightbound (3)",
            "WE Lord on Juggernaut + Khorne Berzerkers (5)",
            "WE Master of Executions + Khorne Berzerkers (5)"
          ]
        },
        {
          "range": "10+",
          "units": [
            "Angron",
            "Eightbought (6)",
            "Exalted Eightbound (6)",
            "Khorne Lord of Skulls",
            "WE Terminator Squad (10)",
            "Khârn the Betrayer + Khorne Berzerkers (10)",
            "Lord Invocatus + Eightbound (3)",
            "Lord Invocatus + Eightbound (6)",
            "Lord Invocatus + Exalted Eightbound (3)",
            "Lord Invocatus + Exalted Eightbound (6)",
            "Lord Invocatus + Khorne Berzerkers (10)",
            "WE Lord on Juggernaut + Eightbound (6)",
            "WE Lord on Juggernaut + Exalted Eightbound (6)",
            "WE Lord on Juggernaut + Khorne Berzerkers (10)",
            "WE Master of Executions + Khorne Berzerkers (10)",
            "WE Rhino (Full)",
            "WE Land Raider (Full)"
          ]
        }
      ]
    },
    {
      "faction": "Aeldari",
      "notes": [
        "Unmodified 2 is always \"No Spawn\"",
        "Rounds 3 and 4 +1 to Horde Spawn rolls.",
        "Round 5 +2 to Horde Spawn rolls.",
        "You may instead choose to spawn 2 units from the tier below the rolled tier instead. This can help find valid units to spawn and help give a horde feel in late game.",
        "If there are units missing in this table you wish to play with, the general layout is: 3-4 = 75~ points or less, 5-6 80-170 points, 7-9 175-295 points, 10+ 300+ points.",
        "The term \"(full)\" is any valid unit on the spawning table for that transport to carry. Decide what to fill it with at your discretion. 10 Terminators with a Leader in a Land Raider is the same entry as 5 Intercessors without a leader."
      ],
      "brackets": [
        {
          "range": "3-4",
          "units": [
            "Autarch",
            "5 Corsair Voidreavers",
            "5 Dire Avengers",
            "Nightspear",
            "5 Rangers",
            "Shadowseer",
            "Spiritseer",
            "5 Striking Skorpions",
            "5 Troupe",
            "Troupe Master",
            "Warlock",
            "2 Warlock Conclave",
            "Warlock Skyrunner",
            "5 Swooping Hawks"
          ]
        },
        {
          "range": "5-6",
          "units": [
            "Asurmen",
            "Autarch Skyrunner",
            "Autarch Wayleaper",
            "Baharroth",
            "10 man Corsair Voidreavers",
            "5 man Corsair Voidscarred",
            "5 man Dark Reapers",
            "10 man Dark Reapers",
            "Death Jester",
            "10 man Dire Avengers",
            "Eldrad Ulthran",
            "Falcon",
            "Farseer",
            "Farseer Skyrunner",
            "5 man Fire Dragons",
            "10 man Fire Dragons",
            "Fuegan",
            "Guardian Defenders",
            "Hemlock Wraithfighter",
            "5 man Howling Banshees",
            "10 man Howling Banshees",
            "Jain Zar",
            "Karandras",
            "Maugan Ra",
            "Prince Yriel",
            "10 man Rangers",
            "3 model Shining Spears",
            "3 model Shroud Runners",
            "6 model Shroud Runners",
            "2 model Skyweavers",
            "Solitaire",
            "Starweaver",
            "Storm Guardians",
            "10 man Striking Scorpions",
            "10 man Swooping Hawks",
            "Support Platforms",
            "The Visarch",
            "6 man Troupe",
            "11 man Troupe",
            "Voidweaver",
            "Vyper",
            "War Walker",
            "4 Warlock Conclave",
            "2 model Warlock Skyrunner Conclave",
            "3 model Warlock Skyrunner Conclave",
            "5 man Warp Spiders",
            "Wave Serpent",
            "3 Windriders",
            "6 Windriders",
            "5 Wraithblades",
            "5 Wraithguard",
            "Wraithlord",
            "Yvraine",
            "5 Rangers + Illic Nightspear",
            "3 Windriders + Leader",
            "6 Troupes + Leader"
          ]
        },
        {
          "range": "7-9",
          "units": [
            "10 Corsair Voidscarrred",
            "Fire Prism",
            "Night Spinner",
            "6 man Shining Spears",
            "4 Skyweavers",
            "12 man Troupe",
            "10 man Warp Spiders",
            "9 Windriders",
            "6 Windrunners + Leader",
            "11 Troupe + Leader",
            "12 Troupe + Leader",
            "5 Dire Avengers + Asurmen",
            "5 Swooping Hawks + Baharroth",
            "Guradian Defenders + Leader",
            "Storm Guardians + Leader",
            "Farseer + 4 Warlock Conclave",
            "Fuegan + 5 Fire Dragons",
            "Karandras + 5 Striking Scorpions",
            "Karandras + 10 Striking Scorpions",
            "Maugan Ra + 5 Dark Reapers",
            "Prince Yriel + 5 Corsair Voidscarred",
            "Starweaver (Full)",
            "Webway Gate"
          ]
        },
        {
          "range": "10+",
          "units": [
            "Avatar of Khaine",
            "The Yncarne",
            "10 Wraithblades",
            "10 Wraithguard",
            "Wraithknight",
            "10 Dire Avengers + Asurmen",
            "9 Windriders + Leader",
            "10 Swooping Hawks + Baharroth",
            "Fuegan + 10 Fire Dragons",
            "Maugan Ra + 10 Dark Reapers",
            "Spiritseer + 10 Wraithblades",
            "Spiritseer + 10 Wraithguard",
            "Yvraine + 10 Corsair Voidscarred",
            "Jain Zar + 10 Howling Banshees",
            "Yvraine + 12 Troupes",
            "The Visarch + 10 Corsair Voidscarred",
            "The Visarch + 12 Troupes"
          ]
        }
      ]
    },
    {
      "faction": "Drukhari",
      "notes": [
        "Unmodified 2 is always \"No Spawn\"",
        "Rounds 3 and 4 +1 to Horde Spawn rolls.",
        "Round 5 +2 to Horde Spawn rolls.",
        "You may instead choose to spawn 2 units from the tier below the rolled tier instead. This can help find valid units to spawn and help give a horde feel in late game.",
        "If there are units missing in this table you wish to play with, the general layout is: 3-4 = 75~ points or less, 5-6 80-170 points, 7-9 175-295 points, 10+ 300+ points.",
        "The term \"(full)\" is any valid unit on the spawning table for that transport to carry. Decide what to fill it with at your discretion. 10 Terminators with a Leader in a Land Raider is the same entry as 5 Intercessors without a leader."
      ],
      "brackets": [
        {
          "range": "3-4",
          "units": [
            "Archon",
            "Cronos (1)",
            "Haemonculus",
            "Mandrakes (5)",
            "Reavers (3)",
            "Succubus",
            "Wracks (5)"
          ]
        },
        {
          "range": "5-6",
          "units": [
            "Beastermaster (7)",
            "Court of the Archon (4)",
            "Cronos (2)",
            "Drazhar",
            "Grotesques (3)",
            "Hellions (5)",
            "Incubi (5)",
            "Incubi (10)",
            "Kabalite Warriors (10)",
            "Lelith Hesperax",
            "Mandrakes (10)",
            "Raider*",
            "Ravager",
            "Razorwing Jetfighter",
            "Reavers (6)",
            "Scourges (5)",
            "Talos (1)",
            "Urien Rakarth",
            "Venom (Full)",
            "Wracks (10)",
            "Wyches (10)",
            "Archon + Court of the Archon (4)",
            "Urien Rakarth + Wracks (5)",
            "Drazhar + Incubi (5)",
            "Haemonculus + Wracks (5)",
            "Succubus + Wyches (10)"
          ]
        },
        {
          "range": "7-9",
          "units": [
            "Grotesques (6)",
            "Hellions (10)",
            "Scourges (10)",
            "Talos (2)",
            "Voidraven Bomber",
            "Archon + Kabalite Warriors (10)",
            "Urien Rakarth + Wracks (10)",
            "Lelith Hesperax + Wyches (10)",
            "Drazhar + Incubi (10)",
            "Haemonculus + Wracks (10)",
            "Raider (Full)"
          ]
        },
        {
          "range": "10+",
          "units": []
        }
      ]
    },
    {
      "faction": "Orks",
      "notes": [
        "Unmodified 2 is always \"No Spawn\"",
        "Rounds 3 and 4 +1 to Horde Spawn rolls.",
        "Round 5 +2 to Horde Spawn rolls.",
        "You may instead choose to spawn 2 units from the tier below the rolled tier instead. This can help find valid units to spawn and help give a horde feel in late game.",
        "If there are units missing in this table you wish to play with, the general layout is: 3-4 = 75~ points or less, 5-6 80-170 points, 7-9 175-295 points, 10+ 300+ points.",
        "The term \"(full)\" is any valid unit on the spawning table for that transport to carry. Decide what to fill it with at your discretion. 10 Terminators with a Leader in a Land Raider is the same entry as 5 Intercessors without a leader."
      ],
      "brackets": [
        {
          "range": "3-4",
          "units": [
            "Big Mek with Kustom Force Field",
            "Big Mek with Shokk Attack Gun",
            "Burna Boyz x5",
            "Gretchin (11)",
            "Lootas x5",
            "Mad Dok Grotsnik",
            "Meganobz (2)",
            "Mek",
            "Mek Gunz (1)",
            "Painboss",
            "Painboy",
            "Stormboyz (5)",
            "Trukk",
            "Warbikers (3)",
            "Warboss",
            "Weirdboy",
            "Wurrboy"
          ]
        },
        {
          "range": "5-6",
          "units": [
            "10 Boyz",
            "10 Beast Snagga Boys",
            "5 Lootas + Leader",
            "10 Burna Boyz",
            "5 Burna Boyz + Leader",
            "5 Tankbustas + Leader",
            "4 Squighog Boys",
            "5 Nobz + Leader",
            "10 Stormboyz",
            "6 Warbikers",
            "3 Warbikers + Leader",
            "3 Meganobs",
            "3 Mek Gunz",
            "Zodgrod Wortsnagga + Gretchin (22)",
            "Flash Gitz (5)",
            "Beastboss",
            "Blitza-bommer",
            "Boss Snikrot",
            "Boss Zagstruk",
            "Burna-bommer",
            "Dakkajet",
            "Deff Dread",
            "Hunta Rig",
            "Kaptin Badrukk",
            "Killa Kans (3)",
            "Kommandos (10)",
            "Kustom Boosta-blasta",
            "Megatrakk Scrapjet",
            "Rukkatrukk Squigbuggy",
            "Shokkjump Dragsta",
            "Warboss in Mega Armour",
            "Wazbom Blastajet",
            "Boss Zagstruk + 5 stormboys",
            "Big'ed Bossbunka",
            "Deffkoptas (3)"
          ]
        },
        {
          "range": "7-9",
          "units": [
            "Battlewagon",
            "Beast Snagga Boyz (20)",
            "Beastboss on Squigosaur",
            "Deffkoptas (6)",
            "Flash Gitz (10)",
            "Ghazghkull Thraka + Makari",
            "Kill Rig",
            "5 Meganobs",
            "Meganobz (6)",
            "Mozrog Skragbad",
            "Nobz (10)",
            "Burna Boyz x10 + Leader",
            "10 Beast Snagga Boys + Leader",
            "Squighog Boyz (8)",
            "10 Stormboyz + Leader",
            "10 Lootas + Leader",
            "20 Boyz + Leader",
            "10 Tankbustas + Leader",
            "6 Warbikers + Leader",
            "10 Flash Gitz",
            "10 Kommandos + Leader",
            "10 Boyz + Leader",
            "3 Mek Gunz + Leader",
            "10 Nobz + Leader",
            "Trukk (Full)"
          ]
        },
        {
          "range": "10+",
          "units": [
            "Gorkanaut",
            "Killa Kans (6)",
            "Morkanaut",
            "Stompa",
            "20 Boyz + Double Leader",
            "20 Beast Snagga Boyz + Leader",
            "Ghaz + 3 Meganobz",
            "Ghaz + 5 Meganobz",
            "20 Nobz + Leader",
            "Hunta Rig (Full)",
            "Battlewagon (Full)",
            "Killrig (Full)",
            "Stompa (Full)",
            "Gorkanaut (Full)",
            "Morkanaut (Full)"
          ]
        }
      ]
    },
    {
      "faction": "Necrons",
      "notes": [
        "Unmodified 2 is always \"No Spawn\"",
        "Rounds 3 and 4 +1 to Horde Spawn rolls.",
        "Round 5 +2 to Horde Spawn rolls.",
        "You may instead choose to spawn 2 units from the tier below the rolled tier instead. This can help find valid units to spawn and help give a horde feel in late game.",
        "If there are units missing in this table you wish to play with, the general layout is: 3-4 = 75~ points or less, 5-6 80-170 points, 7-9 175-295 points, 10+ 300+ points.",
        "The term \"(full)\" is any valid unit on the spawning table for that transport to carry. Decide what to fill it with at your discretion. 10 Terminators with a Leader in a Land Raider is the same entry as 5 Intercessors without a leader."
      ],
      "brackets": [
        {
          "range": "3-4",
          "units": [
            "5 Immortals",
            "5 Deathmarks",
            "5 Flayed Ones",
            "3 Scarab Swarm",
            "1 Lokhust Destroyers",
            "2 Lokhust Destroyers",
            "1 Lokhust Heavy Destroyer",
            "1 Canoptek Spyder"
          ]
        },
        {
          "range": "5-6",
          "units": [
            "5 Immortals + Leader",
            "10 Immortals",
            "10 Warriors + Leader",
            "10 Warriors",
            "10 Deathmarks",
            "10 Flayed Ones",
            "6 Scarab Swarm",
            "3 Lokhust Destroyers",
            "3 Lokhust Heavy Destroyer",
            "5 Lychguard",
            "Hexmark Destroyer",
            "3 Ophydian Destroyers",
            "3 Skorpekh Destroyers",
            "5 Triarch Praetorians",
            "3 Tomb Blades",
            "6 Tomb Blades",
            "3 Canoptek Acanthrites",
            "6 Canoptek Acanthrites",
            "3 Canoptek Wraiths",
            "Tomb Sentinel",
            "Canoptek Doomstalker",
            "Canoptek Reanimator",
            "2 Canoptek Spyders",
            "Night Scythe",
            "Triarch Stalker",
            "Annihilation Barge",
            "3 Convergence of Dominion"
          ]
        },
        {
          "range": "7-9",
          "units": [
            "10 Immortals + Leader",
            "20 Warriors",
            "Ghost Ark (Full)",
            "10 Lychguard",
            "5 Lychguard + Leader",
            "6 Ophydian Destroyers",
            "6 Skorpekh Destroyers",
            "10 Triarch Praetorians",
            "6 Canoptek Wraiths",
            "Doom Scythe",
            "Doomsday Ark",
            "3 Skorpekh Destroyers + Leader",
            "3 Lokhust Heavy Dest. + Leader",
            "6 Lokhust Destroyers + Leader"
          ]
        },
        {
          "range": "10+",
          "units": [
            "10 Lychguard + Leader",
            "10 Immortals + Double Leader",
            "20 Warriors + Double Leader",
            "20 Warriors + Leader",
            "10 Lychguard + Double Leader",
            "C'tan Deceiver",
            "C'tan Nightbringer",
            "C'tan Void Dragon",
            "Transcendant C'tan",
            "The Silent King",
            "Monolith",
            "Obelisk",
            "Tesseract Vault"
          ]
        }
      ]
    },
    {
      "faction": "Tau",
      "notes": [
        "Unmodified 2 is always \"No Spawn\"",
        "Rounds 3 and 4 +1 to Horde Spawn rolls.",
        "Round 5 +2 to Horde Spawn rolls.",
        "You may instead choose to spawn 2 units from the tier below the rolled tier instead. This can help find valid units to spawn and help give a horde feel in late game.",
        "If there are units missing in this table you wish to play with, the general layout is: 3-4 = 75~ points or less, 5-6 80-170 points, 7-9 175-295 points, 10+ 300+ points.",
        "The term \"(full)\" is any valid unit on the spawning table for that transport to carry. Decide what to fill it with at your discretion. 10 Terminators with a Leader in a Land Raider is the same entry as 5 Intercessors without a leader."
      ],
      "brackets": [
        {
          "range": "3-4",
          "units": [
            "Aun'Va",
            "Kroot Farstalkers",
            "Kroot Carnivores (10)",
            "Firesight Team",
            "Piranha (1)",
            "Kroot Hound (5)",
            "Krootox Rider (1)",
            "Krootox Rider (2)",
            "Stealth Battlesuits (3)",
            "Tactical Drones (4)",
            "Kroot Shaper",
            "Vespid Stingwings"
          ]
        },
        {
          "range": "5-6",
          "units": [
            "Tactical Drones (12)",
            "Sky Ray Gunship",
            "Hammerhead Gunship",
            "Longstrike",
            "Commander Shadowsun",
            "Sun Shark Bomber",
            "Razorshark Strike Fighter",
            "Broadside Battlesuit (1)",
            "Kroot Hounds (10)",
            "Krootox Rider (3)",
            "Piranha (2)",
            "Piranha (3)",
            "Ghostkeel Battlesuit",
            "Kroot Carnivores (20)",
            "Breacher Team",
            "Strike Team",
            "Pathfinder Team",
            "Stealth Battlesuits (6)",
            "Strike Team + Leader",
            "Breacher Team + Leader",
            "Pathfinder Team + Leader",
            "Kroot Carnivores (10) + Leader",
            "Kroot Carnivores (20) + Leader",
            "Crisis Battlesuit (3)",
            "Tidewall Shieldline any 2 pc.",
            "Krootox Rampagers (3)"
          ]
        },
        {
          "range": "7-9",
          "units": [
            "Broadside Battlesuits (2)",
            "Riptide Battlesuit",
            "Krootox Rampagers (6)",
            "Crisis Battlesuit (3) + Leader",
            "Devilfish (Full)",
            "Tidewall Shieldline any 3 pc."
          ]
        },
        {
          "range": "10+",
          "units": [
            "Stormsurge",
            "Broadside Battlesuits (3)"
          ]
        }
      ]
    },
    {
      "faction": "Votann",
      "notes": [
        "Unmodified 2 is always \"No Spawn\"",
        "Rounds 3 and 4 +1 to Horde Spawn rolls.",
        "Round 5 +2 to Horde Spawn rolls.",
        "You may instead choose to spawn 2 units from the tier below the rolled tier instead. This can help find valid units to spawn and help give a horde feel in late game.",
        "If there are units missing in this table you wish to play with, the general layout is: 3-4 = 75~ points or less, 5-6 80-170 points, 7-9 175-295 points, 10+ 300+ points.",
        "The term \"(full)\" is any valid unit on the spawning table for that transport to carry. Decide what to fill it with at your discretion. 10 Terminators with a Leader in a Land Raider is the same entry as 5 Intercessors without a leader."
      ],
      "brackets": [
        {
          "range": "3-4",
          "units": [
            "Brôkhyr Iron-master (5)",
            "Brôkhyr Thunderkyn (3)",
            "Einhyr Champion",
            "Grimnyr (3)",
            "Kâhl"
          ]
        },
        {
          "range": "5-6",
          "units": [
            "Brôkhyr Thunderkyn (6)",
            "Cthonian Beserks (5)",
            "Einhyr Hearthguard (5)",
            "Hearthkyn Warriors (10)",
            "Hernkyn Pioneers (3)",
            "Sagitaur",
            "Brôkhyr Iron-master (5) + Brôkhyr Thunderkyn (3)"
          ]
        },
        {
          "range": "7-9",
          "units": [
            "Cthonian Beserks (10)",
            "Hekaton Land Fortress",
            "Hernkyn Pioneers (6)",
            "Einhyr Hearthguard (5) + Leader",
            "Hearthkyn Warriors (10) + Leader",
            "Brôkhyr Iron-master (5) + Brôkhyr Thunderkyn (6)",
            "Sagitaur (Full)"
          ]
        },
        {
          "range": "10+",
          "units": [
            "Hekaton Land Fortress (Full)",
            "Einhyr Hearthguard (10)",
            "Einhyr Hearthguard (10) + Leader"
          ]
        }
      ]
    },
    {
      "faction": "Tyranids",
      "notes": [
        "Unmodified 2 is always \"No Spawn\"",
        "Rounds 3 and 4 +1 to Horde Spawn rolls.",
        "Round 5 +2 to Horde Spawn rolls.",
        "You may instead choose to spawn 2 units from the tier below the rolled tier instead. This can help find valid units to spawn and help give a horde feel in late game.",
        "If there are units missing in this table you wish to play with, the general layout is: 3-4 = 75~ points or less, 5-6 80-170 points, 7-9 175-295 points, 10+ 300+ points.",
        "The term \"(full)\" is any valid unit on the spawning table for that transport to carry. Decide what to fill it with at your discretion. 10 Terminators with a Leader in a Land Raider is the same entry as 5 Intercessors without a leader."
      ],
      "brackets": [
        {
          "range": "3-4",
          "units": [
            "5 Barbgaunts",
            "1 Ripper Swarm",
            "1 Pyrovore",
            "2 Ripper Swarms",
            "11 Neurogaunts",
            "1 Mucolid Spore",
            "3 Spore Mines",
            "1 Lictor",
            "2 Pyrovores",
            "3 Ripper Swarms",
            "10 Termagants",
            "10 Hormagaunts",
            "1 Nerurolictor",
            "1 Winged Tyranid Prime",
            "1 Deathleaper",
            "3 Warriors w/Ranged",
            "3 Venomthropes",
            "1 Biovore",
            "10 Gargoyles",
            "3 Raveners",
            "3 Von Ryan's Leapers"
          ]
        },
        {
          "range": "5-6",
          "units": [
            "10 Barbgaunts",
            "2 Biovores",
            "1 Broodlord",
            "1 Carnifex",
            "1 Exocrine",
            "20 Gargoyles",
            "5 Genestealers",
            "10 Genestealers",
            "1 Haruspex",
            "3 Hive Guard",
            "20 Hormagaunts",
            "1 Maleceptor",
            "1 Mawloc",
            "2 Mucolid Spores",
            "22 Neurogaunts",
            "1 Neurotyrant",
            "Old One Eye",
            "1 Parasite of Mortrex",
            "1 Psychophage",
            "3 Pyrovores",
            "6 Raveners",
            "1 Screamer-Killer",
            "6 Spore Mines",
            "1 Sporocyst",
            "20 Termagants",
            "3 Warriors w/Melee",
            "6 Warriors w/Melee",
            "6 Warriors w/Ranged",
            "1 Tyrannocyte",
            "3 Tyrant Guard",
            "6 Venomthropes",
            "6 Von Ryan's Leapers",
            "3 Zoanthropes",
            "Neurotyrant + 11 Neurogaunts",
            "Winged Tyranid Prime + 10 Gargoyles",
            "Winged Tyranid Prime + 3 Melee Warriors",
            "Winged Tyranid Prime + 3 Ranged Warriors",
            "Broodlord + 5 Genestealers"
          ]
        },
        {
          "range": "7-9",
          "units": [
            "Neurotyrant + 3 Tyrant Guard",
            "Neurotyrant + 3 Zoanthropes",
            "Neurotyrant + 22 Neurogaunts",
            "Winged Tyranid Prime + 20 Gargoyles",
            "Winged Tyranid Prime + 6 Melee Warriors",
            "Winged Tyranid Prime + 6 Ranged Warriors",
            "3 Biovores",
            "2 Carnifexes",
            "1 Harpy",
            "1 Hive Crone",
            "6 Hive Guard",
            "1 HIve Tyrant",
            "1 Tervigon",
            "1 Toxicrene",
            "1 Trygon",
            "1 Tyrannofex",
            "6 Tyrant Guard",
            "1 Winged Hive Tyrant",
            "6 Zoanthropes",
            "Old One Eye + 1 Carnifex",
            "The Swarmlord",
            "Broodlord + 10 Genestealers",
            "Norn Emissary"
          ]
        },
        {
          "range": "10+",
          "units": [
            "Norn Assimilator",
            "Hive Tyrant + 3 Tyrant Guard",
            "Hive Tyrant + 6 Tyrant Guard",
            "Neurotyrant + 6 Tyrant Guard",
            "Old One Eye + 2 Carnifex",
            "The Swarmlord + 3 Tyrant Guard",
            "The Swarmlord + 6 Tyrant Guard",
            "Neurotyrant + 6 Zoanthropes"
          ]
        }
      ]
    },
    {
      "faction": "Genestealer Cults",
      "notes": [
        "Unmodified 2 is always \"No Spawn\"",
        "Rounds 3 and 4 +1 to Horde Spawn rolls.",
        "Round 5 +2 to Horde Spawn rolls.",
        "You may instead choose to spawn 2 units from the tier below the rolled tier instead. This can help find valid units to spawn and help give a horde feel in late game.",
        "If there are units missing in this table you wish to play with, the general layout is: 3-4 = 75~ points or less, 5-6 80-170 points, 7-9 175-295 points, 10+ 300+ points.",
        "The term \"(full)\" is any valid unit on the spawning table for that transport to carry. Decide what to fill it with at your discretion. 10 Terminators with a Leader in a Land Raider is the same entry as 5 Intercessors without a leader."
      ],
      "brackets": [
        {
          "range": "3-4",
          "units": [
            "Abominant",
            "Acolyte Iconward",
            "Biophagus",
            "Clamavus",
            "Jackal Alphus",
            "Kelermorph",
            "Locus",
            "Nexos",
            "Reductus Saboteur",
            "Sanctus",
            "Benefictus",
            "Atalan Jackals (5)",
            "Purestrain Genestealers (5)",
            "Achilles Ridgerunners (1)",
            "Acolyte Hybrids (5)"
          ]
        },
        {
          "range": "5-6",
          "units": [
            "Achilles Ridgerunners (2)",
            "Acolyte Hybrids (10)",
            "Acolyte Hybrids (5) + Leader",
            "Atalan Jackals (5) + Jackal Alphus",
            "Goliath Rockgrinder",
            "Hybrid Metamorphs (5)",
            "Hybrid Metamorphs (10)",
            "Hybrid Metamorphs (5) + Leader",
            "Neophyte Hybrids (10) + Leader",
            "Patriarch",
            "Primus",
            "Purestrain Genestealers (10)",
            "Goliath Truck (Empty)",
            "Purestrain Genestealers (5) + Patriarch"
          ]
        },
        {
          "range": "7-9",
          "units": [
            "Aberrants (10)",
            "Goliath Truck (Full)",
            "Aberrants (5) + Leader",
            "Atalan Jackals (10)",
            "Atalan Jackals (10) + Jackal Alphus",
            "Purestrain Genestealers (10) + Patriarch",
            "Acolyte Hybrids (10) + Leader",
            "Hybrid Metamorphs (10) + Leader",
            "Neophyte Hybrids (20) + Leader",
            "Acolyte Hybrids (10) + Double Leader",
            "Neophyte Hybrids (20) + Double Leader",
            "Hybrid Metamorphs (10) + Double Leader"
          ]
        },
        {
          "range": "10+",
          "units": [
            "Aberrants (10) + Leader"
          ]
        }
      ]
    }
  ]
};
})(window.Pal);
