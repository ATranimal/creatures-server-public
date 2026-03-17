import {
  BattleMoves,
  FullAnimal,
  FullTeam,
  getAnimalMaxHP,
} from "./content/animal";
import { Position } from "../pages/api/moves";
import { MovePriorityArray } from "../pages/api/moves";
import {
  Decay,
  EFFECTS,
  Effect,
  SecondaryActionEffects,
} from "./content/effects";
import { CREATURE_ORDER, FORCE_ORDER, Force } from "./content/forces";
import { GameState } from "./models/gameState.models";
import {
  ATTACKS,
  AnimationType,
  BattleAnimations,
  CommandMove,
  CommandMoveAnimalContainer,
  CommandMoveForceContainer,
  CommandMoveSelfContainer,
  MoveName,
  OtherMoveBlocks,
  STATUS_MOVES,
  SelectedCommandMove,
} from "./models/moves.models";
import { PlayerPosition } from "./models/gameState.models";
import { ultraSimplifiedMoves } from "./content/moves/ultraSimplified";
import { extraUltraSimplifiedMoves } from "./content/moves/extraUltraSimplified";
import { ChallengeSettings, ChallengeType } from "./models/challenges.models";
import { checkRatFail } from "./stormBoss";
import {
  EquipmentBuffsTypes,
  EquipmentNerfsTypes,
} from "./content/singlePlayer/equipment";
import { EquipmentItem } from "./models/equipment.models";
import { itemCommandMoves } from "./content/singlePlayer/item";
import { ItemTypes } from "./models/item.models";

export function handleCommandMoveEffect(
  state: GameState,
  playerOne: FullTeam,
  playerTwo: FullTeam,
): BattleAnimations[] {
  const selectedMoveOne = state.nextMove?.playerOne;
  const selectedMoveTwo = state.nextMove?.playerTwo;

  const animalOne =
    state.active?.playerOne && playerOne?.[state.active.playerOne];
  const animalTwo =
    state.active?.playerTwo && playerTwo?.[state.active.playerTwo];

  // Make sure both moves are selected and we have all info
  if (
    !selectedMoveOne ||
    !selectedMoveTwo ||
    !playerOne ||
    !playerTwo ||
    !animalOne ||
    !animalTwo ||
    !state.active ||
    !state.active.playerOne ||
    !state.active.playerTwo
  ) {
    return [];
  }

  const commandMoveOne = getCommandMove(animalOne, selectedMoveOne?.moveName);
  const commandMoveTwo = getCommandMove(animalTwo, selectedMoveTwo?.moveName);

  if (!commandMoveOne || !commandMoveTwo) return [];

  // TODO: Add rage related stuff + shifter damage
  const battleAnimations: BattleAnimations[] = [];

  // get priority for command moves, and set them up in order
  const orderedMoves = getOrderedCommandMoves(
    selectedMoveOne,
    selectedMoveTwo,
    commandMoveOne,
    commandMoveTwo,
  );
  const otherMoveBlocks: OtherMoveBlocks[] = [];

  animalOne.isDoubleParryActive = false;
  animalTwo.isDoubleParryActive = false;

  // execute the effects of each command move
  orderedMoves.forEach((move: SelectedCommandMove) => {
    const updatedAnimalOne =
      state.active?.playerOne && playerOne?.[state.active.playerOne];
    const updatedAnimalTwo =
      state.active?.playerTwo && playerTwo?.[state.active.playerTwo];

    const playerPos = move.animalUsingMove.player as PlayerPosition;
    const theirMove = playerPos === "one" ? selectedMoveTwo : selectedMoveOne;
    const yourAnimal =
      playerPos === "one" ? updatedAnimalOne : updatedAnimalTwo;
    const theirAnimal =
      playerPos === "one" ? updatedAnimalTwo : updatedAnimalOne;
    const yourTeam = playerPos === "one" ? playerOne : playerTwo;
    const theirTeam = playerPos === "one" ? playerTwo : playerOne;

    const commandMove = getCommandMove(yourAnimal as FullAnimal, move.moveName);

    if (!commandMove) return;
    if (yourAnimal?.hp === 0) return;

    battleAnimations.push({
      playerPosition: playerPos,
      animationType: AnimationType.HighlightMove,
    });

    const theirAnimalStartingHP = theirAnimal?.hp || 0;

    // Rat fail check: player one's non-exempt moves have a chance to fail per rat
    if (checkRatFail(state, playerPos, move.moveName as string)) {
      battleAnimations.push({
        playerPosition: playerPos,
        animationType: AnimationType.RatFail,
        effectDesc: `${yourAnimal?.name}'s move failed due to the rats.`,
      });
    } else {
      commandMove.effect(
        playerPos,
        state,
        yourTeam,
        theirTeam,
        move,
        theirMove,
        yourAnimal as FullAnimal,
        theirAnimal as FullAnimal,
        otherMoveBlocks,
        battleAnimations,
      );
    }

    // is damage flow chart
    if (
      theirAnimal?.hp ||
      (0 < theirAnimalStartingHP && theirAnimal?.hp) ||
      0 > 0
    ) {
      if (
        state.challenges?.some(
          (c: ChallengeSettings) => c.type === ChallengeType.DamageRemovesBuff,
        ) &&
        theirAnimal?.player == "one"
      ) {
        // Remove all buffs on damage
        for (const effect of Object.keys(
          theirAnimal?.persistentEffects || {},
        )) {
          if (EFFECTS[effect as Effect].isBuff) {
            removeEffect(
              theirAnimal as FullAnimal,
              effect as Effect,
              battleAnimations,
              true,
            );
          }
        }
      }
    }

    battleAnimations.push({
      playerPosition: playerPos,
      animationType: AnimationType.UnhighlightMove,
    });
  });

  // Handle seen move
  animalOne.moves.forEach((move: BattleMoves, idx: number) => {
    if (move.moveName === selectedMoveOne.moveName) {
      animalOne.moves[idx].isSeen = true;
    }
  });
  animalTwo.moves.forEach((move: BattleMoves, idx: number) => {
    if (move.moveName === selectedMoveTwo.moveName) {
      animalTwo.moves[idx].isSeen = true;
    }
  });

  return battleAnimations;
}

//* Specific Handlers

const getOrderedCommandMoves = (
  moveOne: SelectedCommandMove,
  moveTwo: SelectedCommandMove,
  commandMoveOne: CommandMove,
  commandMoveTwo: CommandMove,
): SelectedCommandMove[] => {
  const moveOnePriority = commandMoveOne.priority;
  const moveTwoPriority = commandMoveTwo.priority;

  const moveOnePriorityNumber = MovePriorityArray.indexOf(moveOnePriority);
  const moveTwoPriorityNumber = MovePriorityArray.indexOf(moveTwoPriority);

  // Equipment
  if (
    moveOne.animalUsingMove.equipment?.some((ei: EquipmentItem) =>
      ei.components.some(
        (c) => c.type === EquipmentBuffsTypes["AlwaysGoesFirst"],
      ),
    ) &&
    !moveTwo.animalUsingMove.equipment?.some((ei: EquipmentItem) =>
      ei.components.some(
        (c) => c.type === EquipmentBuffsTypes["AlwaysGoesFirst"],
      ),
    )
  ) {
    return [moveOne, moveTwo];
  } else if (
    moveTwo.animalUsingMove.equipment?.some((ei: EquipmentItem) =>
      ei.components.some(
        (c) => c.type === EquipmentBuffsTypes["AlwaysGoesFirst"],
      ),
    ) &&
    !moveOne.animalUsingMove.equipment?.some((ei: EquipmentItem) =>
      ei.components.some(
        (c) => c.type === EquipmentBuffsTypes["AlwaysGoesFirst"],
      ),
    )
  ) {
    return [moveOne, moveTwo];
  }

  if (
    moveOne.animalUsingMove.equipment?.some((ei: EquipmentItem) =>
      ei.components.some(
        (c) => c.type === EquipmentNerfsTypes["AlwaysGoesLast"],
      ),
    ) &&
    !moveTwo.animalUsingMove.equipment?.some((ei: EquipmentItem) =>
      ei.components.some(
        (c) => c.type === EquipmentNerfsTypes["AlwaysGoesLast"],
      ),
    )
  ) {
    return [moveOne, moveTwo];
  } else if (
    moveTwo.animalUsingMove.equipment?.some((ei: EquipmentItem) =>
      ei.components.some(
        (c) => c.type === EquipmentNerfsTypes["AlwaysGoesLast"],
      ),
    ) &&
    !moveOne.animalUsingMove.equipment?.some((ei: EquipmentItem) =>
      ei.components.some(
        (c) => c.type === EquipmentNerfsTypes["AlwaysGoesLast"],
      ),
    )
  ) {
    return [moveOne, moveTwo];
  }

  // Regular flow

  if (moveOnePriorityNumber < moveTwoPriorityNumber) {
    return [moveOne, moveTwo];
  } else if (moveTwoPriorityNumber < moveOnePriorityNumber) {
    return [moveTwo, moveOne];
  }
  // handle force + animal ties
  else {
    const animalOneForce = moveOne.animalUsingMove.primaryForce as Force;
    const animalTwoForce = moveTwo.animalUsingMove.primaryForce as Force;
    const forceOneIdx = FORCE_ORDER.indexOf(animalOneForce);
    const forceTwoIdx = FORCE_ORDER.indexOf(animalTwoForce);

    if (animalOneForce === Force.Storm && animalTwoForce === Force.Quiet) {
      return [moveTwo, moveOne];
    }
    if (animalTwoForce === Force.Storm && animalOneForce === Force.Quiet) {
      return [moveOne, moveTwo];
    }

    if (forceOneIdx < forceTwoIdx) {
      return [moveOne, moveTwo];
    } else if (forceTwoIdx < forceOneIdx) {
      return [moveTwo, moveOne];
    } else if (forceOneIdx === forceTwoIdx) {
      const creatureOneIdx = CREATURE_ORDER.indexOf(
        moveOne.animalUsingMove.name,
      );
      const creatureTwoIdx = CREATURE_ORDER.indexOf(
        moveTwo.animalUsingMove.name,
      );
      if (creatureOneIdx < creatureTwoIdx) {
        return [moveOne, moveTwo];
      } else if (creatureTwoIdx < creatureOneIdx) {
        return [moveTwo, moveOne];
      } else {
        const randomValue = Math.random();
        return randomValue < 0.5 ? [moveOne, moveTwo] : [moveTwo, moveOne];
      }
    } else {
      const randomValue = Math.random();
      return randomValue < 0.5 ? [moveOne, moveTwo] : [moveTwo, moveOne];
    }
  }
};

export function handleForceShift(
  state: GameState,
  playerPosition: PlayerPosition,
  animal: FullAnimal | null,
  battleAnimations: BattleAnimations[],
) {
  if (!animal) return;

  const newForce = animal.secondaryForce;
  animal.secondaryForce = animal.primaryForce;
  animal.primaryForce = newForce;
  animal.hasShifted = true;

  const shiftedRage = animal.rage;

  animal.rage = 0;

  // Remove any effects that need to be removed on shift
  for (const effect of Object.keys(animal.persistentEffects || {})) {
    if (EFFECTS[effect as Effect].decays === Decay.onShift) {
      removeEffect(animal, effect as Effect, battleAnimations);
    }
  }

  if (animal.persistentEffects?.hasOwnProperty(Effect["Power-Up Token"])) {
    const powerUpTokenStacks =
      animal.persistentEffects[Effect["Power-Up Token"]];

    if (!powerUpTokenStacks) return;

    removeAllStacksOfEffect(animal, Effect["Power-Up Token"]);

    for (let i = 0; i < powerUpTokenStacks; i++) {
      addEffect(
        state,
        animal,
        Effect["Permanent Strength Token"],
        battleAnimations,
        animal,
      );
    }
  }

  let descText = `${animal.name} force shifted to ${newForce} with no rage.`;
  if (shiftedRage && shiftedRage == 1) {
    descText = `${animal.name} force shifted to ${newForce} with low rage.`;
  } else if (shiftedRage && shiftedRage == 2) {
    descText = `${animal.name} force shifted to ${newForce} with minor rage.`;
  } else if (shiftedRage && shiftedRage >= 3) {
    descText = `${animal.name} force shifted to ${newForce} with major rage.`;
  }

  battleAnimations.push({
    animationType: AnimationType.ForceShift,
    playerPosition: playerPosition,
    effectDesc: descText,
  });
}

export function handleSwitch(
  state: GameState,
  switchTo: Position | undefined,
  playerPosition: PlayerPosition,
  team: FullTeam,
  battleAnimations: BattleAnimations[],
) {
  if (!switchTo) return;
  let originalPosition;

  if (playerPosition === "one" && state.active?.playerOne) {
    originalPosition = state.active?.playerOne;
    state.active.playerOne = switchTo;
  } else if (playerPosition === "two" && state.active?.playerTwo) {
    originalPosition = state.active?.playerTwo;
    state.active.playerTwo = switchTo;
  }

  // Remove any effects that need to be removed on switch
  const animal = originalPosition && team[originalPosition];
  const switchToAnimal =
    switchTo === "one" ? team.one : switchTo === "two" ? team.two : team.three;

  if (animal) {
    if (
      state.challenges?.some(
        (cs: ChallengeSettings) => cs.type === ChallengeType.SwitchDealsDamage,
      )
    ) {
      if (animal.hp > 0) {
        animal.hp -= 0.5;
      }
    }
  }

  if (animal && switchToAnimal) {
    switchToAnimal.isSeen = true;

    animal.moves.forEach((move: BattleMoves) => {
      move.isDisabled = false;
    });

    for (const effect of Object.keys(animal.persistentEffects || {})) {
      if (EFFECTS[effect as Effect].decays === Decay.onSwitch) {
        if (animal.persistentEffects?.[effect as Effect] === 3) {
          continue;
        }
        if (EFFECTS[effect as Effect].isBuff) {
          removeEffect(animal, effect as Effect, battleAnimations, true);
        } else if (
          !state.challenges?.some(
            (c: ChallengeSettings) =>
              c.type === ChallengeType.DebuffStayOnSwitch,
          )
        ) {
          removeEffect(animal, effect as Effect, battleAnimations, true);
          removeEffect(animal, effect as Effect, battleAnimations, true);
        }
      }
      if (EFFECTS[effect as Effect].decays === Decay.passOn) {
        removeEffect(animal, effect as Effect, battleAnimations);
      } else if (EFFECTS[effect as Effect].decays === Decay.passOnOnAttacked) {
        if (effect === Effect["Cocoon"]) {
          const cocoonCount = animal.persistentEffects?.[effect] ?? 0;
          for (let i = 0; i < cocoonCount; i++) {
            removeEffect(
              animal,
              effect as Effect,
              i == 0 ? battleAnimations : [],
            );

            addEffect(
              state,
              switchToAnimal,
              Effect["Cocoon"],
              i == 0 ? battleAnimations : [],
              null,
            );
          }
        }
      } else if (EFFECTS[effect as Effect].decays === Decay.manual) {
        // empty if to prevent buffs that shouldn't decay from being removed
      }

      // default case: all tokens get removed on switch now
      else {
        if (
          animal.persistentEffects?.[effect as Effect] === 3 ||
          EFFECTS[effect as Effect].isUnmoveable
        ) {
          continue;
        }
        if (EFFECTS[effect as Effect].isBuff) {
          removeEffect(animal, effect as Effect, battleAnimations, true);
        } else if (
          state.challenges?.some(
            (c: ChallengeSettings) =>
              c.type === ChallengeType.DebuffStayOnSwitch,
          )
        ) {
          removeEffect(animal, effect as Effect, battleAnimations, true);
          removeEffect(animal, effect as Effect, battleAnimations, true);
        }
      }
    }

    // handle rage reduction here
    if ((animal.rage ?? 0) > 0) {
      animal.rage = 0;
    }

    battleAnimations.push({
      animationType: AnimationType.Switch,
      playerPosition: animal.player ?? "one",
      switchTo: switchTo,
      effectDesc: `${animal.name} switched out for ${switchToAnimal.name}.`,
    });

    if (
      state.challenges?.some(
        (cs: ChallengeSettings) => cs.type === ChallengeType.SwitchInGetsVenom,
      )
    ) {
      addEffect(
        state,
        switchToAnimal,
        Effect["Venom"],
        battleAnimations,
        animal,
      );
    }
  }
}

export function handleEffectDecay(
  state: GameState,
  playerPosition: PlayerPosition,
  team: FullTeam,
  battleAnimations: BattleAnimations[],
) {
  const activePosition =
    playerPosition === "one"
      ? state.active?.playerOne
      : state.active?.playerTwo;

  // Remove any effects that need to be removed on switch
  const animal = activePosition && team[activePosition];
  if (!animal) {
    return;
  }

  for (const effect of Object.keys(animal.persistentEffects || {})) {
    if (EFFECTS[effect as Effect].decays === Decay.onNextTurn) {
      removeEffect(animal, effect as Effect, battleAnimations);
    } else if (EFFECTS[effect as Effect].decays === Decay.onXTurns) {
      if (!!animal.effectExtraInfo?.[effect as Effect]) {
        animal.effectExtraInfo[effect as Effect] -= 1;
        if (animal.effectExtraInfo[effect as Effect] === 0) {
          removeEffect(animal, effect as Effect, battleAnimations, true);
        }
      }
    }
  }
}

export function handleEffectCounters(
  state: GameState,
  playerPosition: PlayerPosition,
  team: FullTeam,
  battleAnimations: BattleAnimations[],
) {
  const activePosition =
    playerPosition === "one"
      ? state.active?.playerOne
      : state.active?.playerTwo;

  // Remove any effects that need to be removed on switch
  const animal = activePosition && team[activePosition];
  if (!animal) {
    return;
  }

  for (const effect of Object.keys(animal.persistentEffects || {})) {
    if (effect == Effect["Venom"]) {
      if (!!animal.effectExtraInfo?.[effect as Effect]) {
        animal.effectExtraInfo[effect as Effect] -= 1;
        if (animal.effectExtraInfo[effect as Effect] === 0) {
          animal.effectExtraInfo[effect as Effect] = 2;

          animal.hp -= 0.5;
          animal.hp = Math.max(0, animal.hp);
          battleAnimations.push({
            animationType: AnimationType.RemoveToken,
            playerPosition: playerPosition,
            tokenType: "Venom",
          });
          battleAnimations.push({
            animationType: AnimationType.LoseHP,
            playerPosition: playerPosition,
            damage: 0.5,
            effectDesc: `${animal.name} took 0.5 damage from Venom.`,
          });
        }
      } else {
        addExtraEffectInfo(animal, Effect["Venom"], 2);
      }
    }
  }
}

//* Helpers

export function giveBenchEffectWithReflection(
  gameState: GameState,
  effect: Effect,
  battleAnimations: BattleAnimations[],
  otherMoveBlocks: OtherMoveBlocks[],
  targetTeamActiveAnimal: FullAnimal,
  targetTeam: FullTeam,
  notTargetTeam: FullTeam,
  notTargetAnimal: FullAnimal,
  animalGivingToken: FullAnimal,
) {
  if (otherMoveBlocks.includes("tokenReflection")) {
    addEffect(
      gameState,
      notTargetAnimal,
      effect,
      battleAnimations,
      animalGivingToken,
    );
  } else if (otherMoveBlocks.includes("tokenReflectionBench")) {
    giveBenchEffect(
      gameState,
      effect,
      notTargetAnimal,
      notTargetTeam,
      battleAnimations,
      animalGivingToken,
    );
  } else {
    giveBenchEffect(
      gameState,
      effect,
      targetTeamActiveAnimal,
      targetTeam,
      battleAnimations,
      animalGivingToken,
    );
  }
}

export function giveBenchEffect(
  gameState: GameState,
  effect: Effect,
  activeAnimal: FullAnimal,
  team: FullTeam,
  battleAnimations: BattleAnimations[],
  animalGivingToken: FullAnimal | null,
) {
  const possibleAnimals = [];
  if (activeAnimal.pos !== "one" && team.one.hp !== 0) {
    possibleAnimals.push(team.one);
  }
  if (activeAnimal.pos !== "two" && team.two.hp !== 0) {
    possibleAnimals.push(team.two);
  }
  if (activeAnimal.pos !== "three" && !!team.three && team.three.hp !== 0) {
    possibleAnimals.push(team.three);
  }

  if (possibleAnimals.length === 0) return;

  const randomIndex = Math.floor(Math.random() * possibleAnimals.length);
  addEffect(
    gameState,
    possibleAnimals[randomIndex],
    effect,
    battleAnimations,
    animalGivingToken,
  );

  // sort of the wrong place for this? but unless we need to do this again we'll leave it
  if (effect == Effect["Trap"]) {
    addExtraEffectInfo(possibleAnimals[randomIndex], Effect["Trap"], 3);
  } else if (effect == Effect["Venom"]) {
    addExtraEffectInfo(possibleAnimals[randomIndex], Effect["Venom"], 3);
  }
}

export function heal(
  animal: FullAnimal,
  amount: number,
  battleAnimations: BattleAnimations[],
) {
  animal.hp += amount;
  animal.hp = Math.min(animal.hp, getAnimalMaxHP(animal.name) || 1000);
  battleAnimations.push({
    animationType: AnimationType.Buff,
    playerPosition: animal.player ?? "one",
    damage: amount,
    effectDesc: `${animal.name} healed ${amount} health.`,
  });
}

export function hasEffect(animal: FullAnimal, effect: Effect) {
  return !!animal.persistentEffects?.[effect];
}

// A bit confusing but if you are using buff moves, send your animal and their animal as intended
// if it's break, you are
export function addEffectWithReflection(
  gameState: GameState,
  effect: Effect,
  battleAnimations: BattleAnimations[],
  otherMoveBlocks: OtherMoveBlocks[],
  targetAnimal: FullAnimal,
  notTargetTeam: FullTeam,
  notTargetAnimal: FullAnimal,
  animalGivingToken: FullAnimal,
  extraEffectInfo?: (targetAnimal: FullAnimal) => void,
) {
  if (otherMoveBlocks.includes("tokenReflection")) {
    addEffect(
      gameState,
      notTargetAnimal,
      effect,
      battleAnimations,
      animalGivingToken,
    );
    extraEffectInfo?.(notTargetAnimal);
  } else if (otherMoveBlocks.includes("tokenReflectionBench")) {
    giveBenchEffect(
      gameState,
      effect,
      notTargetAnimal,
      notTargetTeam,
      battleAnimations,
      animalGivingToken,
    );
    extraEffectInfo?.(notTargetAnimal);
  } else {
    if (!EFFECTS[effect].isBuff && hasEffect(targetAnimal, Effect["Cocoon"])) {
      removeEffect(targetAnimal, Effect["Cocoon"], battleAnimations);
    } else {
      addEffect(
        gameState,
        targetAnimal,
        effect,
        battleAnimations,
        animalGivingToken,
      );

      extraEffectInfo?.(targetAnimal);
    }
  }
}

export function addEffect(
  gameState: GameState | null,
  animalGettingToken: FullAnimal,
  effect: Effect,
  battleAnimations: BattleAnimations[],
  animalGivingToken: FullAnimal | null,
) {
  if (!animalGettingToken.persistentEffects)
    animalGettingToken.persistentEffects = {};
  let currentValue = animalGettingToken.persistentEffects[effect] ?? 0;

  if (currentValue === 3) return;

  if (
    gameState?.challenges?.some(
      (challenge) => challenge.type === ChallengeType.BuffMax1,
    )
  ) {
    if (currentValue >= 1 && animalGettingToken.player === "one") {
      return;
    }
  }

  if (!!battleAnimations) {
    battleAnimations.push({
      animationType: AnimationType.GetToken,
      playerPosition: animalGettingToken.player ?? "one",
      tokenType: effect as Effect,
      targetPos: animalGettingToken.pos,
      effectDesc: `${animalGettingToken.name} gained a ${effect}.`,
    });
  }

  // Tokens
  if (
    animalGivingToken != null &&
    hasEffect(animalGivingToken, Effect["Triplicate Token"])
  ) {
    removeEffect(
      animalGivingToken,
      Effect["Triplicate Token"],
      battleAnimations,
    );
    // Have to re-set after potential removal
    currentValue = animalGettingToken.persistentEffects[effect] ?? 0;

    animalGettingToken.persistentEffects[effect] = 3;

    if (!!battleAnimations) {
      battleAnimations.push({
        animationType: AnimationType.GetToken,
        playerPosition: animalGettingToken.player ?? "one",
        tokenType: effect as Effect,
        targetPos: animalGettingToken.pos,
        effectDesc: `${animalGettingToken.name} gained 3 ${effect}s from Triplicate Token.`,
      });
    }
  } else {
    animalGettingToken.persistentEffects[effect] = Math.min(
      currentValue + 1,
      3,
    );
  }
}

export function addSecondaryAction(
  state: GameState,
  playerPos: PlayerPosition,
  effect: SecondaryActionEffects,
) {
  if (playerPos === "one") {
    state.secondaryAction = {
      ...state.secondaryAction,
      one: {
        effect: effect,
      },
    };
  } else if (playerPos === "two") {
    state.secondaryAction = {
      ...state.secondaryAction,
      two: {
        effect: effect,
      },
    };
  }
}

export function addExtraEffectInfo(
  animal: FullAnimal,
  effect: Effect,
  extraInfo: any,
) {
  if (!animal.effectExtraInfo) animal.effectExtraInfo = {};

  // Don't overwrite by default
  if (!!animal.effectExtraInfo[effect]) return;

  animal.effectExtraInfo[effect] = extraInfo;
}

export function transferEffect(
  gameState: GameState,
  fromAnimal: FullAnimal,
  toAnimal: FullAnimal,
  effect: Effect,
  battleAnimations: BattleAnimations[],
) {
  removeEffect(fromAnimal, effect as Effect, battleAnimations);
  addEffect(gameState, toAnimal, effect as Effect, battleAnimations, null);

  // TODO: Bake in the number in the effect description
  if (effect == Effect["Trap"]) {
    addExtraEffectInfo(toAnimal, Effect["Trap"], 3);
  } else if (effect == Effect["Venom"]) {
    addExtraEffectInfo(toAnimal, Effect["Venom"], 3);
  }
}

export function removeEffect(
  animal: FullAnimal,
  effect: Effect,
  battleAnimations: BattleAnimations[],
  clearAll: boolean = false,
) {
  if (!animal.persistentEffects) return;
  const currentValue = animal.persistentEffects[effect];
  console.log("removing " + effect + ", " + currentValue);

  if (!currentValue) return;

  if (currentValue === 3 && effect != Effect["Cocoon"]) {
    return;
  }

  if (clearAll) {
    // for as much as the value of the effect, add a remove token animation
    for (let i = 0; i < currentValue; i++) {
      battleAnimations.push({
        animationType: AnimationType.RemoveToken,
        playerPosition: animal.player ?? "one",
        tokenType: effect as Effect,
        effectDesc: `${animal.name} lost all ${effect}s.`,
      });
    }

    delete animal.persistentEffects[effect];

    if (!animal.effectExtraInfo) return;
    delete animal.effectExtraInfo[effect];
    return;
  }

  battleAnimations.push({
    animationType: AnimationType.RemoveToken,
    playerPosition: animal.player ?? "one",
    tokenType: effect as Effect,
    effectDesc: `${animal.name} lost a ${effect}.`,
  });

  if (currentValue === 1) {
    delete animal.persistentEffects[effect];

    if (!animal.effectExtraInfo) return;
    delete animal.effectExtraInfo[effect];
  } else {
    animal.persistentEffects[effect] = currentValue - 1;
  }
}

export function removeAllStacksOfEffect(animal: FullAnimal, effect: Effect) {
  if (!animal.persistentEffects) return;
  delete animal.persistentEffects[effect];

  if (!animal.effectExtraInfo) return;
  delete animal.effectExtraInfo[effect];
}

export function isAttacking(move: MoveName) {
  return ATTACKS.includes(move);
}

export function isStatus(move: MoveName) {
  return STATUS_MOVES.includes(move);
}

export function didWeOverpower(mine: MoveName, other: MoveName) {
  if (mine === MoveName.Struggle) {
    return false;
  }
  if (other === MoveName.Struggle) {
    return true;
  }
  if (other === MoveName.Backstab) {
    return true;
  }
  if (mine.includes("Strong")) {
    if (other.includes("Fast")) return true;
    return false;
  }
  if (mine.includes("Fast")) {
    if (other.includes("Precise")) return true;
    return false;
  }
  if (mine.includes("Precise")) {
    if (other.includes("Strong")) return true;
    return false;
  }
}

export function didWeTie(mine: MoveName, other: MoveName) {
  if (mine.includes("Strong") && other.includes("Strong")) {
    return true;
  } else if (mine.includes("Fast") && other.includes("Fast")) {
    return true;
  } else if (mine.includes("Precise") && other.includes("Precise")) {
    return true;
  } else if (mine === MoveName.Backstab && other === MoveName.Backstab) {
    return false;
  } else {
    return mine === other;
  }
}

export function doesTieDamage(mine: MoveName, other: MoveName) {
  if (mine.includes("Ultra")) {
    return false;
  } else {
    return didWeTie(mine, other);
  }
}

export function revealMoves(
  state: GameState,
  otherPlayerPos: PlayerPosition,
  animalPos: Position,
) {
  if (!state.revealed)
    state.revealed = {
      [otherPlayerPos]: {
        [animalPos]: true,
      },
    };
  else if (!state.revealed[otherPlayerPos]) {
    state.revealed[otherPlayerPos] = {
      [animalPos]: true,
    };
  } else if (!state.revealed[otherPlayerPos]?.[animalPos]) {
    (state.revealed[otherPlayerPos] as any)[animalPos] = true;
  }
}

export function revealSecondaryForces(
  state: GameState,
  otherPlayerPos: PlayerPosition,
) {
  if (!state.revealed) {
    state.revealed = {
      [otherPlayerPos]: {
        secondaryForces: true,
      },
    };
  } else if (!state.revealed[otherPlayerPos]) {
    state.revealed[otherPlayerPos] = {
      secondaryForces: true,
    };
  } else if (!!state.revealed[otherPlayerPos]) {
    (state.revealed[otherPlayerPos] as any).secondaryForces = true;
  }
}

export function revealSpecies(
  state: GameState,
  otherPlayerPos: PlayerPosition,
) {
  if (!state.revealed) {
    state.revealed = {
      [otherPlayerPos]: {
        species: true,
      },
    };
  } else if (!state.revealed[otherPlayerPos]) {
    state.revealed[otherPlayerPos] = {
      species: true,
    };
  } else if (!!state.revealed[otherPlayerPos]) {
    (state.revealed[otherPlayerPos] as any).species = true;
  }
}

export const getCommandMove = (
  animal: FullAnimal,
  move: MoveName | ItemTypes,
): CommandMove | undefined => {
  if (
    Object.keys(extraUltraSimplifiedMoves).some(
      (commandMoveName: string) => commandMoveName == move,
    )
  ) {
    const commandMoveContainer = extraUltraSimplifiedMoves[move as MoveName];

    if (commandMoveContainer == null) {
      return;
    }

    if (isCommandForceSet(commandMoveContainer)) {
      switch (animal.primaryForce) {
        case Force.Storm:
          return commandMoveContainer.Storm;
        case Force.Growth:
          return commandMoveContainer.Growth;
        case Force.Deep:
          return commandMoveContainer.Deep;
        case Force.Inferno:
          return commandMoveContainer.Inferno;
        case Force.Quiet:
          return commandMoveContainer.Quiet;
        default:
          return;
      }
    } else {
      if (!!commandMoveContainer) {
        return commandMoveContainer.Self;
      }
    }
  } else if (
    Object.keys(itemCommandMoves).some(
      (commandMoveName: string) => commandMoveName == move,
    )
  ) {
    const commandMove = itemCommandMoves[move as ItemTypes];

    if (!commandMove) return;

    return commandMove.Self;
  }

  const commandMoveContainer = ultraSimplifiedMoves[move as MoveName];

  if (!commandMoveContainer) return;

  if (isCommandForceSet(commandMoveContainer)) {
    switch (animal.primaryForce) {
      case Force.Storm:
        return commandMoveContainer.Storm;
      case Force.Growth:
        return commandMoveContainer.Growth;
      case Force.Deep:
        return commandMoveContainer.Deep;
      case Force.Inferno:
        return commandMoveContainer.Inferno;
      case Force.Quiet:
        return commandMoveContainer.Quiet;
      default:
        return;
    }
  } else if (isCommandAnimalSet(commandMoveContainer)) {
    switch (animal.name) {
      case "Critter":
        return commandMoveContainer.Critter;
      case "Domesticate":
        return commandMoveContainer.Domesticate;
      case "Flyer":
        return commandMoveContainer.Flyer;
      case "Dweller":
        return commandMoveContainer.Dweller;
      case "Myth":
        return commandMoveContainer.Myth;
      case "Beast":
        return commandMoveContainer.Beast;
      default:
        return;
    }
  }
};

function isCommandForceSet(
  container:
    | CommandMoveForceContainer
    | CommandMoveAnimalContainer
    | CommandMoveSelfContainer,
): container is CommandMoveForceContainer {
  return (container as CommandMoveForceContainer).Storm !== undefined;
}

function isCommandAnimalSet(
  container: CommandMoveForceContainer | CommandMoveAnimalContainer,
): container is CommandMoveAnimalContainer {
  return (container as CommandMoveAnimalContainer).Beast !== undefined;
}

export function disableMove(
  moveName: MoveName,
  animal: FullAnimal,
  battleAnimations: BattleAnimations[],
  disabledReason?: string,
) {
  const moveIndex = animal.moves.findIndex(
    (move: BattleMoves) => move.moveName === moveName,
  );

  if (moveIndex === -1) return;

  animal.moves[moveIndex].isDisabled = true;
  if (!!disabledReason) {
    animal.moves[moveIndex].disabledReason = disabledReason;
  }

  battleAnimations.push({
    animationType: AnimationType.Debuff,
    playerPosition: animal.player ?? "one",
    effectDesc: `${animal.name}'s ${moveName} move was disabled.`,
  });
}
