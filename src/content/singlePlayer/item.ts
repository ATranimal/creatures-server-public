import { heal, removeEffect } from "../../battleMoveLogic";
import { Item, ItemEffectParams, ItemTypes } from "../../models/item.models";
import { CommandMoveSelfContainer } from "../../models/moves.models";
import { getAnimalMaxHP } from "../animal";
import { Effect, EFFECTS } from "../effects";

export const itemCommandMoves: ItemCommandMoveSet = {
  [ItemTypes.Heal2]: {
    ["Self"]: {
      name: ItemTypes.Heal2,
      type: "Item",
      specificName: "Heal 2",
      description: "",
      priority: "Item",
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
        battleAnimations
      ) => {
        heal(yourAnimal, 2, battleAnimations);
      },
    },
  },
  [ItemTypes.ResetRage]: {
    ["Self"]: {
      name: ItemTypes.ResetRage,
      type: "Item",
      specificName: "Heal 2",
      description: "",
      priority: "Item",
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
        battleAnimations
      ) => {
        yourAnimal.rage = 0;
      },
    },
  },
  [ItemTypes.HealShifter]: {
    ["Self"]: {
      name: ItemTypes.HealShifter,
      type: "Item",
      specificName: "Heal 2",
      description: "",
      priority: "Item",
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
        battleAnimations
      ) => {
        gameState.trainerHP.one = Math.min(gameState.trainerHP.one + 1, 4);
      },
    },
  },
  [ItemTypes.RemoveDebuffs]: {
    ["Self"]: {
      name: ItemTypes.RemoveDebuffs,
      type: "Item",
      specificName: "Heal 2",
      description: "",
      priority: "Item",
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
        battleAnimations
      ) => {
        if (!yourAnimal.persistentEffects) return;

        Object.keys(yourAnimal.persistentEffects).forEach((key) => {
          if (!EFFECTS[key as Effect].isBuff) {
            if (yourAnimal.persistentEffects?.hasOwnProperty(key)) {
              removeEffect(yourAnimal, key as Effect, battleAnimations);
            }
          }
        });
      },
    },
  },
};

export type ItemCommandMoveSet = {
  [item in ItemTypes]?: CommandMoveSelfContainer;
};
