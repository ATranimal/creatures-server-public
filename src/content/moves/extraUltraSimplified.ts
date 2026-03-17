import { Force } from "../forces";
import {
  ATTACKS,
  AnimationType,
  ExtraCommandMoveSet,
  MoveName,
} from "../../models/moves.models";
import {
  addEffect,
  addEffectWithReflection,
  addExtraEffectInfo,
  disableMove,
  heal,
  isAttacking,
  transferEffect,
} from "../../battleMoveLogic";
import { handleAttackLogic } from "../../attackLogic";
import { EFFECTS, Effect, SecondaryActionEffects } from "../effects";
import { BattleMoves, FullAnimal, getAnimalInTeamByPos } from "../animal";

export const extraUltraSimplifiedMoves: ExtraCommandMoveSet = {
  [MoveName.Hurricane]: {
    ["Self"]: {
      name: MoveName.Hurricane,
      type: "Status",
      specificName: "Hurricane",
      description: "Randomly reassign all tokens currently on the field.",
      priority: "AttackAndStatus",
      isUMove: true,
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
        let allAnimals = [
          yourTeam.one,
          yourTeam.two,
          theirTeam.one,
          theirTeam.two,
        ];

        if (!!yourTeam.three) allAnimals.push(yourTeam.three);
        if (!!theirTeam.three) allAnimals.push(theirTeam.three);

        allAnimals = allAnimals.filter((animal: FullAnimal | null) => {
          return !!animal && animal.hp > 0;
        });

        allAnimals.forEach((iterateAllAnimals: FullAnimal) => {
          if (!!iterateAllAnimals.persistentEffects) {
            Object.keys(iterateAllAnimals.persistentEffects).forEach(
              (effect: string) => {
                const effectStackAmount =
                  iterateAllAnimals.persistentEffects?.[effect as Effect] ?? 0;

                if (EFFECTS[effect as Effect].isUnmoveable) {
                  return;
                }

                const randomAnimalToGiveToken =
                  allAnimals[Math.floor(Math.random() * allAnimals.length)];
                for (let i = 0; i < effectStackAmount; i++) {
                  transferEffect(
                    gameState,
                    iterateAllAnimals,
                    randomAnimalToGiveToken,
                    effect as Effect,
                    battleAnimations,
                  );
                }
              },
            );
          }
        });
      },
    },
  },
  [MoveName.BloodDraw]: {
    ["Self"]: {
      name: MoveName.BloodDraw,
      type: "Status",
      specificName: "Blood Draw",
      description: "Lose 1 HP to heal 2 HP on a benched animals.",
      priority: "AttackAndStatus",
      isUMove: true,
      secondaryAction: SecondaryActionEffects["BloodDraw"],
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
        const animalToHeal = getAnimalInTeamByPos(
          yourTeam,
          yourMove.saSelection?.target?.pos ?? "one",
        );

        if (!animalToHeal || animalToHeal.hp <= 0) return;

        if (yourAnimal.hp >= 1) {
          yourAnimal.hp = yourAnimal.hp - 1;
          yourAnimal.hp = Math.max(yourAnimal.hp, 0);
          battleAnimations.push({
            animationType: AnimationType.LoseHP,
            playerPosition: playerPos,
            damage: 1,
            effectDesc: `${yourAnimal.name} lost 1 HP to heal ${animalToHeal.name}.`,
          });
        } else {
          return;
        }
        heal(animalToHeal, 2, []);
      },
    },
  },
  [MoveName.Disorient]: {
    ["Self"]: {
      name: MoveName.Disorient,
      type: "Status",
      specificName: "Disorient",
      description:
        "If the opponent force shifts this turn, the force shift has no effect. This move cannot be used two turns in a row.",
      priority: "PreShift",
      isUMove: true,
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
        if (playerPos == "one") {
          otherMoveBlocks.push("twoNoForceShift");
        } else {
          otherMoveBlocks.push("oneNoForceShift");
        }

        battleAnimations.push({
          animationType: AnimationType.Debuff,
          playerPosition: theirAnimal.player ?? "two",
          effectDesc: `${yourAnimal.name} disoriented ${theirAnimal.name}.`,
        });
      },
    },
  },
  [MoveName.Mimic]: {
    ["Self"]: {
      name: MoveName.Mimic,
      type: "Status",
      specificName: "Mimic",
      description: "Copy the opponent's tokens.",
      priority: "AttackAndStatus",
      isUMove: true,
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
        if (!!theirAnimal.persistentEffects) {
          Object.keys(theirAnimal.persistentEffects).forEach((effect) => {
            const effectStackAmount =
              theirAnimal.persistentEffects?.[effect as Effect] ?? 0;

            for (let i = 0; i < effectStackAmount; i++) {
              addEffect(
                gameState,
                yourAnimal,
                effect as Effect,
                battleAnimations,
                null,
              );

              // TODO: Bake in the number in the effect description
              if (effect == Effect["Trap"]) {
                addExtraEffectInfo(yourAnimal, Effect["Trap"], 3);
              } else if (effect == Effect["Venom"]) {
                addExtraEffectInfo(yourAnimal, Effect["Venom"], 3);
              }
            }
          });
        }
      },
    },
  },
  [MoveName.Venom]: {
    ["Self"]: {
      name: MoveName.Venom,
      type: "Status",
      specificName: "Venom",
      description:
        "Your opponent gains a venom token (0.5 Damage every 2 turns).",
      priority: "AttackAndStatus",
      isUMove: true,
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
          Effect["Venom"],
          battleAnimations,
          otherMoveBlocks,
          theirAnimal,
          yourTeam,
          yourAnimal,
          yourAnimal,
          (targetAnimal) => {
            addExtraEffectInfo(targetAnimal, Effect["Venom"], 3);
          },
        );
      },
    },
  },
  [MoveName.Trap]: {
    ["Self"]: {
      name: MoveName.Trap,
      type: "Status",
      specificName: "Trap",
      description:
        "The opponent animal is trapped and cannot switch for 2 turns",
      priority: "AttackAndStatus",
      isUMove: true,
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
          Effect["Trap"],
          battleAnimations,
          otherMoveBlocks,
          theirAnimal,
          yourTeam,
          yourAnimal,
          yourAnimal,
          (targetAnimal) => {
            addExtraEffectInfo(targetAnimal, Effect["Trap"], 3);
          },
        );
      },
    },
  },
  [MoveName.Backstab]: {
    ["Self"]: {
      name: MoveName.Backstab,
      type: "Attack",
      specificName: "Backstab",
      description:
        "Deals 2 damage on parry, and 1 damage on unopposed. Always gets overpowered by attacks.",
      priority: "AttackAndStatus",
      isUMove: true,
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
      },
    },
  },
  [MoveName.Scout]: {
    ["Self"]: {
      name: MoveName.Scout,
      type: "Status",
      specificName: "Scout",
      description: "If the opponent uses parry, reveal all of their attacks.",
      priority: "AttackAndStatus",
      isUMove: true,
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
        if (theirMove.moveName == MoveName.Parry) {
          theirAnimal.moves.forEach((move) => (move.isSeen = true));

          battleAnimations.push({
            animationType: AnimationType.Buff,
            playerPosition: playerPos,
            effectDesc: `${yourAnimal.name} scouted ${theirAnimal.name}'s moves.`,
          });
        } else {
          battleAnimations.push({
            animationType: AnimationType.Buff,
            playerPosition: playerPos,
            effectDesc: `${yourAnimal.name} failed to scout.`,
          });
        }
      },
    },
  },
  [MoveName.StanceChange]: {
    ["Self"]: {
      name: MoveName.StanceChange,
      type: "Status",
      specificName: "Stance Change",
      description: "Swap your attacks.",
      priority: "AttackAndStatus",
      secondaryAction: SecondaryActionEffects["StanceChange"],
      isUMove: true,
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
        // remove attacks and parry from moves
        yourAnimal.moves = yourAnimal.moves.filter((move: BattleMoves) => {
          return !ATTACKS.includes(move.moveName) && move.moveName != "Parry";
        });

        const strongDisabled = Object.keys(
          yourAnimal.persistentEffects ?? {},
        ).includes("Strong Disabled");
        const fastDisabled = Object.keys(
          yourAnimal.persistentEffects ?? {},
        ).includes("Fast Disabled");
        const preciseDisabled = Object.keys(
          yourAnimal.persistentEffects ?? {},
        ).includes("Precise Disabled");

        yourMove.saSelection?.extraMove?.forEach((moveName: string) => {
          yourAnimal.moves.push({
            moveName: moveName as MoveName,
            isDisabled:
              (moveName === "Strong" && strongDisabled) ||
              (moveName === "Fast" && fastDisabled) ||
              (moveName === "Precise" && preciseDisabled),
            isSeen: false,
          });
        });

        battleAnimations.push({
          animationType: AnimationType.Buff,
          playerPosition: playerPos,
          effectDesc: `${yourAnimal.name} changed its attacking moves.`,
        });
      },
    },
  },
  [MoveName.DummyStrong]: {
    ["Self"]: {
      name: MoveName.DummyStrong,
      type: "Attack",
      specificName: "Dummy Strong",
      description: "No effect.",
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
        handleAttackLogic({
          gameState,
          yourMove,
          theirMove,
          yourAnimal,
          theirAnimal,
          battleAnimations,
        });
      },
    },
  },
  [MoveName.DummyPrecise]: {
    ["Self"]: {
      name: MoveName.DummyPrecise,
      type: "Attack",
      specificName: "Dummy Precise",
      description: "No effect.",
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
        handleAttackLogic({
          gameState,
          yourMove,
          theirMove,
          yourAnimal,
          theirAnimal,

          battleAnimations,
        });
      },
    },
  },
  [MoveName.DummyFast]: {
    ["Self"]: {
      name: MoveName.DummyFast,
      type: "Attack",
      specificName: "Dummy Fast",
      description: "No effect.",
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
        handleAttackLogic({
          gameState,
          yourMove,
          theirMove,
          yourAnimal,
          theirAnimal,

          battleAnimations,
        });
      },
    },
  },
  [MoveName.DummyParry]: {
    ["Self"]: {
      name: MoveName.DummyParry,
      type: "Parry",
      specificName: "",
      description: "No effect.",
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
      },
    },
  },
  [MoveName.UltraStrong]: {
    [Force.Storm]: {
      name: MoveName.UltraStrong,
      force: Force.Storm,
      type: "Attack",
      specificName: "UltraStrong",
      description:
        "Deals base 1.5 damage; loses to ties. \n\n If you |Overpower| the opponent, gain a |Sure-Fire Hit Token|.",
      priority: "AttackAndStatus",
      isUMove: true,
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
            baseDamage: 1.5,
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
      name: MoveName.UltraStrong,
      force: Force.Growth,
      type: "Attack",
      specificName: "UltraStrong",

      description:
        "Deals base 1.5 damage; loses to ties. \n\n If you |Overpower| the opponent, heal 0.5 HP.",
      priority: "AttackAndStatus",
      isUMove: true,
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
            baseDamage: 1.5,
          });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
          heal(yourAnimal, 0.5, battleAnimations);
        }
      },
    },
    [Force.Deep]: {
      name: MoveName.UltraStrong,
      force: Force.Deep,
      type: "Attack",
      specificName: "UltraStrong",

      description:
        "Deals base 1.5 damage; loses to ties. \n\n If you |Overpower| the opponent, deal +0.5 damage.",
      priority: "AttackAndStatus",
      isUMove: true,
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
          baseDamage: 1.5,
        });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
          theirAnimal.hp -= 0.5;
          theirAnimal.hp = Math.max(theirAnimal.hp, 0);
        }
      },
    },
    [Force.Inferno]: {
      name: MoveName.UltraStrong,
      force: Force.Inferno,
      type: "Attack",
      specificName: "UltraStrong",

      description:
        "Deals base 1.5 damage; loses to ties. \n\n If you |Overpower| the opponent, disable the attack they used.",
      priority: "AttackAndStatus",
      isUMove: true,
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
          baseDamage: 1.5,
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
      name: MoveName.UltraStrong,
      force: Force.Quiet,
      type: "Attack",
      specificName: "UltraStrong",
      description:
        "Deals base 1.5 damage; loses to ties. \n\n If you |Overpower| the opponent, they gain a |Neutralized Token|.",
      priority: "AttackAndStatus",
      isUMove: true,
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
          baseDamage: 1.5,
        });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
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
  [MoveName.UltraFast]: {
    [Force.Storm]: {
      name: MoveName.UltraFast,
      force: Force.Storm,
      type: "Attack",
      specificName: "UltraFast",

      description:
        "Deals base 1.5 damage; loses to ties. \n\n If you |Overpower| the opponent, gain a |Sure-Fire Hit Token|.",
      priority: "AttackAndStatus",
      isUMove: true,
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
            baseDamage: 1.5,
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
      name: MoveName.UltraFast,
      force: Force.Growth,
      type: "Attack",
      specificName: "UltraFast",

      description:
        "Deals base 1.5 damage; loses to ties. \n\n If you |Overpower| the opponent, heal 0.5 HP.",
      priority: "AttackAndStatus",
      isUMove: true,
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
            baseDamage: 1.5,
          });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
          heal(yourAnimal, 0.5, battleAnimations);
        }
      },
    },
    [Force.Deep]: {
      name: MoveName.UltraFast,
      force: Force.Deep,
      type: "Attack",
      specificName: "UltraFast",

      description:
        "Deals base 1.5 damage; loses to ties. \n\n If you |Overpower| the opponent, deal +0.5 damage.",
      priority: "AttackAndStatus",
      isUMove: true,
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
          baseDamage: 1.5,
        });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
          theirAnimal.hp -= 0.5;
          theirAnimal.hp = Math.max(theirAnimal.hp, 0);
        }
      },
    },
    [Force.Inferno]: {
      name: MoveName.UltraFast,
      force: Force.Inferno,
      type: "Attack",
      specificName: "UltraFast",

      description:
        "Deals base 1.5 damage; loses to ties. \n\n If you |Overpower| the opponent, disable the attack they used.",
      priority: "AttackAndStatus",
      isUMove: true,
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
          baseDamage: 1.5,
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
      name: MoveName.UltraFast,
      force: Force.Quiet,
      type: "Attack",
      specificName: "UltraFast",

      description:
        "Deals base 1.5 damage; loses to ties. \n\n If you |Overpower| the opponent, they gain a |Neutralized Token|.",
      priority: "AttackAndStatus",
      isUMove: true,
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
          baseDamage: 1.5,
        });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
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
  [MoveName.UltraPrecise]: {
    [Force.Storm]: {
      name: MoveName.UltraPrecise,
      force: Force.Storm,
      type: "Attack",
      specificName: "UltraPrecise",

      description:
        "Deals base 1.5 damage; loses to ties. \n\n If you |Overpower| the opponent, gain a |Sure-Fire Hit Token|.",
      priority: "AttackAndStatus",
      isUMove: true,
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
            baseDamage: 1.5,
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
      name: MoveName.UltraPrecise,
      force: Force.Growth,
      type: "Attack",
      specificName: "ultraPrecise",

      description:
        "Deals base 1.5 damage; loses to ties. \n\n If you |Overpower| the opponent, heal 0.5 HP.",
      priority: "AttackAndStatus",
      isUMove: true,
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
            baseDamage: 1.5,
          });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
          heal(yourAnimal, 0.5, battleAnimations);
        }
      },
    },
    [Force.Deep]: {
      name: MoveName.UltraPrecise,
      force: Force.Deep,
      type: "Attack",
      specificName: "UltraPrecise",

      description:
        "Deals base 1.5 damage; loses to ties. \n\n If you |Overpower| the opponent, deal +0.5 damage.",
      priority: "AttackAndStatus",
      isUMove: true,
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
          baseDamage: 1.5,
        });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
          theirAnimal.hp -= 0.5;
          theirAnimal.hp = Math.max(theirAnimal.hp, 0);
        }
      },
    },
    [Force.Inferno]: {
      name: MoveName.UltraPrecise,
      force: Force.Inferno,
      type: "Attack",
      specificName: "UltraPrecise",

      description:
        "Deals base 1.5 damage; loses to ties. \n\n If you |Overpower| the opponent, disable the attack they used.",
      priority: "AttackAndStatus",
      isUMove: true,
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
          baseDamage: 1.5,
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
      name: MoveName.UltraPrecise,
      force: Force.Quiet,
      type: "Attack",
      specificName: "UltraPrecise",

      description:
        "Deals base 1.5 damage; loses to ties. \n\n If you |Overpower| the opponent, they gain a |Neutralized Token|.",
      priority: "AttackAndStatus",
      isUMove: true,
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
          baseDamage: 1.5,
        });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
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
  [MoveName.RecklessStrong]: {
    [Force.Storm]: {
      name: MoveName.RecklessStrong,
      force: Force.Storm,
      type: "Attack",
      specificName: "RecklessStrong",
      description:
        "Deals base 1.5 damage; the user always takes 0.5 recoil damage. \n\n If you |Overpower| the opponent, gain a |Sure-Fire Hit Token|.",
      priority: "AttackAndStatus",
      isUMove: true,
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
            baseDamage: 1.5,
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
      name: MoveName.RecklessStrong,
      force: Force.Growth,
      type: "Attack",
      specificName: "RecklessStrong",

      description:
        "Deals base 1.5 damage; the user always takes 0.5 recoil damage. \n\n If you |Overpower| the opponent, heal 0.5 HP.",
      priority: "AttackAndStatus",
      isUMove: true,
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
            baseDamage: 1.5,
          });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
          heal(yourAnimal, 0.5, battleAnimations);
        }
      },
    },
    [Force.Deep]: {
      name: MoveName.RecklessStrong,
      force: Force.Deep,
      type: "Attack",
      specificName: "RecklessStrong",

      description:
        "Deals base 1.5 damage; the user always takes 0.5 recoil damage. \n\n If you |Overpower| the opponent, deal +0.5 damage.",
      priority: "AttackAndStatus",
      isUMove: true,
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
          baseDamage: 1.5,
        });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
          theirAnimal.hp -= 0.5;
          theirAnimal.hp = Math.max(theirAnimal.hp, 0);
        }
      },
    },
    [Force.Inferno]: {
      name: MoveName.RecklessStrong,
      force: Force.Inferno,
      type: "Attack",
      specificName: "RecklessStrong",

      description:
        "Deals base 1.5 damage; the user always takes 0.5 recoil damage. \n\n If you |Overpower| the opponent, disable the attack they used.",
      priority: "AttackAndStatus",
      isUMove: true,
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
          baseDamage: 1.5,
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
      name: MoveName.RecklessStrong,
      force: Force.Quiet,
      type: "Attack",
      specificName: "RecklessStrong",
      description:
        "Deals base 1.5 damage; the user always takes 0.5 recoil damage. \n\n If you |Overpower| the opponent, they gain a |Neutralized Token|.",
      priority: "AttackAndStatus",
      isUMove: true,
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
          baseDamage: 1.5,
        });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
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
  [MoveName.RecklessFast]: {
    [Force.Storm]: {
      name: MoveName.RecklessFast,
      force: Force.Storm,
      type: "Attack",
      specificName: "RecklessFast",

      description:
        "Deals base 1.5 damage; the user always takes 0.5 recoil damage. \n\n If you |Overpower| the opponent, gain a |Sure-Fire Hit Token|.",
      priority: "AttackAndStatus",
      isUMove: true,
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
            baseDamage: 1.5,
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
      name: MoveName.RecklessFast,
      force: Force.Growth,
      type: "Attack",
      specificName: "RecklessFast",

      description:
        "Deals base 1.5 damage; the user always takes 0.5 recoil damage. \n\n If you |Overpower| the opponent, heal 0.5 HP.",
      priority: "AttackAndStatus",
      isUMove: true,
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
            baseDamage: 1.5,
          });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
          heal(yourAnimal, 0.5, battleAnimations);
        }
      },
    },
    [Force.Deep]: {
      name: MoveName.RecklessFast,
      force: Force.Deep,
      type: "Attack",
      specificName: "RecklessFast",

      description:
        "Deals base 1.5 damage; the user always takes 0.5 recoil damage. \n\n If you |Overpower| the opponent, deal +0.5 damage.",
      priority: "AttackAndStatus",
      isUMove: true,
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
          baseDamage: 1.5,
        });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
          theirAnimal.hp -= 0.5;
          theirAnimal.hp = Math.max(theirAnimal.hp, 0);
        }
      },
    },
    [Force.Inferno]: {
      name: MoveName.RecklessFast,
      force: Force.Inferno,
      type: "Attack",
      specificName: "RecklessFast",

      description:
        "Deals base 1.5 damage; the user always takes 0.5 recoil damage. \n\n If you |Overpower| the opponent, disable the attack they used.",
      priority: "AttackAndStatus",
      isUMove: true,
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
          baseDamage: 1.5,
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
      name: MoveName.RecklessFast,
      force: Force.Quiet,
      type: "Attack",
      specificName: "RecklessFast",

      description:
        "Deals base 1.5 damage; the user always takes 0.5 recoil damage. \n\n If you |Overpower| the opponent, they gain a |Neutralized Token|.",
      priority: "AttackAndStatus",
      isUMove: true,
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
          baseDamage: 1.5,
        });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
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
  [MoveName.RecklessPrecise]: {
    [Force.Storm]: {
      name: MoveName.RecklessPrecise,
      force: Force.Storm,
      type: "Attack",
      specificName: "RecklessPrecise",

      description:
        "Deals base 1.5 damage; the user always takes 0.5 recoil damage. \n\n If you |Overpower| the opponent, gain a |Sure-Fire Hit Token|.",
      priority: "AttackAndStatus",
      isUMove: true,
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
            baseDamage: 1.5,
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
      name: MoveName.RecklessPrecise,
      force: Force.Growth,
      type: "Attack",
      specificName: "ultraPrecise",

      description:
        "Deals base 1.5 damage; the user always takes 0.5 recoil damage. \n\n If you |Overpower| the opponent, heal 0.5 HP.",
      priority: "AttackAndStatus",
      isUMove: true,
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
            baseDamage: 1.5,
          });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
          heal(yourAnimal, 0.5, battleAnimations);
        }
      },
    },
    [Force.Deep]: {
      name: MoveName.RecklessPrecise,
      force: Force.Deep,
      type: "Attack",
      specificName: "RecklessPrecise",

      description:
        "Deals base 1.5 damage; the user always takes 0.5 recoil damage. \n\n If you |Overpower| the opponent, deal +0.5 damage.",
      priority: "AttackAndStatus",
      isUMove: true,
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
          baseDamage: 1.5,
        });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
          theirAnimal.hp -= 0.5;
          theirAnimal.hp = Math.max(theirAnimal.hp, 0);
        }
      },
    },
    [Force.Inferno]: {
      name: MoveName.RecklessPrecise,
      force: Force.Inferno,
      type: "Attack",
      specificName: "RecklessPrecise",

      description:
        "Deals base 1.5 damage; the user always takes 0.5 recoil damage. \n\n If you |Overpower| the opponent, disable the attack they used.",
      priority: "AttackAndStatus",
      isUMove: true,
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
          baseDamage: 1.5,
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
      name: MoveName.RecklessPrecise,
      force: Force.Quiet,
      type: "Attack",
      specificName: "RecklessPrecise",

      description:
        "If you |Overpower| the opponent, they gain a |Neutralized Token|.",
      priority: "AttackAndStatus",
      isUMove: true,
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
          baseDamage: 1.5,
        });

        if (!isDamaging || isNeutralized) return;

        if (isOverpowering) {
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
  [MoveName.Struggle]: {
    ["Self"]: {
      name: MoveName.Struggle,
      type: "Attack",
      specificName: "Struggle",

      description: "Hurt yourself and your opponent. Cannot overpower.",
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
      },
    },
  },
  [MoveName.Cleanup]: {
    ["Self"]: {
      name: MoveName.Cleanup,
      type: "Status",
      specificName: "Cleanup",
      description: "Remove all rats and roaches from the battlefield.",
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
        if (!gameState.stormBossInfo) return;

        const info = gameState.stormBossInfo;

        info.rats = 0;
        info.roachsOne = 0;
        info.roachsTwo = 0;
        info.roachsThree = 0;

        battleAnimations.push({
          playerPosition: playerPos,
          animationType: AnimationType.Cleanup,
          effectDesc: `You cleared all pests.`,
        });
      },
    },
  },
};
