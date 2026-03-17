import type { NextApiRequest, NextApiResponse } from "next";
import * as admin from "firebase-admin";

// Initialize Firebase Admin SDK (singleton pattern for serverless)
function getFirebaseAdmin() {
  if (admin.apps.length === 0) {
    // For Vercel, use environment variable for service account
    // Set FIREBASE_SERVICE_ACCOUNT_KEY as a JSON string in Vercel env vars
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
      // Use project_id from service account (not NEXT_PUBLIC_PROJECT_ID which may have .appspot.com suffix)
      projectId: serviceAccount.project_id,
    });
  }
  return admin.firestore();
}

// Win/Loss record structure
export interface WinLossRecord {
  wins: number;
  losses: number;
}

// Request body interface for adding a team
export interface AddTeamRequest {
  playerId: string;
  teamName: string;
  team: string; // Serialized FullTeam JSON
  shifterAvatar: string; // Avatar identifier for the team's shifter
  playerRecord: WinLossRecord; // Record when player uses this team
  ghostRecord: WinLossRecord; // Record when this team is used as AI opponent
}

// Document stored in Firestore
export interface TeamDocument {
  playerId: string;
  teamName: string;
  team: string;
  shifterAvatar: string;
  playerRecord: WinLossRecord;
  ghostRecord: WinLossRecord;
  createdAt: number; // Unix timestamp
}

// Response interface
export interface AddTeamResponse {
  success: boolean;
  message: string;
  documentId?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<AddTeamResponse>,
) {
  const { playerId, teamName, team, shifterAvatar } = req.body;

  // Parse playerRecord and ghostRecord from JSON strings (sent from Unity)
  let playerRecord: WinLossRecord;
  let ghostRecord: WinLossRecord;

  try {
    playerRecord =
      typeof req.body.playerRecord === "string"
        ? JSON.parse(req.body.playerRecord)
        : req.body.playerRecord;
    ghostRecord =
      typeof req.body.ghostRecord === "string"
        ? JSON.parse(req.body.ghostRecord)
        : req.body.ghostRecord;
  } catch (e) {
    res.status(400).json({
      success: false,
      message: "Failed to parse playerRecord or ghostRecord JSON",
    });
    return;
  }

  // Validate required fields
  if (!playerId || !teamName || !team || !shifterAvatar) {
    res.status(400).json({
      success: false,
      message:
        "Missing required fields: playerId, teamName, team, or shifterAvatar",
    });
    return;
  }

  if (
    !playerRecord ||
    typeof playerRecord.wins !== "number" ||
    typeof playerRecord.losses !== "number"
  ) {
    res.status(400).json({
      success: false,
      message: "playerRecord must have wins and losses as numbers",
    });
    return;
  }

  if (
    !ghostRecord ||
    typeof ghostRecord.wins !== "number" ||
    typeof ghostRecord.losses !== "number"
  ) {
    res.status(400).json({
      success: false,
      message: "ghostRecord must have wins and losses as numbers",
    });
    return;
  }

  const result = await addTeam(
    { playerId, teamName, team, shifterAvatar, playerRecord, ghostRecord },
    false,
  );
  res.status(result.code).json({
    success: result.code === 200,
    message: result.message,
    documentId: result.documentId,
  });
}

export const addTeam = async (
  request: AddTeamRequest,
  _isLocal: boolean, // Not used with Admin SDK
): Promise<{ code: number; message: string; documentId?: string }> => {
  try {
    const db = getFirebaseAdmin();
    const collectionRef = db.collection("teams");

    const teamDocument: TeamDocument = {
      playerId: request.playerId,
      teamName: request.teamName,
      team: request.team,
      shifterAvatar: request.shifterAvatar,
      playerRecord: request.playerRecord,
      ghostRecord: request.ghostRecord,
      createdAt: Date.now(),
    };

    const docRef = await collectionRef.add(teamDocument);

    return {
      code: 200,
      message: "Team saved successfully",
      documentId: docRef.id,
    };
  } catch (e: any) {
    // Include more debug info in error
    const app = admin.apps[0];
    const projectId = app?.options?.projectId || "unknown";
    return {
      code: 500,
      message: `Error adding document (project: ${projectId}): ${e?.message || e}`,
    };
  }
};
