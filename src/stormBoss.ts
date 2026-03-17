import { GameState, StormBossInfo } from "./models/gameState.models";
import { PlayerPosition } from "./models/gameState.models";
import {
  BattleMoves,
  FullAnimal,
  FullTeam,
  getAnimalInTeamByPos,
} from "./content/animal";
import {
  AnimationType,
  BattleAnimations,
  MoveName,
} from "./models/moves.models";
import { disableMove } from "./battleMoveLogic";
import { Position } from "../pages/api/moves";

// --- Constants ---

const STORM_BOSS_MAX_RATS = 5;
const STORM_BOSS_MAX_ROACHES = 3;
const STORM_BOSS_ROACH_DISABLE_CHANCE = 0.18;
const STORM_BOSS_COOLDOWN_MIN = 1;
const STORM_BOSS_COOLDOWN_MAX = 3;
const RAT_FAIL_CHANCE = 0.18;
const ROACH_DISABLED_REASON = "Infested by roach";

const RAT_FAIL_EXEMPT_MOVES: string[] = [
  MoveName.Cleanup,
  MoveName.Switch,
  MoveName.ForceShift,
  MoveName.ForceShiftNoEffect,
  MoveName.ForceShiftHeal,
  MoveName.ForceShiftMinor,
  MoveName.ForceShiftMajor,
];

// --- Helpers ---

/** Map a Position to the corresponding roach key on StormBossInfo using explicit if/else. */
function getRoachKey(pos: Position): "roachsOne" | "roachsTwo" | "roachsThree" {
  if (pos === "one") return "roachsOne";
  if (pos === "two") return "roachsTwo";
  return "roachsThree";
}

/** Get the roach count for a given position. */
export function getRoachCount(info: StormBossInfo, pos: Position): number {
  const key = getRoachKey(pos);
  return info[key];
}

/** Set the roach count for a given position. */
function setRoachCount(info: StormBossInfo, pos: Position, value: number) {
  const key = getRoachKey(pos);
  info[key] = value;
}

// --- Exported handlers ---

/** Re-enable any moves that were disabled by a roach last turn. */
export function handleRoachReEnable(newPOne: FullTeam, newState: GameState) {
  const activePos = newState.active?.playerOne ?? "one";
  const activeAnimal = getAnimalInTeamByPos(newPOne, activePos);
  if (!activeAnimal) return;

  activeAnimal.moves.forEach((move: BattleMoves) => {
    if (move.isDisabled && move.disabledReason === ROACH_DISABLED_REASON) {
      move.isDisabled = false;
      move.disabledReason = undefined;
    }
  });
}

/** At end of turn: tick the spawn timer, and spawn a rat or roach when it hits 0. */
export function handleStormBossSpawn(
  newState: GameState,
  newPOne: FullTeam,
  battleAnimations: BattleAnimations[],
) {
  const info = newState.stormBossInfo!;

  if (info.turnsBeforeTrigger > 0) {
    info.turnsBeforeTrigger--;
    return;
  }

  // Timer hit 0 — spawn something
  const spawnRat = Math.random() < 0.5;
  const activePos = (newState.active?.playerOne ?? "one") as Position;

  if (spawnRat) {
    if (info.rats < STORM_BOSS_MAX_RATS) {
      info.rats++;
      battleAnimations.push({
        playerPosition: "one",
        animationType: AnimationType.SpawnRat,
        effectDesc: `A rat scurried onto the battlefield.`,
      });
    }
  } else {
    const roachCount = getRoachCount(info, activePos);
    if (roachCount < STORM_BOSS_MAX_ROACHES) {
      setRoachCount(info, activePos, roachCount + 1);
      battleAnimations.push({
        playerPosition: "one",
        animationType: AnimationType.SpawnRoach,
        effectDesc: `A roach latched onto"your creature`,
      });
    }
  }

  // Reset cooldown
  info.turnsBeforeTrigger =
    Math.floor(
      Math.random() * (STORM_BOSS_COOLDOWN_MAX - STORM_BOSS_COOLDOWN_MIN + 1),
    ) + STORM_BOSS_COOLDOWN_MIN;
}

/** At end of turn: roll roach disables on the active creature for next turn. */
export function handleRoachDisable(
  newPOne: FullTeam,
  newState: GameState,
  battleAnimations: BattleAnimations[],
) {
  const info = newState.stormBossInfo!;
  const activePos = (newState.active?.playerOne ?? "one") as Position;
  const roachCount = getRoachCount(info, activePos);

  if (roachCount <= 0) return;

  const disableRoll = Math.random();
  if (disableRoll >= roachCount * STORM_BOSS_ROACH_DISABLE_CHANCE) return;

  const activeAnimal = getAnimalInTeamByPos(newPOne, activePos);
  if (!activeAnimal) return;

  // Pick a random non-disabled, non-Cleanup move to disable
  const eligibleMoves = activeAnimal.moves.filter(
    (m: BattleMoves) => !m.isDisabled && m.moveName !== MoveName.Cleanup,
  );
  if (eligibleMoves.length === 0) return;

  const targetMove =
    eligibleMoves[Math.floor(Math.random() * eligibleMoves.length)];

  disableMove(
    targetMove.moveName as MoveName,
    activeAnimal,
    battleAnimations,
    ROACH_DISABLED_REASON,
  );

  // Override the generic effectDesc set by disableMove
  const lastAnim = battleAnimations[battleAnimations.length - 1];
  if (lastAnim) {
    lastAnim.effectDesc = `${activeAnimal.name}'s ${targetMove.moveName} was disabled by a roach.`;
  }
}

/**
 * Check if a rat causes player one's move to fail.
 * Returns true if the move should fail (do nothing), false otherwise.
 */
export function checkRatFail(
  state: GameState,
  playerPos: PlayerPosition,
  moveName: string,
): boolean {
  if (playerPos !== "one") return false;

  const rats = state.stormBossInfo?.rats ?? 0;
  if (rats <= 0) return false;

  if (RAT_FAIL_EXEMPT_MOVES.includes(moveName)) return false;

  return Math.random() < rats * RAT_FAIL_CHANCE;
}
