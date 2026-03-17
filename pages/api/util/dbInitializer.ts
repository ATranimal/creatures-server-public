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
import {
  Database,
  connectDatabaseEmulator,
  getDatabase,
} from "firebase/database";
// Next.js API route support: https://nextjs.org/docs/api-routes/introduction

type Data = {
  name: string;
};

export async function dbInitializer(): Promise<Database | null> {
  let db;
  let app;

  try {
    app = initializeApp(firebaseConfig);
    db = getDatabase(app);
  } catch (error: any) {
    /*
     * We skip the "already exists" message which is
     * not an actual error when we're hot-reloading.
     */
    // if (!/already exists/u.test(error.message)) {
    //   // eslint-disable-next-line no-console
    //   console.error("Firebase admin initialization error");
    // } else {
    console.error("other RTDB error", error.message);
    // }
  }

  if (!db) {
    return null;
  }

  return db;
}
