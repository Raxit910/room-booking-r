import express from 'express';
import { getAllBookings, createBooking, getAllRooms } from '../controllers/bookingController.js';

const router = express.Router();

router.get('/rooms', getAllRooms); 
router.get('/bookings', getAllBookings);
router.post('/book-room', createBooking);

export default router;
