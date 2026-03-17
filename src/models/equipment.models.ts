import { FullAnimal, FullTeam } from "../content/animal";
import { Effect } from "../content/effects";
import {
  EquipmentBuffsTypes,
  EquipmentNerfsTypes,
} from "../content/singlePlayer/equipment";
import { SinglePlayerTiming } from "./challenges.models";
import { GameState } from "./gameState.models";

export interface EquipmentComponent {
  type: EquipmentType;
  extraInfo?: EquipmentExtraInfo; // Optional, used for additional challenge-specific data
}

export interface EquipmentComponentData {
  type: EquipmentType;
  isBuff: boolean; // true for buffs, false for nerfs
  timing: SinglePlayerTiming;
  extraInfo?: EquipmentExtraInfo; // Optional, used for additional challenge-specific data
  effect?: (params: EquipmentEffectParams) => void;
}

export interface EquipmentItem {
  components: EquipmentComponent[];
}

export interface EquipmentEffectParams {
  extraInfo?: EquipmentExtraInfo; // Optional, used for additional challenge`-specific data
  yourTeam?: FullTeam; // The player's team
  equippedAnimal?: FullAnimal;
}

export interface EquipmentSettings {
  type: EquipmentType;
  extraInfo?: EquipmentExtraInfo; // Optional, used for additional equipment-specific data
}

export interface EquipmentExtraInfo {
  tokenName?: Effect; // Optional, used for token equipment
}

export type EquipmentType = EquipmentBuffsTypes | EquipmentNerfsTypes;

// Equipment (+0.5 base damage / starts with permanent parryless token)
// Equipment (extra move slot / starts damaged)
// Equipment (Extra HP / Permanent venom token)
