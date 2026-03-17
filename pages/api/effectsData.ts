import type { NextApiRequest, NextApiResponse } from "next";
import { EFFECTS } from "../../src/content/effects";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  res.status(200).json({ effects: EFFECTS });
}
