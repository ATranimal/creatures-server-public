import { Effect } from "./effects";
import { Force } from "./forces";
import { MoveName } from "../models/moves.models";
import { PlayerPosition } from "../models/gameState.models";
import { EquipmentItem, EquipmentSettings } from "../models/equipment.models";

export interface FullAnimal {
  name: string;
  hp: number;
  primaryForce?: Force;
  moves: BattleMoves[];
  secondaryForce?: Force;
  hasShifted?: boolean;
  persistentEffects?: {
    [x in Effect]?: number;
  };
  effectExtraInfo?: {
    [x in Effect]?: any;
  };
  pos?: Position;
  // NOT in animal saved data
  player?: PlayerPosition;
  rage?: number;
  isSeen: boolean;
  isDoubleParryActive?: boolean;
  equipment?: EquipmentItem[];
}

export interface BattleMoves {
  moveName: MoveName;
  isDisabled: boolean;
  isSeen: boolean;
  disabledReason?: string;
}

export interface FullTeam {
  name: string;
  one: FullAnimal;
  two: FullAnimal;
  three: FullAnimal | null;
  description?: string;
  unlockableMoves?: string[];
}

export interface AnimalStats {
  name: string;
  blurb: string;
  hp: number;
  numMoves: number;
  moves: MoveName[];
}

export type MoveCategory =
  | "Attack"
  | "Parry"
  | "Status"
  | "Switch"
  | "Shift"
  | "Item"
  | "Forfeit";

export type AnimalNames =
  | "Critter"
  | "Domesticate"
  | "Dweller"
  | "Flyer"
  | "Myth"
  | "Beast";

export function getAnimalInTeamByPos(fullTeam: FullTeam, pos: Position) {
  if (pos === "one") {
    return fullTeam.one;
  } else if (pos === "two") {
    return fullTeam.two;
  } else {
    return fullTeam.three;
  }
}

export function getAnimalStats(): AnimalStats[] {
  return [
    {
      name: "Critter",
      hp: 3,
      numMoves: 6,
      blurb: "Versatile, but fragile",
      moves: [
        MoveName["Strong"],
        MoveName["Precise"],
        MoveName["Fast"],
        MoveName["Parry"],
        MoveName["Build"],
        MoveName["Assist"],
        MoveName["Break"],
        MoveName["Sabotage"],
      ],
    },
    {
      name: "Domesticate",
      hp: 4,
      numMoves: 5,
      blurb: "",
      moves: [
        MoveName["Strong"],
        MoveName["Precise"],
        MoveName["Fast"],
        MoveName["Parry"],
        MoveName["Build"],
        MoveName["Sabotage"],
      ],
    },
    {
      name: "Dweller",
      hp: 5,
      numMoves: 4,
      blurb: "",
      moves: [
        MoveName["Strong"],
        MoveName["Precise"],
        MoveName["Fast"],
        MoveName["Parry"],
        MoveName["Break"],
        MoveName["Sabotage"],
      ],
    },
    {
      name: "Flyer",
      hp: 5,
      numMoves: 4,
      blurb: "",
      moves: [
        MoveName["Strong"],
        MoveName["Precise"],
        MoveName["Fast"],
        MoveName["Parry"],
        MoveName["Build"],
        MoveName["Assist"],
      ],
    },
    {
      name: "Myth",
      hp: 6,
      numMoves: 3,
      blurb: "",
      moves: [
        MoveName["Strong"],
        MoveName["Precise"],
        MoveName["Fast"],
        MoveName["Parry"],
        MoveName["Assist"],
        MoveName["Sabotage"],
      ],
    },
    {
      name: "Beast",
      hp: 7,
      numMoves: 2,
      blurb: "Tanky, but limited",
      moves: [
        MoveName["Strong"],
        MoveName["Precise"],
        MoveName["Fast"],
        MoveName["Parry"],
        MoveName["Build"],
        MoveName["Break"],
      ],
    },
  ];
}

export function getAnimalStatsByName(
  animalName: string,
): AnimalStats | undefined {
  const animals = getAnimalStats();

  const animal: AnimalStats | undefined = animals.find((stats: AnimalStats) => {
    return animalName === stats.name;
  });

  return animal;
}

export function getAnimalMaxHP(animalName: string) {
  return getAnimalStatsByName(animalName)?.hp ?? 7;
}

export type Position = "one" | "two" | "three";
