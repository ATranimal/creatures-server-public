import type { NextApiRequest, NextApiResponse } from "next";
import * as admin from "firebase-admin";
import { getDatabase, ref, get, set, remove } from "firebase/database";
import { getRandomBattleId } from "../../util/randomName";
import { dbInitializer } from "./util/dbInitializer";
import { TeamDocument } from "./addTeam";
import { FullTeam } from "../../src/content/animal";
import { BattleMoves } from "../../src/content/animal";

export interface StartGhostBattleResponse {
  success: boolean;
  message: string;
  roomName?: string;
  opponentName?: string;
  opponentTeamId?: string;
  opponentTeam?: FullTeam;
}

function getFirebaseAdmin() {
  if (admin.apps.length === 0) {
    const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

    if (!serviceAccountKey) {
      throw new Error(
        "FIREBASE_SERVICE_ACCOUNT_KEY environment variable is not set. " +
          "Please add your Firebase service account JSON to Vercel environment variables.",
      );
    }

    let serviceAccount;
    try {
      serviceAccount = JSON.parse(serviceAccountKey);
    } catch (e) {
      throw new Error(
        "Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY as JSON. " +
          "Make sure it contains valid JSON from your Firebase service account file.",
      );
    }

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: serviceAccount.project_id,
    });
  }
  return admin.firestore();
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<StartGhostBattleResponse>,
) {
  let { fullTeam, shifterAvatar, shifterName } = req.body;

  if (typeof fullTeam === "string" && !!fullTeam && fullTeam !== "") {
    fullTeam = JSON.parse(fullTeam) as FullTeam;
  }

  if (!fullTeam || !shifterAvatar || !shifterName) {
    res.status(400).json({
      success: false,
      message:
        "Missing required fields: fullTeam, shifterAvatar, or shifterName",
    });
    return;
  }

  const db = await dbInitializer();

  if (!db) {
    res.status(500).json({
      success: false,
      message: "Error: Can't connect to DB",
    });
    return;
  }

  try {
    const firestore = getFirebaseAdmin();
    const teamsSnapshot = await firestore.collection("teams").get();

    if (teamsSnapshot.empty) {
      res.status(404).json({
        success: false,
        message: "No teams available for ghost battles",
      });
      return;
    }

    const teamDocs = teamsSnapshot.docs;
    const randomDoc = teamDocs[Math.floor(Math.random() * teamDocs.length)];
    const ghostTeamData = randomDoc.data() as TeamDocument;

    const ghostTeam = JSON.parse(ghostTeamData.team) as FullTeam;

    const roomName = getRandomBattleId();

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

    ghostTeam.one.moves.forEach((move: BattleMoves) => {
      move.isSeen = false;
      move.isDisabled = false;
    });
    ghostTeam.two?.moves?.forEach((move: BattleMoves) => {
      move.isSeen = false;
      move.isDisabled = false;
    });
    ghostTeam.three?.moves?.forEach((move: BattleMoves) => {
      move.isSeen = false;
      move.isDisabled = false;
    });

    fullTeam.one.player = "one";
    if (fullTeam.two) fullTeam.two.player = "one";
    if (fullTeam.three) fullTeam.three.player = "one";
    fullTeam.one.rage = 0;
    if (fullTeam.two) fullTeam.two.rage = 0;
    if (fullTeam.three) fullTeam.three.rage = 0;
    fullTeam.one.isSeen = true;

    const playerPrefMove =
      fullTeam.one.moves[Math.floor(Math.random() * fullTeam.one.moves.length)]
        .moveName;

    const gameStateToSet = {
      gameState: {
        isStarted: true,
        turnNumber: 1,
        active: {
          playerOne: "one",
          playerTwo: "one",
        },
        shifterName: {
          playerOne: shifterName,
          playerTwo: "Ghost",
        },
        shifterAvatar: {
          playerOne: shifterAvatar,
          playerTwo: ghostTeamData.shifterAvatar,
        },
        trainerHP: {
          one: 4,
          two: 4,
        },
        prefMove: {
          playerOne: playerPrefMove,
          playerTwo:
            ghostTeam.one.moves[
              Math.floor(Math.random() * ghostTeam.one.moves.length)
            ].moveName,
        },
      },
      playerOne: {
        ...fullTeam,
      },
      playerTwo: {
        ...ghostTeam,
        one: {
          ...ghostTeam.one,
          player: "two",
        },
        two: ghostTeam.two
          ? {
              ...ghostTeam.two,
              player: "two",
            }
          : undefined,
        three: ghostTeam.three
          ? {
              ...ghostTeam.three,
              player: "two",
            }
          : undefined,
      },
    };

    await set(ref(db, `/${roomName}`), gameStateToSet);

    res.status(200).json({
      success: true,
      message: `Ghost battle started successfully in room ${roomName}`,
      roomName,
      opponentName: "Ghost",
      opponentTeamId: randomDoc.id,
      opponentTeam: ghostTeam,
    });
  } catch (e: any) {
    const app = admin.apps[0];
    const projectId = app?.options?.projectId || "unknown";
    res.status(500).json({
      success: false,
      message: `Error starting ghost battle (project: ${projectId}): ${e?.message || e}`,
    });
  }
}
