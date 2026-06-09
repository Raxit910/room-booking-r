import express from 'express';
import cors from 'cors';
import { connectDB, PORT } from './server.js';
import bookingRoutes from './routes/bookingRoutes.js';

const app = express();

app.use(cors({
  origin: 'http://localhost:5173', // Replace with your exact frontend URL (e.g. Vite default port)
  methods: ['GET', 'POST'],
  credentials: true
}));

// Middleware to parse JSON bodies
app.use(express.json());

app.use('/api', bookingRoutes);

// Sample route to test server
app.get('/', (req, res) => {
  res.send('Welcome to the Room Booking API!');
});         

// Main function to initialize the application
async function startServer() {
    // 1. Call the database connection first
    await connectDB();

    // 2. Start the Express server
    app.listen(PORT, () => {
        console.log(`🚀 Server is listening at http://localhost:${PORT}`);
    });
}

// Routes
app.get('/', (req, res) => {
    res.json({ message: "Server is running smoothly!" });
});

// Start everything
startServer();