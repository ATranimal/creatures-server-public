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

import { initializeApp } from "firebase/app";
import { getDatabase, ref, get, set, remove } from "firebase/database";
// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import type { NextApiRequest, NextApiResponse } from "next";
import { handleBattleStart } from "../../src/battleStart";
import { getRandomBattleId } from "../../util/randomName";
import { BattleMoves } from "../../src/content/animal";
import { dbInitializer } from "./util/dbInitializer";

type Data = {
  name: string;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Data>,
) {
  let { roomName, fullTeam, shifterAvatar, shifterName, challenges } = req.body;
  if (typeof fullTeam === "string" && !!fullTeam && fullTeam !== "") {
    fullTeam = JSON.parse(fullTeam);
  }

  if (typeof challenges === "string" && !!challenges && challenges !== "") {
    challenges = JSON.parse(challenges);
  }

  const db = await dbInitializer();

  if (!db) {
    res.status(500).json({ name: "Error: Can't connect to DB" });
    return;
  }

  const roomNameToUse = !!roomName ? roomName : getRandomBattleId();

  fullTeam.one.moves.forEach((move: BattleMoves) => {
    move.isSeen = false;
    move.isDisabled = false;
  });
  fullTeam.two?.moves?.forEach((move: BattleMoves) => {
    move.isSeen = false;
    move.isDisabled = false;
  });
  fullTeam.three?.moves?.forEach((move: BattleMoves) => {
    move.isSeen = false;
    move.isDisabled = false;
  });

  const response = await handleBattleStart(
    db,
    { ref, get, set, remove },
    fullTeam,
    roomNameToUse,
    shifterAvatar,
    shifterName,
    {
      isDialogueBattle: false,
      isInstantText: false,
      moveSetName: "ultraSimplified",
      noRage: roomName.includes("tutorialOne"),
    },
    challenges,
  );

  res.status(200).send({ name: response });
}
