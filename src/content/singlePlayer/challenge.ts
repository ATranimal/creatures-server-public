import { addEffect } from "../../battleMoveLogic";
import {
  ChallengeData,
  SinglePlayerTiming,
  ChallengeType,
} from "../../models/challenges.models";
import { Effect } from "../effects";

export const getChallengeByType = (
  type: ChallengeType,
): ChallengeData | undefined => {
  return challenges.find((challenge) => challenge.type === type);
};

export const challenges: ChallengeData[] = [
  {
    displayName: "Take 0.5 Damage on Ties",
    description: "When a tie occurs, your creature will take 0.5 damage.",
    type: ChallengeType.StormRecoilOnTies,
    timing: SinglePlayerTiming.Turnbased,
  },
  {
    displayName: "Your Team Starts With Token",
    description: "Your team starts with a permanent buff token.",
    type: ChallengeType.YourTeamStartsWithToken,
    timing: SinglePlayerTiming.Setup,
    effect: ({ gameState, extraInfo, yourTeam }) => {
      if (!extraInfo?.tokenName) {
        console.warn(
          "No token name provided for EnemyTeamStartsWithToken challenge.",
        );
        return;
      }

      if (!yourTeam) {
        console.warn(
          "No yourTeam provided for EnemyTeamStartsWithToken challenge.",
        );
        return;
      }

      // TODO: add # of tokens
      for (let i = 0; i < 1; i++) {
        addEffect(
          gameState,
          yourTeam.one,
          Effect[extraInfo.tokenName],
          [],
          null,
        );

        if (yourTeam.two) {
          addEffect(
            gameState,
            yourTeam.two,
            Effect[extraInfo.tokenName],
            [],
            null,
          );
        }
        if (yourTeam.three) {
          addEffect(
            gameState,
            yourTeam.three,
            Effect[extraInfo.tokenName],
            [],
            null,
          );
        }
      }
    },
  },
  {
    displayName: "Enemy Team Starts With Token",
    description: "The enemy team starts with a permanent buff token.",
    type: ChallengeType.EnemyTeamStartsWithToken,
    timing: SinglePlayerTiming.Setup,
    effect: ({ gameState, extraInfo, yourTeam, enemyTeam }) => {
      if (!extraInfo?.tokenName) {
        console.warn(
          "No token name provided for EnemyTeamStartsWithToken challenge.",
        );
        return;
      }

      if (!enemyTeam) {
        console.warn(
          "No yourTeam provided for EnemyTeamStartsWithToken challenge.",
        );
        return;
      }

      // TODO: add # of tokens
      for (let i = 0; i < 1; i++) {
        addEffect(
          gameState,
          enemyTeam.one,
          Effect[extraInfo.tokenName],
          [],
          null,
        );

        if (enemyTeam.two) {
          addEffect(
            gameState,
            enemyTeam.two,
            Effect[extraInfo.tokenName],
            [],
            null,
          );
        }
        if (enemyTeam.three) {
          addEffect(
            gameState,
            enemyTeam.three,
            Effect[extraInfo.tokenName],
            [],
            null,
          );
        }
      }
    },
  },
  {
    displayName: "Lose Move Slot",
    description: "You lose one move slot for the battle.",
    type: ChallengeType.LoseMoveSlot,
    timing: SinglePlayerTiming.Client,
  },
  {
    displayName: "Buffs Capped at 2",
    description: "You can only have two stacks of buffs.",
    type: ChallengeType.BuffMax1,
    timing: SinglePlayerTiming.Turnbased,
  },
  {
    displayName: "Your Shifter Has Less HP",
    description: "Your shifter starts with 50% less HP.",
    type: ChallengeType.YourShifterLessHP,
    timing: SinglePlayerTiming.Setup,
    effect: ({ gameState }) => {
      if (!gameState) {
        return;
      }

      gameState.trainerHP.one = 3;
    },
  },
  {
    displayName: "Enemy Shifter Has More HP",
    description: "The enemy shifter starts with 1 more HP.",
    type: ChallengeType.EnemyShifterMoreHP,
    timing: SinglePlayerTiming.Setup,
    effect: ({ gameState }) => {
      if (!gameState) {
        return;
      }
      gameState.trainerHP.two = 5;
    },
  },
  {
    displayName: "Debuff Stays on Switch",
    description: "Debuffs will remain on your creatures when you switch.",
    type: ChallengeType.DebuffStayOnSwitch,
    timing: SinglePlayerTiming.Turnbased,
  },
  {
    displayName: "Damage Removes Buff",
    description: "Any damage taken will remove buffs.",
    type: ChallengeType.DamageRemovesBuff,
    timing: SinglePlayerTiming.Turnbased,
  },
  {
    displayName: "Double Rage Chance",
    description: "Rage has a 50% chance to double the damage dealt.",
    type: ChallengeType.DoubleRageChance,
    timing: SinglePlayerTiming.Turnbased,
  },
  {
    displayName: "Switch Deals Damage",
    description:
      "Switching creatures deals 0.5 damage to the the outgoing creature.",
    type: ChallengeType.SwitchDealsDamage,
    timing: SinglePlayerTiming.Turnbased,
  },
  {
    displayName: "Switch In Gets Venom",
    description: "Switching in a creature gives it the Venom effect.",
    type: ChallengeType.SwitchInGetsVenom,
    timing: SinglePlayerTiming.Turnbased,
  },
  {
    displayName: "Storm Boss",
    description:
      "Every 2-5 turns, the Storm Boss spawns a rat onto the battlefield or a roach onto your active creature. Rats cause your moves to fail, roaches disable your moves.",
    type: ChallengeType.StormBoss,
    timing: SinglePlayerTiming.Setup,
    effect: ({ gameState }) => {
      if (!gameState) {
        return;
      }
      gameState.stormBossInfo = {
        turnsBeforeTrigger: 0,
        rats: 0,
        roachsOne: 0,
        roachsTwo: 0,
        roachsThree: 0,
      };
    },
  },
];
