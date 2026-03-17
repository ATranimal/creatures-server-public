import type { Database } from "./database/types";
import { GameState } from "./models/gameState.models";
import { FullTeam } from "./content/animal";
import { DatabaseFunctions } from "./battleStart";

export async function setGamestate({
  db,
  dbFunctions,
  roomName,
  gameState,
  playerOneData,
  playerTwoData,
}: {
  db: Database;
  dbFunctions: DatabaseFunctions;
  roomName: string;
  gameState: GameState | undefined;
  playerOneData: FullTeam | undefined;
  playerTwoData: FullTeam | undefined;
}) {
  const { ref, set } = dbFunctions;
  if (!!playerOneData) {
    await set(ref(db, `${roomName}/playerOne`), playerOneData);
  }

  if (!!playerTwoData) {
    await set(ref(db, `${roomName}/playerTwo`), playerTwoData);
  }

  if (!!gameState) {
    await set(ref(db, `${roomName}/gameState`), gameState);
  }
}
