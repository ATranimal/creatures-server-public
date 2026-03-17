import {
  AnimalNames,
  FullAnimal,
  FullTeam,
  MoveCategory,
} from "../content/animal";
import { Force } from "../content/forces";
import { Position } from "../../pages/api/moves";
import { MovePriority } from "../../pages/api/moves";
import { GameState } from "./gameState.models";
import { PlayerPosition } from "./gameState.models";
import { SecondaryActionEffects } from "../content/effects";
import { SecondaryActionSelection } from "../secondaryActions";
import { ItemTypes } from "./item.models";

export enum MoveName {
  "Strong" = "Strong",
  "Precise" = "Precise",
  "Fast" = "Fast",
  "Parry" = "Parry",
  "Build" = "Build",
  "Assist" = "Assist",
  "Break" = "Break",
  "Sabotage" = "Sabotage",
  "Switch" = "Switch",
  "ForceShiftMinor" = "ForceShiftMinor",
  "ForceShiftMajor" = "ForceShiftMajor",
  "ForceShiftHeal" = "ForceShiftHeal",
  "ForceShiftNoEffect" = "ForceShiftNoEffect",
  "ForceShift" = "ForceShift",
  "StrongDefault" = "StrongDefault",
  "PreciseDefault" = "PreciseDefault",
  "FastDefault" = "FastDefault",
  "ParryDefault" = "ParryDefault",
  "BuildDefault" = "BuildDefault",
  "AssistDefault" = "AssistDefault",
  "BreakDefault" = "BreakDefault",
  "SabotageDefault" = "SabotageDefault",
  "SwitchDefault" = "SwitchDefault",
  "Struggle" = "Struggle",
  "Mimic" = "Mimic",
  "Hurricane" = "Hurricane",
  "BloodDraw" = "BloodDraw",
  "Disorient" = "Disorient",
  "UltraStrong" = "UltraStrong",
  "UltraPrecise" = "UltraPrecise",
  "UltraFast" = "UltraFast",
  "RecklessStrong" = "RecklessStrong",
  "RecklessFast" = "RecklessFast",
  "RecklessPrecise" = "RecklessPrecise",
  "Venom" = "Venom",
  "Trap" = "Trap",
  "Backstab" = "Backstab",
  "Scout" = "Scout",
  "StanceChange" = "StanceChange",
  "DummyStrong" = "DummyStrong",
  "DummyFast" = "DummyFast",
  "DummyPrecise" = "DummyPrecise",
  "DummyParry" = "DummyParry",
  "Cleanup" = "Cleanup",
}

export const ATTACKS = [
  MoveName.Strong,
  MoveName.Fast,
  MoveName.Precise,
  MoveName.Struggle,
  MoveName.UltraStrong,
  MoveName.UltraFast,
  MoveName.UltraPrecise,
  MoveName.RecklessStrong,
  MoveName.RecklessFast,
  MoveName.RecklessPrecise,
  MoveName.DummyFast,
  MoveName.DummyPrecise,
  MoveName.DummyStrong,
];

export const STATUS_MOVES = [
  MoveName.Build,
  MoveName.Assist,
  MoveName.Break,
  MoveName.Sabotage,
];

export interface BattleAnimations {
  playerPosition: PlayerPosition;
  animationType: AnimationType;
  tokenType?: string;
  switchTo?: string;
  damage?: number;
  targetPos?: Position;
  effectDesc?: string;
}

export enum AnimationType {
  Overpower,
  SuccessfulParry,
  UnsuccessfulParry,
  Switch,
  ForceShift,
  RageIncrease,
  AttackShifter,
  Buff,
  Debuff,
  Heal,
  DealDamage,
  RemoveToken,
  GetToken,
  HighlightMove,
  UnhighlightMove,
  LoseHP,
  GiveBenchToken,
  EMPTY,
  SpawnRat,
  SpawnRoach,
  RatFail,
  Cleanup,
}

export interface CommandMove {
  name: MoveName | ItemTypes;
  force?: Force;
  type: MoveCategory;
  specificName: string;
  description: string;
  priority: MovePriority;
  animalName?: AnimalNames;
  secondaryAction?: SecondaryActionEffects;
  isUMove?: boolean;
  effect: (
    playerPos: PlayerPosition,
    gameState: GameState,
    yourTeam: FullTeam,
    theirTeam: FullTeam,
    yourMove: SelectedCommandMove,
    theirMove: SelectedCommandMove,
    yourAnimal: FullAnimal,
    theirAnimal: FullAnimal,
    otherMoveBlocks: OtherMoveBlocks[],
    battleAnimations: BattleAnimations[],
  ) => void;
}

export type OtherMoveBlocks =
  | "oneNoForceShift"
  | "twoNoForceShift"
  | "oneNoDebuffs"
  | "twoNoDebuffs"
  | "tokenReflection"
  | "tokenReflectionBench";

export interface SelectedCommandMove {
  animalUsingMove: FullAnimal;
  moveName: MoveName | ItemTypes;
  target?: { team: PlayerPosition; pos: Position };
  rageChangeAmount?: number;
  healAmount?: number;
  switchTo?: FullAnimal;
  extraMove?: MoveName; // for beast add
  saSelection?: SecondaryActionSelection;
}

export type CommandMoveForceContainer = { [force in Force]?: CommandMove };

export type CommandMoveAnimalContainer = {
  [animal in AnimalNames]?: CommandMove;
};

export type CommandMoveSelfContainer = { [a: string]: CommandMove };

export type CommandMoveSet = {
  [move in MoveName]?: CommandMoveForceContainer | CommandMoveAnimalContainer;
};

export type ExtraCommandMoveSet = {
  [move in MoveName]?: CommandMoveSelfContainer | CommandMoveForceContainer;
};
