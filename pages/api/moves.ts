import type { NextApiRequest, NextApiResponse } from "next";
import { ultraSimplifiedMoves } from "../../src/content/moves/ultraSimplified";
import { extraUltraSimplifiedMoves } from "../../src/content/moves/extraUltraSimplified";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  res
    .status(200)
    .json({ moves: ultraSimplifiedMoves, extra: extraUltraSimplifiedMoves });
}
export type MovePriority =
  | "Switch"
  | "Item"
  | "PreShift"
  | "Shift"
  | "Parry"
  | "AttackAndStatus"
  | "PostMove"; // also used for calculating the order

export const MovePriorityArray: MovePriority[] = [
  "Switch",
  "Item",
  "PreShift",
  "Shift",
  "Parry",
  "AttackAndStatus",
  "PostMove",
];
export type Position = "one" | "two" | "three";

export const MoveSetNamesArray = ["playNYC", "ultraSimplified"] as const;
export type MoveSetNames = (typeof MoveSetNamesArray)[number];
