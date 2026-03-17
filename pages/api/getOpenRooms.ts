// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import type { NextApiRequest, NextApiResponse } from "next";
import { dbInitializer } from "./util/dbInitializer";
import { get, ref, set } from "firebase/database";

type Data = {
  // This is list of rooms
  rooms: any;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Data>
) {
  const db = await dbInitializer();

  if (!db) {
    res.status(500).json({ rooms: "Error: Can't connect to DB" });
    return;
  }

  const listOfRoomsRef = ref(db, "listOfRooms");
  let listOfRooms = await (await get(listOfRoomsRef)).val();

  if (!!listOfRooms) {
    // clear rooms that are > 3 minutes old
    let arrayRooms: { name: string; timeCreated: number }[] = [];

    Object.values(listOfRooms).forEach((room) => {
      arrayRooms.push(room as { name: string; timeCreated: number });
    });

    arrayRooms = arrayRooms.filter(
      (room: { name: string; timeCreated: number }) => {
        var diffMs = Date.now() - room.timeCreated; // milliseconds between now & Christmas
        var diffMins = Math.round(((diffMs % 86400000) % 3600000) / 60000); // minutes
        return diffMins < 3;
      }
    );

    let newListOfRooms: { [x: string]: { name: string; timeCreated: number } } =
      {};
    arrayRooms.forEach((room: { name: string; timeCreated: number }) => {
      newListOfRooms[room.name] = room;
    });

    set(listOfRoomsRef, newListOfRooms);
    res.status(200).json({ rooms: newListOfRooms });
  } else {
    res.status(200).json({ rooms: listOfRooms });
  }
}
