import React from 'react';
import { Calendar, Clock, MapPin, AlertCircle, RefreshCw, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { useReservations } from '../context/ReservationContext';
import { cn } from '../lib/utils';

export default function UserReservations() {
  const { isAuthenticated } = useAuth();
  const { activeReservations, pastReservations, cancelReservation, extendReservation } = useReservations();

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div className="bg-orange-50 p-6 rounded-full mb-6">
          <AlertCircle className="w-12 h-12 text-[#E87500]" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Please Sign In</h2>
        <p className="text-gray-500 mt-2 max-w-sm">
          You must be logged in with your UTD account to view and manage your reservations.
        </p>
      </div>
    );
  }

  const handleExtend = (id: string) => {
    const result = extendReservation(id);
    if (!result.success && result.error) alert(result.error);
  };

  const handleCancel = (id: string) => {
    cancelReservation(id);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-20">
      <header>
        <h1 className="text-3xl font-bold text-gray-900">Reservations</h1>
        <p className="text-gray-500 mt-1">Manage your active bookings and view your study history.</p>
      </header>

      {/* ── Active Reservations ───────────────────────────────────── */}
      <section>
        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <Calendar className="w-6 h-6 text-[#154734]" /> Active Reservations
          {activeReservations.length > 0 && (
            <span className="ml-1 text-xs font-bold bg-[#154734] text-white px-2 py-0.5 rounded-full">
              {activeReservations.length}
            </span>
          )}
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AnimatePresence mode="popLayout">
            {activeReservations.length > 0 ? (
              activeReservations.map(res => (
                <motion.div key={res.id} layout
                  initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white rounded-3xl p-6 shadow-sm border-2 border-emerald-500/20 relative overflow-hidden"
                >
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                      In Progress
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Time Left</p>
                      <p className="text-lg font-black text-[#154734]">{res.timeLeft}</p>
                    </div>
                  </div>

                  <h3 className="text-2xl font-bold text-gray-900 mb-1">{res.spotName}</h3>
                  <div className="flex items-center gap-1.5 text-gray-500 mb-1">
                    <MapPin className="w-4 h-4" />
                    <span className="text-sm font-medium">{res.location}</span>
                  </div>
                  <p className="text-xs text-gray-400 mb-6">{res.date}</p>

                  <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Start Time</p>
                      <p className="font-bold text-gray-800 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-[#E87500]" /> {res.startTime}
                      </p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">End Time</p>
                      <p className="font-bold text-gray-800 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-[#E87500]" /> {res.endTime}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button onClick={() => handleExtend(res.id)}
                      className="flex-1 bg-white border border-gray-200 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
                    >
                      <RefreshCw className="w-4 h-4" /> Extend +1h
                    </button>
                    <button onClick={() => handleCancel(res.id)}
                      className="flex-1 bg-white border border-red-100 text-red-500 py-3 rounded-xl font-bold hover:bg-red-50 transition-all flex items-center justify-center gap-2"
                    >
                      <XCircle className="w-4 h-4" /> Cancel
                    </button>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="col-span-2 py-12 text-center bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                <p className="text-gray-400 font-medium italic">No active reservations. Head to Find Spots to book one!</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* ── Past Reservations ─────────────────────────────────────── */}
      <section>
        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <RefreshCw className="w-6 h-6 text-gray-400" /> Past Reservations
        </h2>
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          {pastReservations.length === 0 ? (
            <div className="py-10 text-center text-gray-400 text-sm italic">No past reservations yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50">
                    {['Spot / Location', 'Date', 'Duration', 'Status'].map(h => (
                      <th key={h} className="px-6 py-4 text-[10px] text-gray-400 font-bold uppercase tracking-widest">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {pastReservations.map(res => (
                    <tr key={res.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-bold text-gray-900">{res.spotName}</p>
                        <p className="text-xs text-gray-400 font-medium">{res.location}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-medium text-gray-600">{res.date}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-bold text-gray-700">{res.duration}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest',
                          res.status === 'completed' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
                        )}>
                          {res.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
