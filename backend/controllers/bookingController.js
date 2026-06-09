import Room from '../models/Room.js';
import Booking from '../models/Bookings.js';

// GET /api/bookings
export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find().populate('roomId').sort({ startTime: 1 });
    return res.status(200).json(bookings);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to retrieve bookings.' });
  }
};

// POST /api/book-room
export const createBooking = async (req, res) => {
  const { roomId, userEmail, startTime, endTime } = req.body;

  if (!roomId || !userEmail || !startTime || !endTime) {
    return res.status(400).json({ error: 'roomId, userEmail, startTime, and endTime are required.' });
  }

  const start = new Date(startTime);
  const end = new Date(endTime);

  if (start >= end) {
    return res.status(400).json({ error: 'Start time must be before end time.' });
  }

  try {
    const roomExists = await Room.findById(roomId);
    if (!roomExists) {
      return res.status(404).json({ error: 'Target meeting room not found.' });
    }

    const overlappingBooking = await Booking.findOne({
      roomId: roomId,
      startTime: { $lt: end },
      endTime: { $gt: start }
    });

    if (overlappingBooking) {
      return res.status(409).json({ 
        error: `The ${roomExists.name} room is already booked during this time range.` 
      });
    }

    const newBooking = new Booking({
      roomId,
      userEmail,
      startTime: start,
      endTime: end
    });

    await newBooking.save();
    return res.status(201).json({ message: 'Room booked successfully!', booking: newBooking });

  } catch (error) {
    console.error('Booking system error:', error);
    return res.status(500).json({ error: 'Server error processing the booking.' });
  }
};

// GET /api/rooms
export const getAllRooms = async (req, res) => {
  try {
    const rooms = await Room.find();
    return res.status(200).json(rooms);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to retrieve rooms.' });
  }
};
