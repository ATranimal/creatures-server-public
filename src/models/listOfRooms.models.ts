export interface ListOfRooms {
  [x: string]: OpenRoom;
}

export interface OpenRoom {
  name: string;
}

export type RoomTypes = "random" | "team";
