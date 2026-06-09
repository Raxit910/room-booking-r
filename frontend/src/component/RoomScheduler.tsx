import { useState, useEffect } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import axios from 'axios';
import { Calendar, Clock, LayoutGrid, AlertCircle, CheckCircle2 } from 'lucide-react';
import type { RoomData, BookingData, FormInputs } from '../types/scheduler.ts';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export default function RoomScheduler() {
  const [rooms, setRooms] = useState<RoomData[]>([]);
  const [bookings, setBookings] = useState<BookingData[]>([]);
  const [selectedDashboardRoom, setSelectedDashboardRoom] = useState<string>('all');
  const [apiMessage, setApiMessage] = useState<{ type: 'success' | 'error' | ''; text: string }>({ type: '', text: '' });

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormInputs>();

  useEffect(() => {
    fetchRooms();
    fetchBookings();
  }, []);

  const fetchRooms = async () => {
    try {
      const res = await axios.get<RoomData[]>(`${API_BASE_URL}/rooms`);
      setRooms(res.data);
    } catch {
      showNotice('error', 'Could not load meeting rooms.');
    }
  };

  const fetchBookings = async () => {
    try {
      const res = await axios.get<BookingData[]>(`${API_BASE_URL}/bookings`);
      setBookings(res.data);
    } catch {
      showNotice('error', 'Could not load existing bookings.');
    }
  };

  const showNotice = (type: 'success' | 'error', text: string) => {
    setApiMessage({ type, text });
    setTimeout(() => setApiMessage({ type: '', text: '' }), 6000);
  };

  const onSubmit: SubmitHandler<FormInputs> = async (data) => {
    try {
      const startTime = new Date(`${data.date}T${data.startTime}:00`).toISOString();
      const endTime = new Date(`${data.date}T${data.endTime}:00`).toISOString();

      await axios.post(`${API_BASE_URL}/book-room`, {
        roomId: data.roomId,
        userEmail: data.userEmail,
        startTime,
        endTime
      });

      showNotice('success', 'Room booked successfully!');
      reset();
      fetchBookings();
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || 'An unexpected booking error occurred.';
      showNotice('error', errorMsg);
    }
  };

  const filteredBookings = bookings.filter(b => {
    if (selectedDashboardRoom === 'all') return true;
    const currentRoomId = typeof b.roomId === 'object' ? b.roomId._id : b.roomId;
    return currentRoomId === selectedDashboardRoom;
  });

  const formatTimeRange = (startStr: string, endStr: string) => {
    const start = new Date(startStr);
    const end = new Date(endStr);
    return {
      date: start.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      time: `${start.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })} - ${end.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`
    };
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        <header className="border-b border-slate-200 pb-4">
          <h1 className="text-3xl font-bold text-slate-800">Corporate Room Scheduler</h1>
        </header>

        {apiMessage.text && (
          <div className={`p-4 rounded-lg flex items-start gap-3 border ${
            apiMessage.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}>
            {apiMessage.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span className="text-sm font-medium">{apiMessage.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Booking Form */}
          <section className="lg:col-span-5 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2"><Calendar className="text-indigo-600" /> Reserve Room</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Room</label>
                <select {...register('roomId', { required: 'Room selection required' })} className="w-full p-3 rounded-lg border bg-slate-50 text-sm">
                  <option value="">-- Select Room --</option>
                  {rooms.map(room => (
                    <option key={room._id} value={room._id}>{room.name.toUpperCase()}</option>
                  ))}
                </select>
                {errors.roomId && <p className="text-rose-600 text-xs mt-1">{errors.roomId.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Email</label>
                <input type="email" {...register('userEmail', { required: 'Email required' })} className="w-full p-3 rounded-lg border bg-slate-50 text-sm" />
                {errors.userEmail && <p className="text-rose-600 text-xs mt-1">{errors.userEmail.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Date</label>
                <input type="date" {...register('date', { required: 'Date required' })} className="w-full p-3 rounded-lg border bg-slate-50 text-sm" />
                {errors.date && <p className="text-rose-600 text-xs mt-1">{errors.date.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Start</label>
                  <input type="time" {...register('startTime', { required: 'Required' })} className="w-full p-3 rounded-lg border bg-slate-50 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-2">End</label>
                  <input type="time" {...register('endTime', { required: 'Required' })} className="w-full p-3 rounded-lg border bg-slate-50 text-sm" />
                </div>
              </div>

              <button type="submit" disabled={isSubmitting} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white p-3 rounded-lg font-semibold text-sm disabled:bg-indigo-400">
                {isSubmitting ? 'Verifying...' : 'Book Room'}
              </button>
            </form>
          </section>

          {/* Availability Dashboard */}
          <section className="lg:col-span-7 space-y-4">
            <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200">
              <h2 className="text-lg font-bold flex items-center gap-2"><LayoutGrid /> Live Dashboard</h2>
              <select value={selectedDashboardRoom} onChange={(e) => setSelectedDashboardRoom(e.target.value)} className="p-1.5 border rounded-md text-xs">
                <option value="all">All Rooms</option>
                {rooms.map(room => <option key={room._id} value={room._id}>{room.name.toUpperCase()}</option>)}
              </select>
            </div>

            <div className="space-y-3">
              {filteredBookings.length === 0 ? (
                <div className="bg-white text-center py-12 border border-dashed text-slate-400 rounded-xl"><Clock className="mx-auto mb-2" /> No bookings.</div>
              ) : (
                filteredBookings.map((booking) => {
                  const roomName = typeof booking.roomId === 'object' ? booking.roomId.name : 'Room';
                  const timeDetails = formatTimeRange(booking.startTime, booking.endTime);
                  
                  return (
                    <div key={booking._id} className="bg-white p-4 rounded-xl border border-slate-200 flex justify-between items-center shadow-sm">
                      <div className="space-y-1">
                        <span className="px-2 py-0.5 rounded-full text-xs font-bold border bg-slate-100">{roomName.toUpperCase()}</span>
                        <div className="text-sm font-semibold flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-slate-400" /> {timeDetails.time} ({timeDetails.date})</div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-medium text-slate-400 block">Reserved By</span>
                        <span className="text-xs font-semibold text-slate-700 bg-slate-50 px-2 py-1 rounded-md">{booking.userEmail}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}
