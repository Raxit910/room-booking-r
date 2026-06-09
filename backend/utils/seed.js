import Room from '../models/Room.js';

export const seedRooms = async () => {
  const requiredRooms = ['blue', 'red', 'yellow'];
  
  try {
    // 1. Loop through and upsert each room to avoid duplicate entry errors
    for (const roomName of requiredRooms) {
      await Room.findOneAndUpdate(
        { name: roomName },       // Find criteria
        { name: roomName },       // Data to insert/update
        { upsert: true, new: true } // Create if missing, return new doc
      );
    }
    
    // 2. Clear out any unexpected room records to enforce exactly 3 rooms
    await Room.deleteMany({ name: { $nin: requiredRooms } });
    
    console.log('✅ Database seeded: Exactly 3 rooms verified (blue, red, yellow).');
  } catch (error) {
    console.error('❌ Database seeding failed:', error);
    throw error; 
  }
};
