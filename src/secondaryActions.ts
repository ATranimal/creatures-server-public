import type { Database } from "./database/types";
import { Position } from "../pages/api/moves";
import { Effect, SecondaryActionEffects } from "./content/effects";
import { PlayerPosition } from "./models/gameState.models";
import { GameState } from "./models/gameState.models";
import {
  BattleMoves,
  FullTeam,
  getAnimalInTeamByPos,
  getAnimalMaxHP,
} from "./content/animal";
import { ATTACKS, BattleAnimations, MoveName } from "./models/moves.models";
import { addEffect, hasEffect, removeEffect } from "./battleMoveLogic";
import { DatabaseFunctions } from "./battleStart";

export interface SecondaryActionSelection {
  target?: { team: PlayerPosition; pos: Position };
  targetTwo?: { team: PlayerPosition; pos: Position };
  tokenName?: Effect;
  extraMove?: string[];
}

export async function handleSecondaryAction(
  db: Database,
  dbFunctions: DatabaseFunctions,
  roomName: string,
  selection: SecondaryActionSelection,
  playerPos: string,
) {
  const { ref, get, set } = dbFunctions;
  const battleRef = ref(db, roomName);
  const battleValue = await (await get(battleRef)).val();

  const gameState: GameState = battleValue.gameState as GameState;
  const playerOneData: FullTeam = battleValue.playerOne;
  const playerTwoData: FullTeam = battleValue.playerTwo;

  if (!gameState.secondaryAction) return;

  const activeSecondaryAction =
    playerPos === "one"
      ? gameState.secondaryAction?.one?.effect
      : gameState.secondaryAction?.two?.effect;

  if (!activeSecondaryAction) {
    return;
  }

  let fromTeam;
  let toTeam;

  let fromAnimal;
  let toAnimal;

  let otherAnimal;
  let isDamaging;

  let animalToHeal;

  let myTeam = playerPos === "one" ? playerOneData : playerTwoData;
  let yourActiveAnimalPos =
    playerPos === "one"
      ? gameState.active?.playerOne
      : gameState.active?.playerTwo;

  switch (activeSecondaryAction) {
    case SecondaryActionEffects["Faint"]:
      if (!selection.target || !gameState.active) {
        break;
      }

      let animal = null;

      if (playerPos === "one") {
        if (selection.target.pos === "one") {
          playerOneData.one.isSeen = true;
          animal = playerOneData.one;
        }
        if (selection.target.pos === "two") {
          playerOneData.two.isSeen = true;
          animal = playerOneData.two;
        }
        if (selection.target.pos === "three" && playerOneData.three) {
          playerOneData.three.isSeen = true;
          animal = playerOneData.three;
        }
      }

      if (playerPos === "two") {
        if (selection.target.pos === "one") {
          playerTwoData.one.isSeen = true;
          animal = playerTwoData.one;
        }
        if (selection.target.pos === "two") {
          playerTwoData.two.isSeen = true;
          animal = playerTwoData.two;
        }
        if (selection.target.pos === "three" && playerTwoData.three) {
          playerTwoData.three.isSeen = true;
          animal = playerTwoData.three;
        }
      }

      if (animal != null && gameState.prefMove != null) {
        if (animal.player === "one") {
          gameState.prefMove.playerOne =
            animal.moves[
              Math.floor(Math.random() * animal.moves.length)
            ].moveName;
        } else {
          gameState.prefMove.playerTwo =
            animal.moves[
              Math.floor(Math.random() * animal.moves.length)
            ].moveName;
        }
      }

      playerPos === "one"
        ? (gameState.active.playerOne = selection.target.pos)
        : (gameState.active.playerTwo = selection.target.pos);

      await set(ref(db, `${roomName}/playerOne`), playerOneData);
      await set(ref(db, `${roomName}/playerTwo`), playerTwoData);
      break;
    case SecondaryActionEffects["GiveTakeTokenActive"]:
      if (
        !selection ||
        !selection.target ||
        !selection.targetTwo ||
        !selection.tokenName
      )
        break;

      fromTeam =
        selection.target.team === "one" ? playerOneData : playerTwoData;
      toTeam =
        selection.targetTwo.team === "one" ? playerOneData : playerTwoData;

      fromAnimal = getAnimalInTeamByPos(fromTeam, selection.target.pos);
      toAnimal = getAnimalInTeamByPos(toTeam, selection.targetTwo.pos);

      if (!fromAnimal || !toAnimal) break;

      if (hasEffect(fromAnimal, selection.tokenName)) {
        removeEffect(fromAnimal, selection.tokenName, []);
        addEffect(gameState, toAnimal, selection.tokenName, [], null);
      }

      await set(ref(db, `${roomName}/playerOne`), playerOneData);
      await set(ref(db, `${roomName}/playerTwo`), playerTwoData);

      break;
    case SecondaryActionEffects["GiveTakeTokenBench"]:
      if (
        !selection ||
        !selection.target ||
        !selection.targetTwo ||
        !selection.tokenName
      )
        break;

      fromTeam =
        selection.target.team === "one" ? playerOneData : playerTwoData;
      toTeam =
        selection.targetTwo.team === "one" ? playerOneData : playerTwoData;

      fromAnimal = getAnimalInTeamByPos(fromTeam, selection.target.pos);
      toAnimal = getAnimalInTeamByPos(toTeam, selection.targetTwo.pos);

      if (!fromAnimal || !toAnimal) break;

      if (hasEffect(fromAnimal, selection.tokenName)) {
        removeEffect(fromAnimal, selection.tokenName, []);
        addEffect(gameState, toAnimal, selection.tokenName, [], null);
      }

      await set(ref(db, `${roomName}/playerOne`), playerOneData);
      await set(ref(db, `${roomName}/playerTwo`), playerTwoData);

      break;
    case SecondaryActionEffects["StanceChange"]:
      const yourFullAnimal = getAnimalInTeamByPos(
        myTeam,
        yourActiveAnimalPos ?? "one",
      );

      if (!yourFullAnimal) break;

      // remove attacks and parry from moves
      yourFullAnimal.moves = yourFullAnimal.moves.filter(
        (move: BattleMoves) => {
          return !ATTACKS.includes(move.moveName) && move.moveName != "Parry";
        },
      );

      const strongDisabled = Object.keys(
        yourFullAnimal.persistentEffects ?? {},
      ).includes("Strong Disabled");
      const fastDisabled = Object.keys(
        yourFullAnimal.persistentEffects ?? {},
      ).includes("Fast Disabled");
      const preciseDisabled = Object.keys(
        yourFullAnimal.persistentEffects ?? {},
      ).includes("Precise Disabled");

      selection.extraMove?.forEach((moveName: string) => {
        yourFullAnimal.moves.push({
          moveName: moveName as MoveName,
          isDisabled:
            (moveName === "Strong" && strongDisabled) ||
            (moveName === "Fast" && fastDisabled) ||
            (moveName === "Precise" && preciseDisabled),
          isSeen: false,
        });
      });

      await set(ref(db, `${roomName}/playerOne`), playerOneData);
      await set(ref(db, `${roomName}/playerTwo`), playerTwoData);

      break;
  }

  if (playerPos === "one") {
    delete gameState.secondaryAction.one;
  } else {
    delete gameState.secondaryAction.two;
  }

  if (!gameState.secondaryAction.one && !gameState.secondaryAction.two) {
    delete gameState.secondaryAction;
  }

  await set(ref(db, `${roomName}/gameState`), gameState);
}
