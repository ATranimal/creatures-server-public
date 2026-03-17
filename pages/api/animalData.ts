import type { NextApiRequest, NextApiResponse } from "next";
import { getAnimalStats } from "../../src/content/animal";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  res.status(200).json(getAnimalStats());
}
