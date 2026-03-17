// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import type { NextApiRequest, NextApiResponse } from "next";
import { dbInitializer } from "./util/dbInitializer";
import { setGamestate } from "../../src/setGamestate";
import { ref, get, set, remove } from "firebase/database";

type Data = {
  name: string;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Data>,
) {
  const db = await dbInitializer();

  if (!db) {
    res.status(500).json({ name: "Error: Can't connect to DB" });
    return;
  }

  // Input Validation
  let { roomName, gameState, playerOneData, playerTwoData } = req.body;

  if (
    typeof playerOneData === "string" &&
    !!playerOneData &&
    playerOneData !== ""
  ) {
    playerOneData = JSON.parse(playerOneData);
  }

  if (
    typeof playerTwoData === "string" &&
    !!playerTwoData &&
    playerTwoData !== ""
  ) {
    playerTwoData = JSON.parse(playerTwoData);
  }

  if (!roomName) {
    res.status(500).json({ name: "Error: No room name" });
    return;
  }

  if (!gameState && !playerOneData && !playerTwoData) {
    res.status(500).json({ name: "Error: No data to update" });
    return;
  }

  await setGamestate({
    db,
    dbFunctions: { ref, get, set, remove },
    roomName,
    gameState,
    playerOneData,
    playerTwoData,
  });

  res.status(200).json({ name: "Success! Updated battle data" });
}
