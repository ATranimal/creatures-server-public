import { FullAnimal } from "../content/animal";
import { GameState } from "./gameState.models";

export enum ItemTypes {
  "Heal2" = "Heal2",
  "ResetRage" = "ResetRage",
  "HealShifter" = "HealShifter",
  "RemoveDebuffs" = "RemoveDebuffs",
}

export interface Item {
  type: ItemTypes;
  effect: (iep: ItemEffectParams) => void;
}

export interface ItemEffectParams {
  animal: FullAnimal;
  state: GameState;
}
