import { GameState } from "./gameState.models";
import { FullTeam } from "../content/animal";
import { Effect } from "../content/effects";

export enum ChallengeType {
  "YourTeamStartsWithToken" = "YourTeamStartsWithToken",
  "EnemyTeamStartsWithToken" = "EnemyTeamStartsWithToken",
  "LoseMoveSlot" = "LoseMoveSlot",
  "BuffMax1" = "BuffMax1",
  "StormRecoilOnTies" = "StormRecoilOnTies",
  "YourShifterLessHP" = "YourShifterLessHP",
  "EnemyShifterMoreHP" = "EnemyShifterMoreHP",
  "DebuffStayOnSwitch" = "DebuffStayOnSwitch",
  "DamageRemovesBuff" = "DamageRemovesBuff",
  "DoubleRageChance" = "DoubleRageChance",
  "SwitchDealsDamage" = "SwitchDealsDamage",
  "SwitchInGetsVenom" = "SwitchInGetsVenom",
  "StormBoss" = "StormBoss",
}

export interface ChallengeData {
  displayName: string;
  description: string;
  type: ChallengeType;
  timing: SinglePlayerTiming;
  // TODO: Store in the challenge data which extra info is needed
  effect?: (params: ChallengeEffectParams) => void;
}

export interface ChallengeEffectParams {
  gameState: GameState;
  extraInfo?: ChallengeExtraInfo; // Optional, used for additional challenge`-specific data
  yourTeam?: FullTeam; // The player's team
  enemyTeam?: FullTeam; // The enemy team, if applicable
}

export interface ChallengeSettings {
  type: ChallengeType;
  extraInfo?: ChallengeExtraInfo; // Optional, used for additional challenge-specific data
}

export interface ChallengeExtraInfo {
  tokenName?: Effect; // Optional, used for token challenges
}

export enum SinglePlayerTiming {
  "Client" = "Client",
  "Setup" = "Setup",
  "Turnbased" = "Turnbased",
}
