import { DatabaseFunctions } from "./battleStart";
import type { Database } from "./database/types";

import {
  addSecondaryAction,
  handleCommandMoveEffect,
  handleEffectCounters,
  handleEffectDecay,
} from "./battleMoveLogic";
import {
  BattleMoves,
  FullAnimal,
  FullTeam,
  getAnimalInTeamByPos,
} from "./content/animal";
import { SecondaryActionEffects } from "./content/effects";
import { ChallengeSettings, ChallengeType } from "./models/challenges.models";
import { GameState } from "./models/gameState.models";
import {
  AnimationType,
  BattleAnimations,
  MoveName,
} from "./models/moves.models";
import {
  handleRoachDisable,
  handleRoachReEnable,
  handleStormBossSpawn,
} from "./stormBoss";

export const PREFERRED_PERCENT = 0.15;
export const UNPREFERRED_PERCENT = 0.7;

export async function updateGameStateAndTeams({
  db,
  dbFunctions,
  roomName,
  state,
  playerOneData,
  playerTwoData,
}: {
  db: Database;
  dbFunctions: DatabaseFunctions;
  roomName: string;
  state: GameState;
  playerOneData: FullTeam;
  playerTwoData: FullTeam;
}) {
  const { ref, set } = dbFunctions;
  // Make a deep copy of all states we're going to modify
  // These will then be updated in one write at the end
  // Needs to be node 17+
  const newState = structuredClone(state);
  const newPOne = structuredClone(playerOneData);
  const newPTwo = structuredClone(playerTwoData);

  // Re-enable any moves that were roach-disabled last turn
  if (newState.stormBossInfo && newPOne) {
    handleRoachReEnable(newPOne, newState);
  }

  // Process move effects
  const battleAnimations =
    handleCommandMoveEffect(
      newState,
      newPOne as FullTeam,
      newPTwo as FullTeam,
    ) ?? undefined;

  // handle end of turn
  if (!(!!newState.gameOver && newState.gameOver.reason === "Forfeit")) {
    if (!!newPOne && !!newPTwo) {
      handleEffectDecay(state, "one", newPOne, battleAnimations);
      handleEffectDecay(state, "two", newPTwo, battleAnimations);
    }

    if (!!newPOne && !!newPTwo) {
      handleEffectCounters(newState, "one", newPOne, battleAnimations);
      handleEffectCounters(newState, "two", newPTwo, battleAnimations);
    }

    // check for faint
    const animalPOne = newPOne?.[newState?.active?.playerOne ?? "one"];
    const animalPTwo = newPTwo?.[newState?.active?.playerTwo ?? "one"];
    if ((animalPOne?.hp ?? 1) <= 0) {
      addSecondaryAction(newState, "one", SecondaryActionEffects["Faint"]);
    }
    if ((animalPTwo?.hp ?? 1) <= 0) {
      addSecondaryAction(newState, "two", SecondaryActionEffects["Faint"]);
    }

    // Add moves to the battle log
    const turnNumber = newState.turnNumber ?? 1;
    if (!state.battleSettings?.noRage) {
      calculatePrefMoveAndRage(newState, newPOne, newPTwo, battleAnimations);
    } else if (
      state.battleSettings?.noRage &&
      roomName.includes("tutorialOne") &&
      newPOne !== null
    ) {
      if (turnNumber == 4) {
        const forcedPrefMove = {
          playerOne: MoveName.Strong,
          playerTwo: MoveName.DummyPrecise,
        };

        newState.prefMove = forcedPrefMove;
      } else if (turnNumber == 5) {
        newPOne.one.rage = 1;

        battleAnimations.push({
          animationType: AnimationType.RageIncrease,
          playerPosition: "one",
          effectDesc: `${newPOne.one.name} gained rage.`,
        });
      }
    }

    handleAllMovesDisabled(newState, newPOne);
    handleAllMovesDisabled(newState, newPTwo);

    // Storm Boss end-of-turn: spawn rats/roaches, then roll roach disables
    if (newState.stormBossInfo && newPOne) {
      handleStormBossSpawn(newState, newPOne, battleAnimations);
      handleRoachDisable(newPOne, newState, battleAnimations);
    }

    // this increments the turn number
    addToBattleLogAndClear(turnNumber, newState);
  }

  calculateEndOfGame(newState, newPOne, newPTwo);

  if (!!battleAnimations) newState.battleAnimations = battleAnimations;

  // Write all changes to game state at once
  await set(ref(db, `${roomName}/playerOne`), newPOne);
  await set(ref(db, `${roomName}/playerTwo`), newPTwo);
  await set(ref(db, `${roomName}/gameState`), newState);
}

function addToBattleLogAndClear(turnNumber: number, gameState: GameState) {
  if (!gameState.nextMove?.playerOne || !gameState.nextMove.playerTwo)
    return gameState;

  if (!gameState.lastMove) gameState.lastMove = {};

  gameState.lastMove[turnNumber ?? 1] = {
    playerOne: gameState.nextMove.playerOne,
    playerOneActivePos: gameState.active?.playerOne,
    playerTwo: gameState.nextMove.playerTwo,
    playerTwoActivePos: gameState.active?.playerTwo,
  };

  if (!!gameState.nextMove.playerOneWasRageThree) {
    if (gameState.lastMove[turnNumber ?? 1]) {
      gameState.lastMove[turnNumber ?? 1].playerOneWasRageThree = true;
    }
  }
  if (!!gameState.nextMove.playerTwoWasRageThree) {
    if (gameState.lastMove[turnNumber ?? 1]) {
      gameState.lastMove[turnNumber ?? 1].playerTwoWasRageThree = true;
    }
  }

  gameState.nextMove = {};
  gameState.turnNumber = turnNumber + 1;

  return gameState;
}

function calculatePrefMoveAndRage(
  newState: GameState,
  newPOne: FullTeam,
  newPTwo: FullTeam,
  battleAnimations: BattleAnimations[],
) {
  if (!newPOne || !newPTwo) return;

  const pOneAnimal = getAnimalInTeamByPos(
    newPOne,
    newState.active?.playerOne ?? "one",
  );
  const pTwoAnimal = getAnimalInTeamByPos(
    newPTwo,
    newState.active?.playerTwo ?? "one",
  );

  if (!pOneAnimal || !pTwoAnimal) return;

  handleRageChangesForAnimal(newState, pOneAnimal, battleAnimations);
  handleRageChangesForAnimal(newState, pTwoAnimal, battleAnimations);

  if (newState.trainerHP.one <= 0) {
    newState.gameOver = {
      player: "one",
      reason: "Shifter",
    };
  } else if (newState.trainerHP.two <= 0) {
    newState.gameOver = {
      player: "two",
      reason: "Shifter",
    };
  }

  const nondisabledPoneMoves = pOneAnimal.moves.filter(
    (move: BattleMoves) => !move.isDisabled,
  );
  if (newState.nextMove?.playerOne?.moveName === "Parry") {
    nondisabledPoneMoves.filter((move: BattleMoves) => {
      if (move.moveName === "Parry") {
        return false;
      }
    });
  }
  const nondisabledPtwoMoves = pTwoAnimal.moves.filter(
    (move: BattleMoves) => !move.isDisabled,
  );
  if (newState.nextMove?.playerTwo?.moveName === "Parry") {
    nondisabledPtwoMoves.filter((move: BattleMoves) => {
      if (move.moveName === "Parry") {
        return false;
      }
    });
  }

  const randomlyRolledPoneMove =
    nondisabledPoneMoves[
      Math.floor(Math.random() * nondisabledPoneMoves.length)
    ];

  const randomlyRolledPtwoMove =
    nondisabledPtwoMoves[
      Math.floor(Math.random() * nondisabledPtwoMoves.length)
    ];

  const pOneNewPrefMove =
    !!randomlyRolledPoneMove && !!randomlyRolledPoneMove.moveName
      ? randomlyRolledPoneMove.moveName
      : pOneAnimal.moves[0].moveName;
  const pTwoNewPrefMove =
    !!randomlyRolledPtwoMove && !!randomlyRolledPtwoMove.moveName
      ? randomlyRolledPtwoMove.moveName
      : pTwoAnimal.moves[0].moveName;

  // Calculate a new one
  newState.prefMove = {
    playerOne: pOneNewPrefMove,
    playerTwo: pTwoNewPrefMove,
  };
}

function handleAllMovesDisabled(newState: GameState, newPOne: FullTeam | null) {
  if (!newPOne) return;

  const pOneAnimal = getAnimalInTeamByPos(
    newPOne,
    newState.active?.playerOne ?? "one",
  );

  if (!pOneAnimal) return;

  let allDisabled = true;
  let struggleMove = pOneAnimal.moves[0];

  pOneAnimal.moves.forEach((move: BattleMoves) => {
    if (move.moveName === "Struggle") {
      struggleMove = move;
    } else if (!move.isDisabled) {
      allDisabled = false;
    }
  });

  if (struggleMove.moveName !== "Struggle") {
    if (allDisabled) {
      pOneAnimal.moves.push({
        moveName: MoveName.Struggle,
        isSeen: true,
        isDisabled: false,
      });
    }
  } else {
    struggleMove.isDisabled = !allDisabled;
  }
}

const handleRageChangesForAnimal = (
  gameState: GameState,
  animal: FullAnimal,
  battleAnimations: BattleAnimations[],
) => {
  if (animal.hp === 0) return;

  let currentPrefPrecent = PREFERRED_PERCENT;
  let currentUnprefPrecent = UNPREFERRED_PERCENT;

  // Not exactly half and double, but it feels like it? ?
  if (!!animal.persistentEffects?.["Calm Token"]) {
    currentPrefPrecent = 0.09;
    currentUnprefPrecent = 0.25;
  } else if (!!animal.persistentEffects?.["Angry Token"]) {
    currentPrefPrecent = 0.4;
    currentUnprefPrecent = 0.88;
  }

  if (
    gameState.challenges?.some(
      (c: ChallengeSettings) => c.type === ChallengeType.DoubleRageChance,
    )
  ) {
    // Convert probability to odds, double the odds, then convert back
    // P_new = 2P / (1 + P) where P is the original probability
    currentPrefPrecent = (2 * currentPrefPrecent) / (1 + currentPrefPrecent);
    currentUnprefPrecent =
      (2 * currentUnprefPrecent) / (1 + currentUnprefPrecent);
  }

  // Calculate Rage Chance
  const prefMoves = gameState.prefMove;
  const yourprefMove =
    animal.player === "one" ? prefMoves?.playerOne : prefMoves?.playerTwo;
  const yourNextMove =
    animal.player === "one"
      ? (gameState.nextMove?.playerOne?.moveName ?? "")
      : (gameState.nextMove?.playerTwo?.moveName ?? "");

  // check if shifting
  if (yourNextMove.includes("ForceShift")) {
    animal.rage = 0;
  }
  // Check if switching
  else if (yourNextMove === "Switch") {
    // this rage reduction is handle  d in the handleSwitch function
    // since at this point, the animal is already updated
  } else if (yourNextMove === yourprefMove) {
    // Is preferred
    const random = Math.random();

    if (random < currentPrefPrecent) {
      animal.rage = animal.rage ? animal.rage + 1 : 1;
      battleAnimations.push({
        animationType: AnimationType.RageIncrease,
        playerPosition: animal.player ?? "one",
        effectDesc: `${animal.name} gained rage.`,
      });
    }
  } else {
    const random = Math.random();

    if (random < currentUnprefPrecent) {
      animal.rage = animal.rage ? animal.rage + 1 : 1;
      battleAnimations.push({
        animationType: AnimationType.RageIncrease,
        playerPosition: animal.player ?? "one",
        effectDesc: `${animal.name} gained rage.`,
      });
    }
  }

  const wasRageThree =
    animal.player == "one"
      ? gameState.lastMove?.[(gameState.turnNumber ?? 1) - 1]
          ?.playerOneWasRageThree
      : gameState.lastMove?.[(gameState.turnNumber ?? 1) - 1]
          ?.playerTwoWasRageThree;

  // 3 rage
  if (animal.rage === 3) {
    if (!wasRageThree) {
      if (animal.player === "one") {
        gameState.trainerHP.one--;
      }
      if (animal.player === "two") {
        gameState.trainerHP.two--;
      }

      battleAnimations.push({
        animationType: AnimationType.AttackShifter,
        playerPosition: animal.player ?? "one",
        effectDesc: `${animal.name} became fully enraged, and hit its shifter.`,
      });
    }
    if (gameState.nextMove) {
      if (animal.player === "one") {
        gameState.nextMove.playerOneWasRageThree = true;
      }
      if (animal.player === "two") {
        gameState.nextMove.playerTwoWasRageThree = true;
      }
    }
  }

  // 4 rage
  if (animal.rage === 4) {
    if (animal.player === "one") {
      gameState.trainerHP.one--;
    }
    if (animal.player === "two") {
      gameState.trainerHP.two--;
    }

    animal.rage = 0;
    battleAnimations.push({
      animationType: AnimationType.AttackShifter,
      playerPosition: animal.player ?? "one",
      effectDesc: `${animal.name} over-raged, hit its shifter again, and reset.`,
    });
  }
};

const calculateEndOfGame = (
  newState: GameState,
  newPOne: FullTeam | null,
  newPTwo: FullTeam | null,
) => {
  if (!newPOne || !newPTwo) return;

  if (
    newPOne.one.hp <= 0 &&
    newPOne.two.hp <= 0 &&
    (!newPOne.three || newPOne.three.hp <= 0)
  ) {
    newState.gameOver = {
      player: "one",
      reason: "KOd",
    };
  } else if (
    newPTwo.one.hp <= 0 &&
    newPTwo.two.hp <= 0 &&
    (!newPTwo.three || newPTwo.three.hp <= 0)
  ) {
    newState.gameOver = {
      player: "two",
      reason: "KOd",
    };
  }
};
