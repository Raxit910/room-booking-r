export interface RoomData {
  _id: string;
  name: string;
}

export interface BookingData {
  _id: string;
  roomId: string | RoomData; // Can be a string ID or populated object
  userEmail: string;
  startTime: string;
  endTime: string;
}

export interface FormInputs {
  roomId: string;
  userEmail: string;
  date: string;
  startTime: string;
  endTime: string;
}
