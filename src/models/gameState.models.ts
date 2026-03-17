import { Position } from "../../pages/api/moves";
import { SecondaryActionEffects } from "../content/effects";
import {
  BattleAnimations,
  MoveName,
  SelectedCommandMove,
} from "./moves.models";
import { BattleSettings } from "../battleStart";
import { ChallengeSettings } from "./challenges.models";

export interface GameState {
  isStarted: boolean;
  turnNumber?: number;
  secondaryAction?: {
    one?: SecondaryAction;
    two?: SecondaryAction;
  } | null;
  active?: {
    playerOne?: Position;
    playerTwo?: Position;
  };
  shifterName: {
    playerOne: string;
    playerTwo: string;
  };
  shifterAvatar: {
    playerOne: string;
    playerTwo: string;
  };
  battleAnimations?: BattleAnimations[];
  lastMove?: {
    [x: string]: {
      playerOne?: SelectedCommandMove;
      playerOneActivePos?: Position;
      playerOneWasRageThree?: boolean;
      playerTwo?: SelectedCommandMove;
      playerTwoActivePos?: Position;
      playerTwoWasRageThree?: boolean;
    };
  };
  nextMove?: {
    playerOne?: SelectedCommandMove;
    playerOneWasRageThree?: boolean;
    playerTwo?: SelectedCommandMove;
    playerTwoWasRageThree?: boolean;
  };
  prefMove?: {
    playerOne?: MoveName;
    playerTwo?: MoveName;
  };
  /** Information revealed through perceive specifically */
  revealed?: {
    [player in PlayerPosition]?: {
      secondaryForces?: boolean;
      species?: boolean;
      // Moves of animal in position
      one?: boolean;
      two?: boolean;
      three?: boolean;
    };
  };
  trainerHP: {
    one: number;
    two: number;
  };
  gameOver?: {
    player: PlayerPosition; //loser
    reason: "Shifter" | "KOd" | "DemoOver" | "Forfeit";
  };
  battleSettings?: BattleSettings;
  challenges?: ChallengeSettings[];
  stormBossInfo?: StormBossInfo;
}

export interface StormBossInfo {
  turnsBeforeTrigger: number;
  rats: number;
  roachsOne: number;
  roachsTwo: number;
  roachsThree: number;
}

export type SecondaryAction = {
  effect: SecondaryActionEffects;
  selection?: any;
};

export type PlayerPosition = "one" | "two";
