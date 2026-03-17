import { Force } from "../forces";
import {
  AnimationType,
  CommandMoveAnimalContainer,
  CommandMoveForceContainer,
  CommandMoveSet,
  MoveName,
} from "../../models/moves.models";
import {
  addEffect,
  addEffectWithReflection,
  addExtraEffectInfo,
  disableMove,
  giveBenchEffectWithReflection,
  handleForceShift,
  handleSwitch,
  hasEffect,
  heal,
  isAttacking,
  removeEffect,
} from "../../battleMoveLogic";

import { handleAttackLogic } from "../../attackLogic";
import { EFFECTS, Effect, SecondaryActionEffects } from "../effects";
import { Position } from "../../../pages/api/moves";
import {
  BattleMoves,
  FullAnimal,
  getAnimalInTeamByPos,
  getAnimalMaxHP,
} from "../animal";

export const ultraSimplifiedMoves: CommandMoveSet = {
  [MoveName.Strong]: {
    [Force.Storm]: {
      name: MoveName.Strong,
      force: Force.Storm,
      type: "Attack",
      specificName: "Strong Strike",
      description:
        "If you |Overpower| the opponent, gain a |Sure-Fire Hit Token|.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const { isOverpowering, isDamaging, isUnopposed, isNeutralized } =
          handleAttackLogic({
            gameState,
            yourMove,
            theirMove,
            yourAnimal,
            theirAnimal,
            battleAnimations,
          });

        if (isOverpowering) {
          addEffect(
            gameState,
            yourAnimal,
            Effect["Sure-Fire Hit Token"],
            battleAnimations,
            yourAnimal,
          );
        }
      },
    },
    [Force.Growth]: {
      name: MoveName.Strong,
      force: Force.Growth,
      type: "Attack",
      specificName: "Strong Harvest",

      description: "If you |Overpower| the opponent, heal 0.5 HP.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const { isOverpowering, isDamaging, isUnopposed, isNeutralized } =
          handleAttackLogic({
            gameState,
            yourMove,
            theirMove,
            yourAnimal,
            theirAnimal,
            battleAnimations,
          });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
          heal(yourAnimal, 0.5, battleAnimations);
        }
      },
    },
    [Force.Deep]: {
      name: MoveName.Strong,
      force: Force.Deep,
      type: "Attack",
      specificName: "Strong Drown",

      description: "If you |Overpower| the opponent, deal +0.5 damage.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const {
          isOverpowering,
          isDamaging,
          isUnopposed,
          isNeutralized,
          damage,
        } = handleAttackLogic({
          gameState,
          yourMove,
          theirMove,
          yourAnimal,
          theirAnimal,
          battleAnimations,
        });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
          theirAnimal.hp -= 0.5;
          theirAnimal.hp = Math.max(theirAnimal.hp, 0);
        }
      },
    },
    [Force.Inferno]: {
      name: MoveName.Strong,
      force: Force.Inferno,
      type: "Attack",
      specificName: "Strong Cleave",

      description:
        "If you |Overpower| the opponent, disable the attack they used.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const {
          isOverpowering,
          isDamaging,
          isUnopposed,
          isNeutralized,
          damage,
        } = handleAttackLogic({
          gameState,
          yourMove,
          theirMove,
          yourAnimal,
          theirAnimal,
          battleAnimations,
        });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
          disableMove(
            theirMove.moveName as MoveName,
            theirAnimal,
            battleAnimations,
            "Disabled by Inferno Overpower ability.",
          );

          if (theirMove.moveName === MoveName.Strong) {
            addEffect(
              gameState,
              theirAnimal,
              Effect["Strong Disabled"],
              battleAnimations,
              null,
            );
          } else if (theirMove.moveName === MoveName.Precise) {
            addEffect(
              gameState,
              theirAnimal,
              Effect["Precise Disabled"],
              battleAnimations,
              null,
            );
          } else if (theirMove.moveName === MoveName.Fast) {
            addEffect(
              gameState,
              theirAnimal,
              Effect["Fast Disabled"],
              battleAnimations,
              null,
            );
          }
        }
      },
    },
    [Force.Quiet]: {
      name: MoveName.Strong,
      force: Force.Quiet,
      type: "Attack",
      specificName: "Strong Jumpscare",
      description:
        "If you |Overpower| the opponent, they gain a |Neutralized Token|.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const {
          isOverpowering,
          isDamaging,
          isUnopposed,
          isNeutralized,
          damage,
        } = handleAttackLogic({
          gameState,
          yourMove,
          theirMove,
          yourAnimal,
          theirAnimal,
          battleAnimations,
        });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
          if (hasEffect(theirAnimal, Effect["Cocoon"])) {
            removeEffect(theirAnimal, Effect["Cocoon"], battleAnimations);
          } else {
            addEffect(
              gameState,
              theirAnimal,
              Effect["Neutralized Token"],
              battleAnimations,
              yourAnimal,
            );
          }
        }
      },
    },
  },
  [MoveName.Fast]: {
    [Force.Storm]: {
      name: MoveName.Fast,
      force: Force.Storm,
      type: "Attack",
      specificName: "Fast Strike",

      description:
        "If you |Overpower| the opponent, gain a |Sure-Fire Hit Token|.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const { isOverpowering, isDamaging, isUnopposed, isNeutralized } =
          handleAttackLogic({
            gameState,
            yourMove,
            theirMove,
            yourAnimal,
            theirAnimal,
            battleAnimations,
          });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
          addEffect(
            gameState,
            yourAnimal,
            Effect["Sure-Fire Hit Token"],
            battleAnimations,
            yourAnimal,
          );
        }
      },
    },
    [Force.Growth]: {
      name: MoveName.Fast,
      force: Force.Growth,
      type: "Attack",
      specificName: "Fast Harvest",

      description: "If you |Overpower| the opponent, heal 0.5 HP.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const { isOverpowering, isDamaging, isUnopposed, isNeutralized } =
          handleAttackLogic({
            gameState,
            yourMove,
            theirMove,
            yourAnimal,
            theirAnimal,
            battleAnimations,
          });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
          heal(yourAnimal, 0.5, battleAnimations);
        }
      },
    },
    [Force.Deep]: {
      name: MoveName.Fast,
      force: Force.Deep,
      type: "Attack",
      specificName: "Fast Drown",

      description: "If you |Overpower| the opponent, deal +0.5 damage.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const {
          isOverpowering,
          isDamaging,
          isUnopposed,
          isNeutralized,
          damage,
        } = handleAttackLogic({
          gameState,
          yourMove,
          theirMove,
          yourAnimal,
          theirAnimal,
          battleAnimations,
        });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
          theirAnimal.hp -= 0.5;
          theirAnimal.hp = Math.max(theirAnimal.hp, 0);
        }
      },
    },
    [Force.Inferno]: {
      name: MoveName.Fast,
      force: Force.Inferno,
      type: "Attack",
      specificName: "Fast Cleave",

      description:
        "If you |Overpower| the opponent, disable the attack they used.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const {
          isOverpowering,
          isDamaging,
          isUnopposed,
          isNeutralized,
          damage,
        } = handleAttackLogic({
          gameState,
          yourMove,
          theirMove,
          yourAnimal,
          theirAnimal,
          battleAnimations,
        });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
          disableMove(
            theirMove.moveName as MoveName,
            theirAnimal,
            battleAnimations,
            "Disabled by Inferno Overpower ability.",
          );
          if (theirMove.moveName === MoveName.Strong) {
            addEffect(
              gameState,
              theirAnimal,
              Effect["Strong Disabled"],
              battleAnimations,
              null,
            );
          } else if (theirMove.moveName === MoveName.Precise) {
            addEffect(
              gameState,
              theirAnimal,
              Effect["Precise Disabled"],
              battleAnimations,
              null,
            );
          } else if (theirMove.moveName === MoveName.Fast) {
            addEffect(
              gameState,
              theirAnimal,
              Effect["Fast Disabled"],
              battleAnimations,
              null,
            );
          }
        }
      },
    },
    [Force.Quiet]: {
      name: MoveName.Fast,
      force: Force.Quiet,
      type: "Attack",
      specificName: "Fast Jumpscare",

      description:
        "If you |Overpower| the opponent, they gain a |Neutralized Token|.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const {
          isOverpowering,
          isDamaging,
          isUnopposed,
          isNeutralized,
          damage,
        } = handleAttackLogic({
          gameState,
          yourMove,
          theirMove,
          yourAnimal,
          theirAnimal,
          battleAnimations,
        });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
          if (hasEffect(theirAnimal, Effect["Cocoon"])) {
            removeEffect(theirAnimal, Effect["Cocoon"], battleAnimations);
          } else {
            addEffect(
              gameState,
              theirAnimal,
              Effect["Neutralized Token"],
              battleAnimations,
              yourAnimal,
            );
          }
        }
      },
    },
  },
  [MoveName.Precise]: {
    [Force.Storm]: {
      name: MoveName.Precise,
      force: Force.Storm,
      type: "Attack",
      specificName: "Precise Strike",

      description:
        "If you |Overpower| the opponent, gain a |Sure-Fire Hit Token|.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const { isOverpowering, isDamaging, isUnopposed, isNeutralized } =
          handleAttackLogic({
            gameState,
            yourMove,
            theirMove,
            yourAnimal,
            theirAnimal,
            battleAnimations,
          });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
          addEffect(
            gameState,
            yourAnimal,
            Effect["Sure-Fire Hit Token"],
            battleAnimations,
            yourAnimal,
          );
        }
      },
    },
    [Force.Growth]: {
      name: MoveName.Precise,
      force: Force.Growth,
      type: "Attack",
      specificName: "Precise Harvest",

      description: "If you |Overpower| the opponent, heal 0.5 HP.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const { isOverpowering, isDamaging, isUnopposed, isNeutralized } =
          handleAttackLogic({
            gameState,
            yourMove,
            theirMove,
            yourAnimal,
            theirAnimal,
            battleAnimations,
          });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
          heal(yourAnimal, 0.5, battleAnimations);
        }
      },
    },
    [Force.Deep]: {
      name: MoveName.Precise,
      force: Force.Deep,
      type: "Attack",
      specificName: "Precise Drown",

      description: "If you |Overpower| the opponent, deal +0.5 damage.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const {
          isOverpowering,
          isDamaging,
          isUnopposed,
          isNeutralized,
          damage,
        } = handleAttackLogic({
          gameState,
          yourMove,
          theirMove,
          yourAnimal,
          theirAnimal,
          battleAnimations,
        });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
          theirAnimal.hp -= 0.5;
          theirAnimal.hp = Math.max(theirAnimal.hp, 0);
        }
      },
    },
    [Force.Inferno]: {
      name: MoveName.Precise,
      force: Force.Inferno,
      type: "Attack",
      specificName: "Precise Cleave",

      description:
        "If you |Overpower| the opponent, disable the attack they used.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const {
          isOverpowering,
          isDamaging,
          isUnopposed,
          isNeutralized,
          damage,
        } = handleAttackLogic({
          gameState,
          yourMove,
          theirMove,
          yourAnimal,
          theirAnimal,
          battleAnimations,
        });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
          disableMove(
            theirMove.moveName as MoveName,
            theirAnimal,
            battleAnimations,
            "Disabled by Inferno Overpower ability.",
          );
          if (theirMove.moveName === MoveName.Strong) {
            addEffect(
              gameState,
              theirAnimal,
              Effect["Strong Disabled"],
              battleAnimations,
              null,
            );
          } else if (theirMove.moveName === MoveName.Precise) {
            addEffect(
              gameState,
              theirAnimal,
              Effect["Precise Disabled"],
              battleAnimations,
              null,
            );
          } else if (theirMove.moveName === MoveName.Fast) {
            addEffect(
              gameState,
              theirAnimal,
              Effect["Fast Disabled"],
              battleAnimations,
              null,
            );
          }
        }
      },
    },
    [Force.Quiet]: {
      name: MoveName.Precise,
      force: Force.Quiet,
      type: "Attack",
      specificName: "Precise Jumpscare",

      description:
        "If you |Overpower| the opponent, they gain a |Neutralized Token|.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const {
          isOverpowering,
          isDamaging,
          isUnopposed,
          isNeutralized,
          damage,
        } = handleAttackLogic({
          gameState,
          yourMove,
          theirMove,
          yourAnimal,
          theirAnimal,
          battleAnimations,
        });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
          if (hasEffect(theirAnimal, Effect["Cocoon"])) {
            removeEffect(theirAnimal, Effect["Cocoon"], battleAnimations);
          } else {
            addEffect(
              gameState,
              theirAnimal,
              Effect["Neutralized Token"],
              battleAnimations,
              yourAnimal,
            );
          }
        }
      },
    },
  },
  [MoveName.Parry]: {
    [Force.Storm]: {
      name: MoveName.Parry,
      force: Force.Storm,
      type: "Parry",
      specificName: "Resistance",

      description: "If you parry an attack, gain a |Sure-Fire Hit Token|.",
      priority: "Parry",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        if (!isAttacking(theirMove.moveName as MoveName)) {
          battleAnimations.push({
            animationType: AnimationType.UnsuccessfulParry,
            playerPosition: playerPos,
            effectDesc: `${yourAnimal.name} failed to parry.`,
          });
          return;
        }

        battleAnimations.push({
          animationType: AnimationType.SuccessfulParry,
          playerPosition: playerPos,
          effectDesc: `${yourAnimal.name} successfully parried.`,
        });

        addEffect(
          gameState,
          yourAnimal,
          Effect["Sure-Fire Hit Token"],
          battleAnimations,
          yourAnimal,
        );
      },
    },
    [Force.Growth]: {
      name: MoveName.Parry,
      force: Force.Growth,
      type: "Parry",
      specificName: "Photosynthesis",

      description: "If you parry an attack, heal 0.5 HP.",
      priority: "Parry",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        if (!isAttacking(theirMove.moveName as MoveName)) {
          battleAnimations.push({
            animationType: AnimationType.UnsuccessfulParry,
            playerPosition: playerPos,
            effectDesc: `${yourAnimal.name} failed to parry.`,
          });
          return;
        }

        battleAnimations.push({
          animationType: AnimationType.SuccessfulParry,
          playerPosition: playerPos,
          effectDesc: `${yourAnimal.name} successfully parried.`,
        });

        heal(yourAnimal, 0.5, battleAnimations);
      },
    },
    [Force.Deep]: {
      name: MoveName.Parry,
      force: Force.Deep,
      type: "Parry",
      specificName: "Divert",

      description: "If you parry an attack, deal 0.5 damage.",
      priority: "Parry",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        if (!isAttacking(theirMove.moveName as MoveName)) {
          battleAnimations.push({
            animationType: AnimationType.UnsuccessfulParry,
            playerPosition: playerPos,
            effectDesc: `${yourAnimal.name} failed to parry.`,
          });
          return;
        }

        battleAnimations.push({
          animationType: AnimationType.SuccessfulParry,
          playerPosition: playerPos,
          effectDesc: `${yourAnimal.name} successfully parried.`,
        });

        battleAnimations.push({
          animationType: AnimationType.DealDamage,
          playerPosition: yourAnimal.player ?? "one",
          damage: 0.5,
          effectDesc: `${theirAnimal.name} took 0.5 parry damage.`,
        });

        theirAnimal.hp -= 0.5;
        theirAnimal.hp = Math.max(theirAnimal.hp, 0);
      },
    },
    [Force.Inferno]: {
      name: MoveName.Parry,
      force: Force.Inferno,
      type: "Parry",
      specificName: "Combust",

      description: "If you parry an attack, disable the attack they used.",
      priority: "Parry",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        if (!isAttacking(theirMove.moveName as MoveName)) {
          battleAnimations.push({
            animationType: AnimationType.UnsuccessfulParry,
            playerPosition: playerPos,
            effectDesc: `${yourAnimal.name} failed to parry.`,
          });
          return;
        }

        battleAnimations.push({
          animationType: AnimationType.SuccessfulParry,
          playerPosition: playerPos,
          effectDesc: `${yourAnimal.name} successfully parried.`,
        });

        disableMove(
          theirMove.moveName as MoveName,
          theirAnimal,
          battleAnimations,
          "Disabled by Inferno Parry ability.",
        );
        if (theirMove.moveName === MoveName.Strong) {
          addEffect(
            gameState,
            theirAnimal,
            Effect["Strong Disabled"],
            battleAnimations,
            null,
          );
        } else if (theirMove.moveName === MoveName.Precise) {
          addEffect(
            gameState,
            theirAnimal,
            Effect["Precise Disabled"],
            battleAnimations,
            null,
          );
        } else if (theirMove.moveName === MoveName.Fast) {
          addEffect(
            gameState,
            theirAnimal,
            Effect["Fast Disabled"],
            battleAnimations,
            null,
          );
        }
      },
    },
    [Force.Quiet]: {
      name: MoveName.Parry,
      force: Force.Quiet,
      type: "Parry",
      specificName: "Outfox",
      description:
        "If you parry an attack, your opponent gains a |Neutralized Token|.",
      priority: "Parry",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        if (!isAttacking(theirMove.moveName as MoveName)) {
          battleAnimations.push({
            animationType: AnimationType.UnsuccessfulParry,
            playerPosition: playerPos,
            effectDesc: `${yourAnimal.name} failed to parry.`,
          });
          return;
        }

        battleAnimations.push({
          animationType: AnimationType.SuccessfulParry,
          playerPosition: playerPos,
          effectDesc: `${yourAnimal.name} successfully parried.`,
        });

        if (hasEffect(theirAnimal, Effect["Cocoon"])) {
          removeEffect(theirAnimal, Effect["Cocoon"], battleAnimations);
        } else {
          addEffect(
            gameState,
            theirAnimal,
            Effect["Neutralized Token"],
            battleAnimations,
            yourAnimal,
          );
        }
      },
    },
  },
  [MoveName.Build]: {
    [Force.Storm]: {
      name: MoveName.Build,
      force: Force.Storm,
      type: "Status",
      specificName: "Updraft",

      description: "Reflect any buffs or debuffs used this turn.",
      priority: "Parry",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        battleAnimations.push({
          animationType: AnimationType.SuccessfulParry,
          playerPosition: playerPos,
          effectDesc: `${yourAnimal.name} is reflecting buffs and debuffs.`,
        });

        otherMoveBlocks.push("tokenReflection");
      },
    },
    [Force.Growth]: {
      name: MoveName.Build,
      force: Force.Growth,
      type: "Status",
      specificName: "Bloom",

      description: "Gain a |Shield Token|.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        battleAnimations.push({
          animationType: AnimationType.Buff,
          playerPosition: playerPos,
        });

        addEffectWithReflection(
          gameState,
          Effect["Shield Token"],
          battleAnimations,
          otherMoveBlocks,
          yourAnimal,
          theirTeam,
          theirAnimal,
          yourAnimal,
        );
      },
    },
    [Force.Deep]: {
      name: MoveName.Build,
      force: Force.Deep,
      type: "Status",
      specificName: "Floa",

      description: "Gain a |Power-Up Token|.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        battleAnimations.push({
          animationType: AnimationType.Buff,
          playerPosition: playerPos,
        });
        addEffectWithReflection(
          gameState,
          Effect["Power-Up Token"],
          battleAnimations,
          otherMoveBlocks,
          yourAnimal,
          theirTeam,
          theirAnimal,
          yourAnimal,
        );
      },
    },
    [Force.Inferno]: {
      name: MoveName.Build,
      force: Force.Inferno,
      type: "Status",
      specificName: "Ignite",

      description: "Gain a |Strength Token|.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        battleAnimations.push({
          animationType: AnimationType.Buff,
          playerPosition: playerPos,
        });
        addEffectWithReflection(
          gameState,
          Effect["Strength Token"],
          battleAnimations,
          otherMoveBlocks,
          yourAnimal,
          theirTeam,
          theirAnimal,
          yourAnimal,
        );
      },
    },
    [Force.Quiet]: {
      name: MoveName.Build,
      force: Force.Quiet,
      type: "Status",
      specificName: "Possess",
      description: "Gain a |Triplicate Token|.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        battleAnimations.push({
          animationType: AnimationType.Buff,
          playerPosition: playerPos,
        });

        addEffectWithReflection(
          gameState,
          Effect["Triplicate Token"],
          battleAnimations,
          otherMoveBlocks,
          yourAnimal,
          theirTeam,
          theirAnimal,
          yourAnimal,
        );
      },
    },
  },
  [MoveName.Assist]: {
    [Force.Storm]: {
      name: MoveName.Assist,
      force: Force.Storm,
      type: "Status",
      specificName: "Conduct",

      description:
        "Reflect any buffs or debuffs used this turn to benched creatures",
      priority: "Parry",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        battleAnimations.push({
          animationType: AnimationType.SuccessfulParry,
          playerPosition: playerPos,
          effectDesc: `${yourAnimal.name} is reflecting buffs and debuffs.`,
        });

        otherMoveBlocks.push("tokenReflectionBench");
      },
    },
    [Force.Growth]: {
      name: MoveName.Assist,
      force: Force.Growth,
      type: "Status",
      specificName: "Pollenate",

      description: "One of your benched animals gains a |Shield Token|.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        battleAnimations.push({
          animationType: AnimationType.Buff,
          playerPosition: playerPos,
        });
        giveBenchEffectWithReflection(
          gameState,
          Effect["Shield Token"],
          battleAnimations,
          otherMoveBlocks,
          yourAnimal,
          yourTeam,
          theirTeam,
          theirAnimal,
          yourAnimal,
        );
      },
    },
    [Force.Deep]: {
      name: MoveName.Assist,
      force: Force.Deep,
      type: "Status",
      specificName: "Cascade",

      description: "One of your benched animals gains a |Power-Up Token|.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        battleAnimations.push({
          animationType: AnimationType.Buff,
          playerPosition: playerPos,
        });
        giveBenchEffectWithReflection(
          gameState,
          Effect["Power-Up Token"],
          battleAnimations,
          otherMoveBlocks,
          yourAnimal,
          yourTeam,
          theirTeam,
          theirAnimal,
          yourAnimal,
        );
      },
    },
    [Force.Inferno]: {
      name: MoveName.Assist,
      force: Force.Inferno,
      type: "Status",
      specificName: "Bond",

      description: "One of your benched animals gain a |Strength Token|.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        battleAnimations.push({
          animationType: AnimationType.Buff,
          playerPosition: playerPos,
        });
        giveBenchEffectWithReflection(
          gameState,
          Effect["Strength Token"],
          battleAnimations,
          otherMoveBlocks,
          yourAnimal,
          yourTeam,
          theirTeam,
          theirAnimal,
          yourAnimal,
        );
      },
    },
    [Force.Quiet]: {
      name: MoveName.Assist,
      force: Force.Quiet,
      type: "Status",
      specificName: "Puppeteer",

      description: "One of your benched creatures gains a |Triplicate Token|.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        battleAnimations.push({
          animationType: AnimationType.Buff,
          playerPosition: playerPos,
        });
        giveBenchEffectWithReflection(
          gameState,
          Effect["Triplicate Token"],
          battleAnimations,
          otherMoveBlocks,
          yourAnimal,
          yourTeam,
          theirTeam,
          theirAnimal,
          yourAnimal,
        );
      },
    },
  },
  [MoveName.Break]: {
    [Force.Storm]: {
      name: MoveName.Break,
      force: Force.Storm,
      type: "Status",
      specificName: "Bluster",

      description: "Your opponent gains a |Recoil Token|.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        battleAnimations.push({
          animationType: AnimationType.Debuff,
          playerPosition: playerPos,
        });

        addEffectWithReflection(
          gameState,
          Effect["Recoil Token"],
          battleAnimations,
          otherMoveBlocks,
          theirAnimal,
          yourTeam,
          yourAnimal,
          yourAnimal,
        );
      },
    },
    [Force.Growth]: {
      name: MoveName.Break,
      force: Force.Growth,
      type: "Status",
      specificName: "Venom",

      description: "Your opponent gains a |Calm Token|.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        battleAnimations.push({
          animationType: AnimationType.Debuff,
          playerPosition: playerPos,
        });
        addEffectWithReflection(
          gameState,
          Effect["Calm Token"],
          battleAnimations,
          otherMoveBlocks,
          theirAnimal,
          yourTeam,
          yourAnimal,
          yourAnimal,
        );
      },
    },
    [Force.Deep]: {
      name: MoveName.Break,
      force: Force.Deep,
      type: "Parry",
      specificName: "Bait",
      description: "Your opponent gains a |Weak Token|.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        battleAnimations.push({
          animationType: AnimationType.Debuff,
          playerPosition: playerPos,
        });
        addEffectWithReflection(
          gameState,
          Effect["Weak Token"],
          battleAnimations,
          otherMoveBlocks,
          theirAnimal,
          yourTeam,
          yourAnimal,
          yourAnimal,
        );
      },
    },
    [Force.Inferno]: {
      name: MoveName.Break,
      force: Force.Inferno,
      type: "Status",
      specificName: "Fracture",

      description: "Your opponent gains an |Angry Token|.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        battleAnimations.push({
          animationType: AnimationType.Debuff,
          playerPosition: playerPos,
        });
        addEffectWithReflection(
          gameState,
          Effect["Angry Token"],
          battleAnimations,
          otherMoveBlocks,
          theirAnimal,
          yourTeam,
          yourAnimal,
          yourAnimal,
        );
      },
    },
    [Force.Quiet]: {
      name: MoveName.Break,
      force: Force.Quiet,
      type: "Status",
      specificName: "Impair",

      description: "Your opponent gains a |Parryless Token|.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        battleAnimations.push({
          animationType: AnimationType.Debuff,
          playerPosition: playerPos,
        });

        addEffectWithReflection(
          gameState,
          Effect["Parryless Token"],
          battleAnimations,
          otherMoveBlocks,
          theirAnimal,
          yourTeam,
          yourAnimal,
          yourAnimal,
        );
      },
    },
  },
  [MoveName.Sabotage]: {
    [Force.Storm]: {
      name: MoveName.Sabotage,
      force: Force.Storm,
      type: "Status",
      specificName: "Squall",

      description:
        "One of your opponent's benched creatures gains a |Recoil Token|.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        battleAnimations.push({
          animationType: AnimationType.Debuff,
          playerPosition: playerPos,
        });

        giveBenchEffectWithReflection(
          gameState,
          Effect["Recoil Token"],
          battleAnimations,
          otherMoveBlocks,
          theirAnimal,
          theirTeam,
          yourTeam,
          yourAnimal,
          yourAnimal,
        );
      },
    },
    [Force.Growth]: {
      name: MoveName.Sabotage,
      force: Force.Growth,
      type: "Status",
      specificName: "Ensnare",

      description:
        "One of your opponent's benched animals gains a |Calm Token|.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        battleAnimations.push({
          animationType: AnimationType.Debuff,
          playerPosition: playerPos,
        });
        giveBenchEffectWithReflection(
          gameState,
          Effect["Calm Token"],
          battleAnimations,
          otherMoveBlocks,
          theirAnimal,
          theirTeam,
          yourTeam,
          yourAnimal,
          yourAnimal,
        );
      },
    },
    [Force.Deep]: {
      name: MoveName.Sabotage,
      force: Force.Deep,
      type: "Status",
      specificName: "Dredge",

      description:
        "One of your opponent's benched animals gains a |Weak Token|.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        battleAnimations.push({
          animationType: AnimationType.Debuff,
          playerPosition: playerPos,
        });
        giveBenchEffectWithReflection(
          gameState,
          Effect["Weak Token"],
          battleAnimations,
          otherMoveBlocks,
          theirAnimal,
          theirTeam,
          yourTeam,
          yourAnimal,
          yourAnimal,
        );
      },
    },
    [Force.Inferno]: {
      name: MoveName.Sabotage,
      force: Force.Inferno,
      type: "Status",
      specificName: "Tremor",

      description:
        "One of your opponent's benched animals gains an |Angry Token|.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        battleAnimations.push({
          animationType: AnimationType.Debuff,
          playerPosition: playerPos,
        });
        giveBenchEffectWithReflection(
          gameState,
          Effect["Angry Token"],
          battleAnimations,
          otherMoveBlocks,
          theirAnimal,
          theirTeam,
          yourTeam,
          yourAnimal,
          yourAnimal,
        );
      },
    },
    [Force.Quiet]: {
      name: MoveName.Sabotage,
      force: Force.Quiet,
      type: "Status",
      specificName: "Magic Box",
      description:
        "One of your opponent's benched animals gains a |Parryless Token|.",
      priority: "AttackAndStatus",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        battleAnimations.push({
          animationType: AnimationType.Debuff,
          playerPosition: playerPos,
        });
        giveBenchEffectWithReflection(
          gameState,
          Effect["Parryless Token"],
          battleAnimations,
          otherMoveBlocks,
          theirAnimal,
          theirTeam,
          yourTeam,
          yourAnimal,
          yourAnimal,
        );
      },
    },
  },
  [MoveName.Switch]: {
    [Force.Storm]: {
      name: MoveName.Switch,
      force: Force.Storm,
      type: "Switch",
      specificName: "",
      description: "Deal 0.5 damage to the opponent.",
      priority: "Switch",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        if (!yourMove.switchTo) {
          return;
        }

        battleAnimations.push({
          animationType: AnimationType.DealDamage,
          playerPosition: playerPos,
          damage: 0.5,
          effectDesc: `${theirAnimal.name} took 0.5 switch damage.`,
        });
        theirAnimal.hp -= 0.5;
        theirAnimal.hp = Math.max(0, theirAnimal.hp);

        handleSwitch(
          gameState,
          yourMove.switchTo?.pos,
          playerPos,
          yourTeam,
          battleAnimations,
        );
      },
    },
    [Force.Growth]: {
      name: MoveName.Switch,
      force: Force.Growth,
      type: "Switch",
      specificName: "",

      description: "You always switch after your opponent attacks.",
      priority: "PostMove",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        if (!yourMove.switchTo) {
          return;
        }

        battleAnimations.push({
          animationType: AnimationType.EMPTY,
          playerPosition: playerPos,
          effectDesc: `${yourAnimal.name} is switching out after opponent's move.`,
        });

        handleSwitch(
          gameState,
          yourMove.switchTo.pos,
          playerPos,
          yourTeam,
          battleAnimations,
        );
      },
    },
    [Force.Deep]: {
      name: MoveName.Switch,
      force: Force.Deep,
      type: "Switch",
      specificName: "",

      description: "Heal 0.5 HP on outgoing creature.",
      priority: "Switch",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        if (!yourMove.switchTo) {
          return;
        }
        battleAnimations.push({
          animationType: AnimationType.EMPTY,
          playerPosition: playerPos,
          effectDesc: `${yourAnimal.name} healed 0.5 from switching.`,
        });
        heal(yourAnimal, 0.5, []);

        handleSwitch(
          gameState,
          yourMove.switchTo.pos,
          playerPos,
          yourTeam,
          battleAnimations,
        );
      },
    },
    [Force.Inferno]: {
      name: MoveName.Switch,
      force: Force.Inferno,
      type: "Switch",
      specificName: "",

      description: "Remove one buff token from your opponent.",
      priority: "Switch",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        if (!yourMove.switchTo) {
          return;
        }
        handleSwitch(
          gameState,
          yourMove.switchTo.pos,
          playerPos,
          yourTeam,
          battleAnimations,
        );

        if (!theirAnimal.persistentEffects) return;

        const buffs: Effect[] = [];
        Object.keys(theirAnimal.persistentEffects).forEach((effect: string) => {
          if (
            EFFECTS[effect as Effect].isBuff &&
            !!theirAnimal.persistentEffects &&
            theirAnimal.persistentEffects[effect as Effect] !== 3
          ) {
            buffs.push(effect as Effect);
          }
        });

        if (buffs.length === 0) return;

        const buffToRemove: Effect =
          buffs[Math.floor(Math.random() * buffs.length)];

        battleAnimations.push({
          animationType: AnimationType.EMPTY,
          playerPosition: playerPos,
          effectDesc: `${yourAnimal.name} removed ${theirAnimal.name}'s ${buffToRemove} when switching.`,
        });
        removeEffect(theirAnimal, buffToRemove, []);
      },
    },
    [Force.Quiet]: {
      name: MoveName.Switch,
      force: Force.Quiet,
      type: "Switch",
      specificName: "",

      description: "Add a stack to one of the incoming animal's tokens.",
      priority: "Switch",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        if (!yourMove.switchTo) {
          return;
        }
        handleSwitch(
          gameState,
          yourMove.switchTo.pos,
          playerPos,
          yourTeam,
          battleAnimations,
        );

        const switchToAnimal = getAnimalInTeamByPos(
          yourTeam,
          yourMove.switchTo?.pos as Position,
        ) as FullAnimal;

        if (!switchToAnimal.persistentEffects) return;

        const buffs: Effect[] = [];
        Object.keys(switchToAnimal.persistentEffects).forEach(
          (effect: string) => {
            if (EFFECTS[effect as Effect].isBuff) {
              buffs.push(effect as Effect);
            }
          },
        );

        if (buffs.length === 0) return;

        const buffTODouble: Effect =
          buffs[Math.floor(Math.random() * buffs.length)];

        battleAnimations.push({
          animationType: AnimationType.EMPTY,
          playerPosition: playerPos,
          effectDesc: `${yourAnimal.name} gave ${switchToAnimal.name} another ${buffTODouble} when switching.`,
        });

        addEffect(gameState, switchToAnimal, buffTODouble, [], null);
      },
    },
  },
  [MoveName.ForceShiftNoEffect]: {
    Critter: {
      name: MoveName.ForceShiftNoEffect,
      force: Force.Storm,
      type: "Shift",
      specificName: "",

      description: "No special effect.",
      priority: "Shift",
      animalName: "Critter",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);
      },
    },
    Domesticate: {
      name: MoveName.ForceShiftNoEffect,
      force: Force.Storm,
      type: "Shift",
      specificName: "",

      description: "No special effect.",
      priority: "Shift",
      animalName: "Domesticate",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);
      },
    },
    Dweller: {
      name: MoveName.ForceShiftNoEffect,
      force: Force.Storm,
      type: "Shift",
      specificName: "",

      description: "No special effect.",
      priority: "Shift",
      animalName: "Dweller",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);
      },
    },
    Flyer: {
      name: MoveName.ForceShiftNoEffect,
      force: Force.Storm,
      type: "Shift",
      specificName: "",

      description: "No special effect.",
      priority: "Shift",
      animalName: "Flyer",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);
      },
    },
    Myth: {
      name: MoveName.ForceShiftNoEffect,
      force: Force.Storm,
      type: "Shift",
      specificName: "",

      description: "No special effect.",
      priority: "Shift",
      animalName: "Myth",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);
      },
    },
    Beast: {
      name: MoveName.ForceShiftNoEffect,
      force: Force.Storm,
      type: "Shift",
      specificName: "No special effect.",
      description: "",
      priority: "Shift",
      animalName: "Beast",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);
      },
    },
  },
  [MoveName.ForceShiftHeal]: {
    Critter: {
      name: MoveName.ForceShiftHeal,
      force: Force.Storm,
      type: "Shift",
      specificName: "",

      description: "Heal 1 HP.",
      priority: "Shift",
      animalName: "Critter",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const forceShiftEffectBlocked =
          (playerPos === "one" &&
            otherMoveBlocks.includes("oneNoForceShift")) ||
          (playerPos === "two" && otherMoveBlocks.includes("twoNoForceShift"));

        handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);

        if (!forceShiftEffectBlocked) {
          heal(yourAnimal, 1, battleAnimations);
        }
      },
    },
    Domesticate: {
      name: MoveName.ForceShiftHeal,
      force: Force.Storm,
      type: "Shift",
      specificName: "",

      description: "Heal 1 HP.",
      priority: "Shift",
      animalName: "Domesticate",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const forceShiftEffectBlocked =
          (playerPos === "one" &&
            otherMoveBlocks.includes("oneNoForceShift")) ||
          (playerPos === "two" && otherMoveBlocks.includes("twoNoForceShift"));

        handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);

        if (!forceShiftEffectBlocked) {
          heal(yourAnimal, 1, battleAnimations);
        }
      },
    },
    Dweller: {
      name: MoveName.ForceShiftHeal,
      force: Force.Storm,
      type: "Shift",
      specificName: "",

      description: "Heal 1 HP.",
      priority: "Shift",
      animalName: "Dweller",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const forceShiftEffectBlocked =
          (playerPos === "one" &&
            otherMoveBlocks.includes("oneNoForceShift")) ||
          (playerPos === "two" && otherMoveBlocks.includes("twoNoForceShift"));

        handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);

        if (!forceShiftEffectBlocked) {
          heal(yourAnimal, 1, battleAnimations);
        }
      },
    },
    Flyer: {
      name: MoveName.ForceShiftHeal,
      force: Force.Storm,
      type: "Shift",
      specificName: "",

      description: "Heal 1 HP.",
      priority: "Shift",
      animalName: "Flyer",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const forceShiftEffectBlocked =
          (playerPos === "one" &&
            otherMoveBlocks.includes("oneNoForceShift")) ||
          (playerPos === "two" && otherMoveBlocks.includes("twoNoForceShift"));

        handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);

        if (!forceShiftEffectBlocked) {
          heal(yourAnimal, 1, battleAnimations);
        }
      },
    },
    Myth: {
      name: MoveName.ForceShiftHeal,
      force: Force.Storm,
      type: "Shift",
      specificName: "",

      description: "Heal 1 HP.",
      priority: "Shift",
      animalName: "Myth",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const forceShiftEffectBlocked =
          (playerPos === "one" &&
            otherMoveBlocks.includes("oneNoForceShift")) ||
          (playerPos === "two" && otherMoveBlocks.includes("twoNoForceShift"));

        handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);

        if (!forceShiftEffectBlocked) {
          heal(yourAnimal, 1, battleAnimations);
        }
      },
    },
    Beast: {
      name: MoveName.ForceShiftHeal,
      force: Force.Storm,
      type: "Shift",
      specificName: "",

      description: "Heal 1 HP.",
      priority: "Shift",
      animalName: "Beast",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const forceShiftEffectBlocked =
          (playerPos === "one" &&
            otherMoveBlocks.includes("oneNoForceShift")) ||
          (playerPos === "two" && otherMoveBlocks.includes("twoNoForceShift"));

        handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);

        if (!forceShiftEffectBlocked) {
          heal(yourAnimal, 1, battleAnimations);
        }
      },
    },
  },
  [MoveName.ForceShiftMinor]: {
    Critter: {
      name: MoveName.ForceShiftMinor,
      force: Force.Storm,
      type: "Shift",
      specificName: "",
      description:
        "Create a |Cocoon| with <b>1</b> health. You are protected from taking damage this turn.",
      priority: "Shift",
      animalName: "Critter",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const forceShiftEffectBlocked =
          (playerPos === "one" &&
            otherMoveBlocks.includes("oneNoForceShift")) ||
          (playerPos === "two" && otherMoveBlocks.includes("twoNoForceShift"));

        handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);

        if (!forceShiftEffectBlocked) {
          addEffect(
            gameState,
            yourAnimal,
            Effect["Cocoon"],
            battleAnimations,
            null,
          );
          addExtraEffectInfo(yourAnimal, Effect["Cocoon"], 1);
        }
      },
    },
    Domesticate: {
      name: MoveName.ForceShiftMinor,
      force: Force.Storm,
      type: "Shift",
      specificName: "",
      description: "Fully reveal <b>one</b> of your opponent's creatures.",
      priority: "Shift",
      animalName: "Domesticate",
      secondaryAction: SecondaryActionEffects["Domesticate-Minor"],
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const forceShiftEffectBlocked =
          (playerPos === "one" &&
            otherMoveBlocks.includes("oneNoForceShift")) ||
          (playerPos === "two" && otherMoveBlocks.includes("twoNoForceShift"));

        if (!forceShiftEffectBlocked) {
          const otherAnimal = getAnimalInTeamByPos(
            theirTeam,
            yourMove.saSelection?.target?.pos ?? "one",
          );

          if (!otherAnimal) {
            return;
          }

          otherAnimal.isSeen = true;
          otherAnimal.moves.forEach((move) => (move.isSeen = true));

          battleAnimations.push({
            animationType: AnimationType.EMPTY,
            playerPosition: playerPos,
            effectDesc: `${yourAnimal.name} revealed ${theirAnimal.name}.`,
          });
        }

        handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);
      },
    },
    Dweller: {
      name: MoveName.ForceShiftMinor,
      force: Force.Storm,
      type: "Shift",
      specificName: "",
      description:
        "Choose <b>one</b> of your opponent's creatures to lose 1 HP.",
      priority: "Shift",
      animalName: "Dweller",
      secondaryAction: SecondaryActionEffects["Dweller-Minor"],
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const forceShiftEffectBlocked =
          (playerPos === "one" &&
            otherMoveBlocks.includes("oneNoForceShift")) ||
          (playerPos === "two" && otherMoveBlocks.includes("twoNoForceShift"));

        handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);

        if (!forceShiftEffectBlocked) {
          const otherAnimal = getAnimalInTeamByPos(
            theirTeam,
            yourMove.saSelection?.target?.pos ?? "one",
          );

          if (!otherAnimal) return;

          let isDamaging = true;
          if (
            (playerPos === "one"
              ? gameState.lastMove?.[(gameState.turnNumber ?? 1) - 1].playerTwo
                  ?.moveName === "ForceShift"
              : gameState.lastMove?.[(gameState.turnNumber ?? 1) - 1].playerOne
                  ?.moveName === "ForceShift") &&
            otherAnimal.name === "Flyer"
          ) {
            isDamaging = false;
          }

          if (hasEffect(otherAnimal, Effect["Cocoon"]) && isDamaging) {
            isDamaging = false;

            removeEffect(otherAnimal, Effect["Cocoon"], []);
          }

          if (isDamaging) {
            otherAnimal.hp--;
            battleAnimations.push({
              animationType: AnimationType.DealDamage,
              playerPosition: yourAnimal.player ?? "one",
              damage: 1,
              effectDesc: `${otherAnimal.name} took 1 damage from ${yourAnimal.name}'s force shift.`,
            });
          }
        }
      },
    },
    Flyer: {
      name: MoveName.ForceShiftMinor,
      force: Force.Storm,
      type: "Shift",
      specificName: "",

      description: "All of <b>your</b> buff tokens become permanent.",
      priority: "Shift",
      animalName: "Flyer",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const forceShiftEffectBlocked =
          (playerPos === "one" &&
            otherMoveBlocks.includes("oneNoForceShift")) ||
          (playerPos === "two" && otherMoveBlocks.includes("twoNoForceShift"));

        handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);

        if (!forceShiftEffectBlocked) {
          battleAnimations.push({
            animationType: AnimationType.EMPTY,
            playerPosition: playerPos,
            effectDesc: `${yourAnimal.name} made its buffs permanent.`,
          });

          if (yourAnimal.persistentEffects == null) {
            return;
          }

          Object.keys(yourAnimal.persistentEffects).forEach(
            (effectName: string) => {
              if (
                EFFECTS[effectName as Effect].isBuff &&
                yourAnimal.persistentEffects != null
              ) {
                yourAnimal.persistentEffects[effectName as Effect] = 3;
              }
            },
          );
        }
      },
    },
    Myth: {
      name: MoveName.ForceShiftMinor,
      force: Force.Storm,
      type: "Shift",
      specificName: "",

      description: "Heal <b>2 HP</b> on one of your creatures.",
      priority: "Shift",
      animalName: "Myth",
      secondaryAction: SecondaryActionEffects["Myth-Minor"],
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const forceShiftEffectBlocked =
          (playerPos === "one" &&
            otherMoveBlocks.includes("oneNoForceShift")) ||
          (playerPos === "two" && otherMoveBlocks.includes("twoNoForceShift"));

        handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);

        if (!forceShiftEffectBlocked) {
          const animalToHeal = getAnimalInTeamByPos(
            yourTeam,
            yourMove.saSelection?.target?.pos ?? "one",
          );

          if (!animalToHeal || animalToHeal.hp <= 0) return;

          animalToHeal.hp = Math.min(
            animalToHeal.hp + 2,
            getAnimalMaxHP(animalToHeal.name),
          );

          battleAnimations.push({
            animationType: AnimationType.Heal,
            playerPosition: playerPos,
            effectDesc: `${yourAnimal.name} healed ${animalToHeal.name} by 2.`,
          });
        }
      },
    },
    Beast: {
      name: MoveName.ForceShiftMinor,
      force: Force.Storm,
      type: "Shift",
      specificName: "",

      description:
        "Gain <b>one</b> attack (strong, fast, or precise) for the rest of the game.",
      priority: "Shift",
      animalName: "Beast",
      secondaryAction: SecondaryActionEffects["Beast-Minor"],
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const forceShiftEffectBlocked =
          (playerPos === "one" &&
            otherMoveBlocks.includes("oneNoForceShift")) ||
          (playerPos === "two" && otherMoveBlocks.includes("twoNoForceShift"));

        handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);

        if (!forceShiftEffectBlocked) {
          if (!yourMove.saSelection?.extraMove) return;

          yourAnimal.moves.push({
            moveName: yourMove.saSelection.extraMove[0] as MoveName,
            isDisabled: false,
            isSeen: false,
          });

          battleAnimations.push({
            animationType: AnimationType.Buff,
            playerPosition: playerPos,
            effectDesc: `${yourAnimal.name} gained a new attack`,
          });
        }
      },
    },
  },
  [MoveName.ForceShiftMajor]: {
    Critter: {
      name: MoveName.ForceShiftMajor,
      force: Force.Storm,
      type: "Shift",
      specificName: "",

      description:
        "Create a |Cocoon| with <b>3</b> health. You are protected from taking damage this turn.",
      priority: "Shift",
      animalName: "Critter",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const forceShiftEffectBlocked =
          (playerPos === "one" &&
            otherMoveBlocks.includes("oneNoForceShift")) ||
          (playerPos === "two" && otherMoveBlocks.includes("twoNoForceShift"));

        handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);

        if (!forceShiftEffectBlocked) {
          addEffect(
            gameState,
            yourAnimal,
            Effect["Cocoon"],
            battleAnimations,
            null,
          );
          addEffect(
            gameState,
            yourAnimal,
            Effect["Cocoon"],
            battleAnimations,
            null,
          );
          addEffect(
            gameState,
            yourAnimal,
            Effect["Cocoon"],
            battleAnimations,
            null,
          );
        }
      },
    },
    Domesticate: {
      name: MoveName.ForceShiftMajor,
      force: Force.Storm,
      type: "Shift",
      specificName: "",

      description: "Fully reveal <b>all</b> of your opponent's creatures.",
      priority: "Shift",
      animalName: "Domesticate",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const forceShiftEffectBlocked =
          (playerPos === "one" &&
            otherMoveBlocks.includes("oneNoForceShift")) ||
          (playerPos === "two" && otherMoveBlocks.includes("twoNoForceShift"));

        handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);

        if (!forceShiftEffectBlocked) {
          for (const iterateTheirAnimal of [
            theirTeam.one,
            theirTeam.two,
            theirTeam.three,
          ]) {
            if (!iterateTheirAnimal || iterateTheirAnimal.name === "") continue;
            iterateTheirAnimal.isSeen = true;
            iterateTheirAnimal.moves.forEach((move) => (move.isSeen = true));
          }

          battleAnimations.push({
            animationType: AnimationType.EMPTY,
            playerPosition: playerPos,
            effectDesc: `${yourAnimal.name} revealed its opponents entire team.`,
          });
        }
      },
    },
    Dweller: {
      name: MoveName.ForceShiftMajor,
      force: Force.Storm,
      type: "Shift",
      specificName: "",

      description: "Deal 1 damage to <b>all</b> of your opponent's animals.",
      priority: "Shift",
      animalName: "Dweller",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const forceShiftEffectBlocked =
          (playerPos === "one" &&
            otherMoveBlocks.includes("oneNoForceShift")) ||
          (playerPos === "two" && otherMoveBlocks.includes("twoNoForceShift"));

        handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);

        if (!forceShiftEffectBlocked) {
          [theirTeam.one, theirTeam.two, theirTeam.three].forEach(
            (animal: FullAnimal | null) => {
              let damage = 0;
              if (!animal) return;
              if (animal.hp > 0) {
                let isDamaging = true;
                if (
                  theirMove.moveName === MoveName.ForceShift &&
                  theirAnimal.name === "Flyer"
                ) {
                  isDamaging = false;
                  damage = 0;
                }

                if (hasEffect(animal, Effect["Cocoon"]) && isDamaging) {
                  isDamaging = false;

                  removeEffect(animal, Effect["Cocoon"], battleAnimations);
                }

                if (isDamaging) {
                  damage = 1;
                  animal.hp -= 1;
                }
              }

              if (animal.pos == theirAnimal.pos) {
                battleAnimations.push({
                  animationType: AnimationType.DealDamage,
                  playerPosition: playerPos,
                  damage: damage,
                  effectDesc: `${animal.name} dealt 1 damage to each creature on its opponent's team.`,
                });
              }
            },
          );
        }
      },
    },
    Flyer: {
      name: MoveName.ForceShiftMajor,
      force: Force.Storm,
      type: "Shift",
      specificName: "",

      description: "All of <b>your team's</b> buff tokens become permanent.",
      priority: "Shift",
      animalName: "Flyer",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const forceShiftEffectBlocked =
          (playerPos === "one" &&
            otherMoveBlocks.includes("oneNoForceShift")) ||
          (playerPos === "two" && otherMoveBlocks.includes("twoNoForceShift"));

        handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);

        if (!forceShiftEffectBlocked) {
          battleAnimations.push({
            animationType: AnimationType.EMPTY,
            playerPosition: playerPos,
            effectDesc: `${yourAnimal.name} made all its teams buffs permanent.`,
          });
          for (const iterateYourAnimal of [
            yourTeam.one,
            yourTeam.two,
            yourTeam.three,
          ]) {
            if (!iterateYourAnimal || iterateYourAnimal.name === "") continue;

            if (iterateYourAnimal.persistentEffects == null) continue;

            Object.keys(iterateYourAnimal.persistentEffects).forEach(
              (effectName: string) => {
                if (
                  EFFECTS[effectName as Effect].isBuff &&
                  iterateYourAnimal.persistentEffects != null
                ) {
                  iterateYourAnimal.persistentEffects[effectName as Effect] = 3;
                }
              },
            );
          }
        }
      },
    },
    Myth: {
      name: MoveName.ForceShiftMajor,
      force: Force.Storm,
      type: "Shift",
      specificName: "",
      description: "<b>Fully heal</b> one of your creatures.",
      priority: "Shift",
      animalName: "Myth",
      secondaryAction: SecondaryActionEffects["Myth-Major"],
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const forceShiftEffectBlocked =
          (playerPos === "one" &&
            otherMoveBlocks.includes("oneNoForceShift")) ||
          (playerPos === "two" && otherMoveBlocks.includes("twoNoForceShift"));

        handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);

        if (!forceShiftEffectBlocked) {
          const animalToHeal = getAnimalInTeamByPos(
            yourTeam,
            yourMove.saSelection?.target?.pos ?? "one",
          );

          if (!animalToHeal) return;

          animalToHeal.hp = getAnimalMaxHP(animalToHeal.name);

          battleAnimations.push({
            animationType: AnimationType.EMPTY,
            playerPosition: playerPos,
            effectDesc: `${yourAnimal.name} fully healed ${animalToHeal.name}.`,
          });
        }
      },
    },
    Beast: {
      name: MoveName.ForceShiftMajor,
      force: Force.Storm,
      type: "Shift",
      specificName: "",

      description:
        "Gain <b>all three</b> attacks for the rest of the game. Gain one |Charge Token|.",
      priority: "Shift",
      animalName: "Beast",
      effect: (
        playerPos,
        gameState,
        yourTeam,
        theirTeam,
        yourMove,
        theirMove,
        yourAnimal,
        theirAnimal,
        otherMoveBlocks,
        battleAnimations,
      ) => {
        const forceShiftEffectBlocked =
          (playerPos === "one" &&
            otherMoveBlocks.includes("oneNoForceShift")) ||
          (playerPos === "two" && otherMoveBlocks.includes("twoNoForceShift"));

        handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);

        if (!forceShiftEffectBlocked) {
          if (
            !yourAnimal.moves.some((battleMove: BattleMoves) => {
              return battleMove.moveName === MoveName.Strong;
            })
          ) {
            yourAnimal.moves.push({
              moveName: MoveName.Strong,
              isDisabled: false,
              isSeen: false,
            });
          }
          if (
            !yourAnimal.moves.some((battleMove: BattleMoves) => {
              return battleMove.moveName === MoveName.Precise;
            })
          ) {
            yourAnimal.moves.push({
              moveName: MoveName.Precise,
              isDisabled: false,
              isSeen: false,
            });
          }
          if (
            !yourAnimal.moves.some((battleMove: BattleMoves) => {
              return battleMove.moveName === MoveName.Fast;
            })
          ) {
            yourAnimal.moves.push({
              moveName: MoveName.Fast,
              isDisabled: false,
              isSeen: false,
            });
          }

          battleAnimations.push({
            animationType: AnimationType.EMPTY,
            playerPosition: playerPos,
            effectDesc: `${yourAnimal.name} gained all three attacks.`,
          });

          addEffect(
            gameState,
            yourAnimal,
            Effect["Charge Token"],
            battleAnimations,
            yourAnimal,
          );
        }
      },
    },
  },
};

const MoveTemplate: CommandMoveForceContainer = {
  [Force.Storm]: {
    name: MoveName.Parry,
    force: Force.Storm,
    type: "Parry",
    specificName: "",

    description: "",
    priority: "Parry",
    effect: (
      playerPos,
      gameState,
      yourTeam,
      theirTeam,
      yourMove,
      theirMove,
      yourAnimal,
      theirAnimal,
    ) => {},
  },
  [Force.Growth]: {
    name: MoveName.Parry,
    force: Force.Growth,
    type: "Parry",
    specificName: "",

    description: "",
    priority: "Parry",
    effect: (
      playerPos,
      gameState,
      yourTeam,
      theirTeam,
      yourMove,
      theirMove,
      yourAnimal,
      theirAnimal,
    ) => {},
  },
  [Force.Deep]: {
    name: MoveName.Parry,
    force: Force.Deep,
    type: "Parry",
    specificName: "",

    description: "",
    priority: "Parry",
    effect: (
      playerPos,
      gameState,
      yourTeam,
      theirTeam,
      yourMove,
      theirMove,
      yourAnimal,
      theirAnimal,
    ) => {},
  },
  [Force.Inferno]: {
    name: MoveName.Parry,
    force: Force.Inferno,
    type: "Parry",
    specificName: "",

    description: "",
    priority: "Parry",
    effect: (
      playerPos,
      gameState,
      yourTeam,
      theirTeam,
      yourMove,
      theirMove,
      yourAnimal,
      theirAnimal,
    ) => {},
  },
  [Force.Quiet]: {
    name: MoveName.Parry,
    force: Force.Quiet,
    type: "Parry",
    specificName: "",

    description: "",
    priority: "Parry",
    effect: (
      playerPos,
      gameState,
      yourTeam,
      theirTeam,
      yourMove,
      theirMove,
      yourAnimal,
      theirAnimal,
      otherMoveBo,
    ) => {},
  },
};

const AnimalMoveTemplate: CommandMoveAnimalContainer = {
  Critter: {
    name: MoveName.ForceShift,
    force: Force.Storm,
    type: "Shift",
    specificName: "",

    description: "",
    priority: "Shift",
    effect: (
      playerPos,
      gameState,
      yourTeam,
      theirTeam,
      yourMove,
      theirMove,
      yourAnimal,
      theirAnimal,
      otherMoveBlocks,
      battleAnimations,
    ) => {
      const forceShiftEffectBlocked =
        (playerPos === "one" && otherMoveBlocks.includes("oneNoForceShift")) ||
        (playerPos === "two" && otherMoveBlocks.includes("twoNoForceShift"));

      if (!forceShiftEffectBlocked) {
      }

      handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);
    },
  },
  Domesticate: {
    name: MoveName.ForceShift,
    force: Force.Storm,
    type: "Shift",
    specificName: "",

    description: "",
    priority: "Shift",
    effect: (
      playerPos,
      gameState,
      yourTeam,
      theirTeam,
      yourMove,
      theirMove,
      yourAnimal,
      theirAnimal,
      otherMoveBlocks,
      battleAnimations,
    ) => {
      const forceShiftEffectBlocked =
        (playerPos === "one" && otherMoveBlocks.includes("oneNoForceShift")) ||
        (playerPos === "two" && otherMoveBlocks.includes("twoNoForceShift"));

      if (!forceShiftEffectBlocked) {
      }

      handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);
    },
  },
  Dweller: {
    name: MoveName.ForceShift,
    force: Force.Storm,
    type: "Shift",
    specificName: "",

    description: "",
    priority: "Shift",
    effect: (
      playerPos,
      gameState,
      yourTeam,
      theirTeam,
      yourMove,
      theirMove,
      yourAnimal,
      theirAnimal,
      otherMoveBlocks,
      battleAnimations,
    ) => {
      const forceShiftEffectBlocked =
        (playerPos === "one" && otherMoveBlocks.includes("oneNoForceShift")) ||
        (playerPos === "two" && otherMoveBlocks.includes("twoNoForceShift"));

      if (!forceShiftEffectBlocked) {
      }

      handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);
    },
  },
  Flyer: {
    name: MoveName.ForceShift,
    force: Force.Storm,
    type: "Shift",
    specificName: "",

    description: "",
    priority: "Shift",
    effect: (
      playerPos,
      gameState,
      yourTeam,
      theirTeam,
      yourMove,
      theirMove,
      yourAnimal,
      theirAnimal,
      otherMoveBlocks,
      battleAnimations,
    ) => {
      const forceShiftEffectBlocked =
        (playerPos === "one" && otherMoveBlocks.includes("oneNoForceShift")) ||
        (playerPos === "two" && otherMoveBlocks.includes("twoNoForceShift"));

      if (!forceShiftEffectBlocked) {
      }

      handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);
    },
  },
  Myth: {
    name: MoveName.ForceShift,
    force: Force.Storm,
    type: "Shift",
    specificName: "",

    description: "",
    priority: "Shift",
    effect: (
      playerPos,
      gameState,
      yourTeam,
      theirTeam,
      yourMove,
      theirMove,
      yourAnimal,
      theirAnimal,
      otherMoveBlocks,
      battleAnimations,
    ) => {
      const forceShiftEffectBlocked =
        (playerPos === "one" && otherMoveBlocks.includes("oneNoForceShift")) ||
        (playerPos === "two" && otherMoveBlocks.includes("twoNoForceShift"));

      if (!forceShiftEffectBlocked) {
      }

      handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);
    },
  },
  Beast: {
    name: MoveName.ForceShift,
    force: Force.Storm,
    type: "Shift",
    specificName: "",

    description: "",
    priority: "Shift",
    effect: (
      playerPos,
      gameState,
      yourTeam,
      theirTeam,
      yourMove,
      theirMove,
      yourAnimal,
      theirAnimal,
      otherMoveBlocks,
      battleAnimations,
    ) => {
      const forceShiftEffectBlocked =
        (playerPos === "one" && otherMoveBlocks.includes("oneNoForceShift")) ||
        (playerPos === "two" && otherMoveBlocks.includes("twoNoForceShift"));

      if (!forceShiftEffectBlocked) {
      }

      handleForceShift(gameState, playerPos, yourAnimal, battleAnimations);
    },
  },
};
