import type { Database } from "./database/types";
import { useRouter } from "next/router";
import { useContext } from "react";

import { FullTeam } from "./content/animal";
import { MoveSetNames } from "../pages/api/moves";
import { ChallengeSettings } from "./models/challenges.models";
import { getChallengeByType } from "./content/singlePlayer/challenge";
import { getEquipmentByType } from "./content/singlePlayer/equipment";
import { EquipmentItem, EquipmentSettings } from "./models/equipment.models";

export const maxShifterHP = 4;

export interface BattleSettings {
  isDialogueBattle: boolean;
  isInstantText: boolean;
  moveSetName: MoveSetNames;
  noRage: boolean;
}

export interface DatabaseFunctions {
  ref: (database: any, path: string) => any;
  get: (reference: any) => Promise<any>;
  set: (reference: any, value: any) => Promise<void>;
  remove: (reference: any) => Promise<void>;
}

export async function handleBattleStart(
  db: Database,
  dbFunctions: DatabaseFunctions,
  fullTeam: FullTeam,
  roomName: string,
  shifterAvatar: string,
  shifterName: string,
  battleSettings?: BattleSettings,
  challenges?: ChallengeSettings[],
): Promise<string> {
  const { ref, get, set, remove } = dbFunctions;
  const battleRef = ref(db, roomName);
  let battleValue = await (await get(battleRef)).val();

  // Add position to the teams
  fullTeam.one.pos = "one";
  if (fullTeam.two) fullTeam.two.pos = "two";
  if (fullTeam.three) fullTeam.three.pos = "three";

  fullTeam.one.rage = 0;
  if (fullTeam.two) fullTeam.two.rage = 0;
  if (fullTeam.three) fullTeam.three.rage = 0;

  fullTeam.one.isSeen = true;

  // Equipment handling
  [fullTeam.one, fullTeam.two, fullTeam.three].forEach((animal) => {
    if (animal?.equipment) {
      animal.equipment.forEach((equipment: EquipmentItem) => {
        equipment.components.forEach((component: EquipmentSettings) => {
          const equipmentData = getEquipmentByType(component.type);
          if (equipmentData && equipmentData.timing === "Setup") {
            equipmentData.effect?.({
              extraInfo: component.extraInfo,
              yourTeam: fullTeam,
              equippedAnimal: animal,
            });
          }
        });
      });
    }
  });

  if (!!battleValue && !battleValue.playerTwo) {
    // Join room
    fullTeam.one.player = "two";
    if (fullTeam.two) fullTeam.two.player = "two";
    if (fullTeam.three) fullTeam.three.player = "two";

    const p2PrefMove =
      fullTeam.one.moves[Math.floor(Math.random() * fullTeam.one.moves.length)]
        .moveName;

    challenges?.forEach((challenge: ChallengeSettings) => {
      const challengeData = getChallengeByType(challenge.type);

      if (!challengeData) {
        console.warn(`Challenge type ${challenge.type} not found.`);
        return;
      }

      if (challengeData.timing === "Setup") {
        challengeData.effect?.({
          gameState: battleValue.gameState,
          extraInfo: challenge.extraInfo,
          enemyTeam: fullTeam,
          yourTeam: battleValue.playerOne,
        });
      }
    });

    set(ref(db, `/${roomName}`), {
      ...battleValue,
      gameState: {
        ...battleValue.gameState,
        shifterName: {
          ...battleValue.gameState.shifterName,
          playerTwo: shifterName ?? "Shifter",
        },
        shifterAvatar: {
          ...battleValue.gameState.shifterAvatar,
          playerTwo: shifterAvatar ?? "default",
        },
        isStarted: true,
        turnNumber: 1,
        active: {
          ...battleValue.gameState.active,
          playerTwo: "one",
        },
        prefMove: {
          playerOne: battleValue.gameState.prefMove.playerOne,
          playerTwo: p2PrefMove,
        },
        challenges: challenges ?? null,
      },
      playerTwo: {
        ...fullTeam,
      },
    });

    remove(ref(db, `listOfRooms/${roomName}`));

    return `Success! Joined room ${roomName}`;
  } else if (!battleValue) {
    // Create room
    fullTeam.one.player = "one";
    if (fullTeam.two) fullTeam.two.player = "one";
    if (fullTeam.three) fullTeam.three.player = "one";
    fullTeam.one.rage = 0;
    if (fullTeam.two) fullTeam.two.rage = 0;
    if (fullTeam.three) fullTeam.three.rage = 0;

    const gameStateToSet = {
      gameState: {
        isStarted: false,
        active: {
          playerOne: "one",
        },
        shifterName: {
          playerOne: shifterName ?? "Shifter",
        },
        shifterAvatar: {
          playerOne: shifterAvatar ?? "default",
        },
        trainerHP: {
          one: maxShifterHP,
          two: maxShifterHP,
        },
        prefMove: {
          playerOne:
            fullTeam.one.moves[
              Math.floor(Math.random() * fullTeam.one.moves.length)
            ]?.moveName ?? "Strong",
        },
        battleSettings: battleSettings,
      },
      playerOne: {
        ...fullTeam,
      },
    };

    if (!battleSettings) {
      // remove the battle settings property from gamestatetoset
      delete gameStateToSet.gameState.battleSettings;
    }

    set(ref(db, `/${roomName}`), gameStateToSet);

    set(ref(db, `listOfRooms/${roomName}`), {
      name: roomName,
      timeCreated: Date.now(),
    });

    return `Success! Created room ${roomName}`;
  }

  return `Could not create or join room ${roomName}`;
}
