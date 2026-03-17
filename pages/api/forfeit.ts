//- Firebase Setup
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_AUTH_DOMAIN,
  databaseURL: process.env.NEXT_PUBLIC_DATABASE_URL,
  projectId: process.env.NEXT_PUBLIC_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_APP_ID,
  measurementId: "G-CT61X87ZSV",
};

import { get, getDatabase, ref, set } from "firebase/database";
// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import type { NextApiRequest, NextApiResponse } from "next";
import { dbInitializer } from "./util/dbInitializer";

type Data = {
  name: string;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Data>
) {
  const db = await dbInitializer();

  if (!db) {
    res.status(500).json({ name: "Error: Can't connect to DB" });
    return;
  }

  // Input Validation
  let { roomName, playerPosition } = req.body;

  if (!roomName) {
    res.status(500).json({ name: "Error: No room name" });
    return;
  }

  if (!playerPosition) {
    res.status(500).json({ name: "Error: No player position" });
    return;
  }

  // Game Validation
  // UpdateGameStateAndTeams
  let battleRef = ref(db, roomName);
  let battleValue = await (await get(battleRef)).val();

  let state = battleValue.gameState;
  let playerOneData = battleValue.playerOne;
  let playerTwoData = battleValue.playerTwo;

  if (!state || !playerOneData || !playerTwoData) {
    res.status(500).json({ name: "Error: No game state or teams" });
    return;
  }

  const newState = structuredClone(state);
  newState.gameOver = {
    player: playerPosition,
    reason: "Forfeit",
  };

  await set(ref(db, `${roomName}/gameState`), newState);

  res.status(200).json({ name: "Success! Forfeited" });
}
