import { addEffect } from "../../battleMoveLogic";
import { SinglePlayerTiming } from "../../models/challenges.models";
import {
  EquipmentComponent,
  EquipmentComponentData,
  EquipmentType,
} from "../../models/equipment.models";
import { Effect } from "../effects";

export enum EquipmentBuffsTypes {
  "Plus05Damage" = "Plus05Damage",
  "ExtraMoveSlot" = "ExtraMoveSlot",
  "NoRageDamageOn3" = "NoRageDamageOn3",
  "StartWithBuffToken" = "StartWithBuffToken",
  "StartWithPermanentBuffToken" = "StartWithPermanentBuffToken",
  "ExtraHP" = "ExtraHP",
  "AlwaysGoesFirst" = "AlwaysGoesFirst",
}

export enum EquipmentNerfsTypes {
  "StartWithNerfToken" = "StartWithNerfToken",
  "StartWithPermanentNerfToken" = "StartWithPermanentNerfToken",
  "StartsDamaged" = "StartsDamaged",
  "AlwaysGoesLast" = "AlwaysGoesLast",
  "Minus05Damage" = "Minus05Damage",
}

export const getEquipmentByType = (
  type: EquipmentType
): EquipmentComponentData | undefined => {
  return equipments.find((equipment) => equipment.type === type);
};

export const equipments: EquipmentComponentData[] = [
  {
    type: EquipmentBuffsTypes["Plus05Damage"],
    isBuff: true,
    timing: SinglePlayerTiming.Turnbased,
  },
  {
    type: EquipmentBuffsTypes["ExtraMoveSlot"],
    isBuff: true,
    timing: SinglePlayerTiming.Client,
  },
  {
    type: EquipmentBuffsTypes["NoRageDamageOn3"],
    isBuff: true,
    timing: SinglePlayerTiming.Turnbased,
  },
  {
    type: EquipmentBuffsTypes["StartWithBuffToken"],
    isBuff: true,
    timing: SinglePlayerTiming.Setup,
    effect: ({ extraInfo, yourTeam, equippedAnimal }) => {
      if (!equippedAnimal || !extraInfo || !extraInfo.tokenName) return;

      addEffect(null, equippedAnimal, Effect[extraInfo.tokenName], [], null);
    },
  },
  {
    type: EquipmentBuffsTypes["StartWithPermanentBuffToken"],
    isBuff: true,
    timing: SinglePlayerTiming.Setup,
    effect: ({ extraInfo, yourTeam, equippedAnimal }) => {
      if (!equippedAnimal || !extraInfo || !extraInfo.tokenName) return;

      addEffect(null, equippedAnimal, Effect[extraInfo.tokenName], [], null);
    },
  },
  {
    type: EquipmentNerfsTypes["StartWithNerfToken"],
    isBuff: false,
    timing: SinglePlayerTiming.Setup,
    effect: ({ extraInfo, yourTeam, equippedAnimal }) => {
      if (!equippedAnimal || !extraInfo || !extraInfo.tokenName) return;

      addEffect(null, equippedAnimal, Effect[extraInfo.tokenName], [], null);
    },
  },
  {
    type: EquipmentNerfsTypes["StartWithPermanentNerfToken"],
    isBuff: false,
    timing: SinglePlayerTiming.Setup,
    effect: ({ extraInfo, yourTeam, equippedAnimal }) => {
      if (!equippedAnimal || !extraInfo || !extraInfo.tokenName) return;

      for (let i = 0; i < 3; i++) {
        addEffect(null, equippedAnimal, Effect[extraInfo.tokenName], [], null);
      }
    },
  },
  {
    type: EquipmentNerfsTypes["StartsDamaged"],
    isBuff: false,
    timing: SinglePlayerTiming.Setup,
    effect: ({ extraInfo, yourTeam, equippedAnimal }) => {
      if (!equippedAnimal) return;
      equippedAnimal.hp -= 1;
    },
  },
  {
    type: EquipmentBuffsTypes["ExtraHP"],
    isBuff: true,
    timing: SinglePlayerTiming.Setup,
    effect: ({ extraInfo, yourTeam, equippedAnimal }) => {
      if (!equippedAnimal) return;
      equippedAnimal.hp += 1;
    },
  },
  {
    type: EquipmentBuffsTypes["AlwaysGoesFirst"],
    isBuff: true,
    timing: SinglePlayerTiming.Turnbased,
  },
  {
    type: EquipmentNerfsTypes["AlwaysGoesLast"],
    isBuff: false,
    timing: SinglePlayerTiming.Turnbased,
  },
  {
    type: EquipmentNerfsTypes["Minus05Damage"],
    isBuff: false,
    timing: SinglePlayerTiming.Turnbased,
  },
];
