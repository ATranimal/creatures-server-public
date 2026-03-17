import type { NextApiRequest, NextApiResponse } from "next";
import * as admin from "firebase-admin";
import { TeamDocument, WinLossRecord } from "./addTeam";

// Initialize Firebase Admin SDK (singleton pattern for serverless)
function getFirebaseAdmin() {
  if (admin.apps.length === 0) {
    const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

    if (!serviceAccountKey) {
      throw new Error(
        "FIREBASE_SERVICE_ACCOUNT_KEY environment variable is not set.",
      );
    }

    const serviceAccount = JSON.parse(serviceAccountKey);

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: serviceAccount.project_id,
    });
  }
  return admin.firestore();
}

// Response interface
export interface GetTeamResponse {
  success: boolean;
  message: string;
  team?: TeamDocument;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<GetTeamResponse>,
) {
  // Support both GET with query param and POST with body
  const documentId =
    req.method === "GET" ? req.query.documentId : req.body.documentId;

  if (!documentId || typeof documentId !== "string") {
    res.status(400).json({
      success: false,
      message: "Missing required field: documentId",
    });
    return;
  }

  try {
    const db = getFirebaseAdmin();
    const docRef = db.collection("teams").doc(documentId);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      res.status(404).json({
        success: false,
        message: "Team not found",
      });
      return;
    }

    const team = docSnap.data() as TeamDocument;

    res.status(200).json({
      success: true,
      message: "Team retrieved successfully",
      team,
    });
  } catch (e: any) {
    const app = admin.apps[0];
    const projectId = app?.options?.projectId || "unknown";
    res.status(500).json({
      success: false,
      message: `Error retrieving team (project: ${projectId}): ${e?.message || e}`,
    });
  }
}
