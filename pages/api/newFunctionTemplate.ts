// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import type { NextApiRequest, NextApiResponse } from "next";
import { dbInitializer } from "./util/dbInitializer";

type Data = {
  name: string;
};

// export default async function handler(
//   req: NextApiRequest,
//   res: NextApiResponse<Data>
// ) {
//   const db = await dbInitializer();

//   if (!db) {
//     res.status(500).json({ name: "Error: Can't connect to DB" });
//     return;
//   }

// }
