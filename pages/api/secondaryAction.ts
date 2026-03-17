// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import type { NextApiRequest, NextApiResponse } from "next";
import { dbInitializer } from "./util/dbInitializer";
import { getDatabase, ref, get, set, remove } from "firebase/database";
import { handleSecondaryAction } from "../../src/secondaryActions";

type Data = {
  response: string;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Data>,
) {
  const db = await dbInitializer();

  if (!db) {
    res.status(500).json({ response: "Error: Can't connect to DB" });
    return;
  }

  let { roomName, selection, playerPosition } = req.body;

  if (typeof selection === "string") {
    selection = JSON.parse(selection);
  }

  await handleSecondaryAction(
    db,
    { ref, get, set, remove },
    roomName,
    selection,
    playerPosition,
  );

  res.status(200).json({ response: "Success! Confirmed Secondary Action" });
}
