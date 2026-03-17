import { get, ref, remove, set } from "firebase/database";
import type { NextApiRequest, NextApiResponse } from "next";
import { updateGameStateAndTeams } from "../../src/battleAutomation";
import { dbInitializer } from "./util/dbInitializer";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const db = await dbInitializer();

  if (!db) {
    res.status(500).json({ name: "Error: Can't connect to DB" });
    return;
  }

  // Input Validation
  let { roomName, playerPosition, selectedMove } = req.body;
  if (typeof selectedMove === "string") {
    selectedMove = JSON.parse(selectedMove);
  }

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

  if (playerPosition === "one") {
    await set(
      ref(db, `${roomName}/gameState/nextMove/playerOne`),
      selectedMove,
    );
  } else if (playerPosition === "two") {
    await set(
      ref(db, `${roomName}/gameState/nextMove/playerTwo`),
      selectedMove,
    );
  }

  if (!!state.nextMove.playerOne && !!state.nextMove.playerTwo) {
    battleRef = ref(db, roomName);
    battleValue = await (await get(battleRef)).val();

    state = battleValue.gameState;
    playerOneData = battleValue.playerOne;
    playerTwoData = battleValue.playerTwo;

    await updateGameStateAndTeams({
      db,
      dbFunctions: { ref, get, set, remove },
      roomName,
      state,
      playerOneData,
      playerTwoData,
    });

    res.status(200).json({ name: "Success! Updated Turn" });
  } else {
    res.status(200).json({ name: "Success! Move Set" });
  }
}
