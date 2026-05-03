import React, { useMemo } from 'react';
import {
  MapPin, ArrowRight, CheckCircle2, Users,
  Building2, TrendingUp, Star, BookOpen, Clock, RefreshCw, XCircle,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { useReservations } from '../context/ReservationContext';
import { MOCK_SPOTS, UTD_BUILDINGS } from '../types';
import { cn } from '../lib/utils';

interface HomePageProps {
  setActiveTab: (tab: string) => void;
}

export default function HomePage({ setActiveTab }: HomePageProps) {
  const { user, isAuthenticated } = useAuth();
  const { activeReservations, extendReservation, cancelReservation } = useReservations();

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const dateLabel = useMemo(
    () => new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
    [],
  );

  const firstName   = user?.name.split(' ')[0] ?? 'Temoc';
  const topBuildings = UTD_BUILDINGS.slice(0, 4);
  const topSpots     = [...MOCK_SPOTS].sort((a, b) => b.popularity - a.popularity).slice(0, 3);

  // The first active reservation is shown on the home card
  const activeRes = activeReservations[0] ?? null;

  const handleExtend = () => {
    if (!activeRes) return;
    const result = extendReservation(activeRes.id);
    if (!result.success && result.error) alert(result.error);
  };

  const handleEndSession = () => {
    if (!activeRes) return;
    cancelReservation(activeRes.id);
  };

  const quickStats = [
    { label: 'Available Now',  value: '185', Icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50'     },
    { label: 'Spots Occupied', value: '65',  Icon: Users,        color: 'text-orange-600',  bg: 'bg-orange-50'      },
    { label: 'Buildings Open', value: '12',  Icon: Building2,    color: 'text-blue-600',    bg: 'bg-blue-50'        },
    { label: 'Avg Occupancy',  value: '26%', Icon: TrendingUp,   color: 'text-[#154734]',   bg: 'bg-[#154734]/10'  },
  ];

  return (
    <div className="space-y-6 pb-20">

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
        className="relative overflow-hidden bg-[#154734] rounded-3xl p-8 md:p-10 text-white"
      >
        <div className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute -bottom-12 right-28 w-44 h-44 rounded-full bg-[#E87500]/20" />
        <div className="pointer-events-none absolute bottom-4 -left-8 w-24 h-24 rounded-full bg-white/5" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-[#E87500] font-bold text-xs uppercase tracking-[0.15em] mb-2">{dateLabel}</p>
            <h1 className="text-3xl md:text-4xl font-black leading-tight">
              {greeting},<br />
              <span className="text-[#E87500]">{firstName}!</span>
            </h1>
            <p className="text-white/70 mt-3 text-sm max-w-sm leading-relaxed">
              {isAuthenticated
                ? activeReservations.length > 0
                  ? `You have ${activeReservations.length} active reservation${activeReservations.length > 1 ? 's' : ''} today.`
                  : 'No active reservations. Ready to find a spot?'
                : 'Find and reserve study spots across the UTD campus.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button onClick={() => setActiveTab('find')}
              className="flex items-center gap-2 px-6 py-3 bg-[#E87500] text-white rounded-xl font-bold text-sm hover:bg-[#C66500] transition-all shadow-lg shadow-black/20 active:scale-95"
            >
              <MapPin className="w-4 h-4" /> Find a Spot
            </button>
            <button onClick={() => setActiveTab('stats')}
              className="flex items-center gap-2 px-6 py-3 bg-white/10 backdrop-blur-sm text-white rounded-xl font-bold text-sm hover:bg-white/20 transition-all border border-white/20 active:scale-95"
            >
              <TrendingUp className="w-4 h-4" /> View Stats
            </button>
          </div>
        </div>
      </motion.div>

      {/* ── Active Reservation card ───────────────────────────────── */}
      <AnimatePresence mode="wait">
        {isAuthenticated && activeRes && (
          <motion.div key={activeRes.id}
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-gray-900">Your Active Reservation</h2>
              <span className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full uppercase tracking-wider">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse inline-block" />
                Live
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-[#154734]/10 rounded-2xl flex items-center justify-center shrink-0">
                <BookOpen className="w-6 h-6 text-[#154734]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-900 truncate">{activeRes.spotName}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <MapPin className="w-3 h-3 text-gray-400" />
                  <p className="text-sm text-gray-500 truncate">{activeRes.location}</p>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">{activeRes.date}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Time Left</p>
                <p className="font-black text-[#154734] text-xl leading-tight">{activeRes.timeLeft}</p>
                <div className="flex items-center gap-1 justify-end mt-0.5">
                  <Clock className="w-3 h-3 text-gray-400" />
                  <p className="text-xs text-gray-400">{activeRes.startTime} – {activeRes.endTime}</p>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-50 flex gap-2">
              <button onClick={handleExtend}
                className="flex-1 py-2 text-xs font-bold text-[#154734] bg-[#154734]/5 rounded-xl hover:bg-[#154734]/10 transition-colors flex items-center justify-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Extend +1h
              </button>
              <button onClick={handleEndSession}
                className="flex-1 py-2 text-xs font-bold text-red-500 bg-red-50 rounded-xl hover:bg-red-100 transition-colors flex items-center justify-center gap-1.5"
              >
                <XCircle className="w-3.5 h-3.5" /> End Session
              </button>
            </div>
          </motion.div>
        )}

        {isAuthenticated && !activeRes && (
          <motion.div key="no-res"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="bg-white rounded-3xl p-6 shadow-sm border border-dashed border-gray-200 flex items-center justify-between"
          >
            <div>
              <p className="font-bold text-gray-700">No active reservations</p>
              <p className="text-sm text-gray-400 mt-0.5">Book a spot to see it here.</p>
            </div>
            <button onClick={() => setActiveTab('find')}
              className="px-5 py-2.5 bg-[#E87500] text-white rounded-xl text-sm font-bold hover:bg-[#C66500] transition-all shrink-0"
            >
              Find a Spot
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Quick Stats ──────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {quickStats.map(({ label, value, Icon, color, bg }, i) => (
          <motion.div key={label}
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15 + i * 0.05 }}
            className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
          >
            <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center mb-3', bg)}>
              <Icon className={cn('w-5 h-5', color)} />
            </div>
            <p className="text-2xl font-black text-gray-900">{value}</p>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">{label}</p>
          </motion.div>
        ))}
      </div>

      {/* ── Campus Highlights + Popular Spots ────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Campus Highlights */}
        <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.22 }}
          className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-bold text-gray-900">Campus Highlights</h2>
            <button onClick={() => setActiveTab('find')}
              className="flex items-center gap-1 text-xs font-bold text-[#E87500] hover:underline"
            >
              Open Map <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2">
            {topBuildings.map((b, i) => {
              const pct = Math.round((b.spotsAvailable / b.totalSpots) * 100);
              return (
                <motion.div key={b.id}
                  initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.22 + i * 0.06 }}
                  onClick={() => setActiveTab('find')}
                  className="flex items-center gap-3 p-3 rounded-2xl hover:bg-gray-50 transition-colors cursor-pointer group"
                >
                  <div className="w-10 h-10 bg-gradient-to-br from-[#154734] to-[#1e6b50] rounded-xl flex items-center justify-center shrink-0 group-hover:shadow-md transition-shadow">
                    <span className="text-white font-black text-[10px] tracking-tight">{b.shortName}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-900 text-sm truncate">{b.name}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <div className="flex-1 h-1 bg-gray-100 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                          transition={{ delay: 0.3 + i * 0.06, duration: 0.6 }}
                          className={cn('h-full rounded-full',
                            pct > 50 ? 'bg-[#154734]' : pct > 25 ? 'bg-[#E87500]' : 'bg-red-400'
                          )}
                        />
                      </div>
                      <span className="text-[10px] text-gray-400 font-medium shrink-0">{pct}%</span>
                    </div>
                  </div>
                  <span className={cn('text-xs font-bold px-2.5 py-1 rounded-lg shrink-0',
                    b.spotsAvailable > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
                  )}>
                    {b.spotsAvailable > 0 ? `${b.spotsAvailable} left` : 'Full'}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Popular Right Now */}
        <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.26 }}
          className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-bold text-gray-900">Popular Right Now</h2>
            <button onClick={() => setActiveTab('find')}
              className="flex items-center gap-1 text-xs font-bold text-[#E87500] hover:underline"
            >
              All Spots <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2">
            {topSpots.map((spot, i) => {
              const stars = Math.min(3, Math.round(spot.popularity / 34));
              return (
                <motion.div key={spot.id}
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.26 + i * 0.07 }}
                  onClick={() => setActiveTab('find')}
                  className="flex items-center gap-3 p-3 rounded-2xl hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  <span className="text-lg font-black text-gray-200 w-6 text-center shrink-0">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-900 text-sm truncate">{spot.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <div className="flex gap-0.5">
                        {[0, 1, 2].map(j => (
                          <Star key={j} className={cn('w-3 h-3',
                            j < stars ? 'text-[#E87500] fill-[#E87500]' : 'text-gray-200 fill-gray-200'
                          )} />
                        ))}
                      </div>
                      <span className="text-xs text-gray-400 truncate">{spot.building}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className={cn('text-xs font-bold px-2 py-0.5 rounded-md',
                      spot.status === 'available' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
                    )}>
                      {spot.status === 'available' ? 'Open' : 'Full'}
                    </span>
                    <span className="text-[10px] text-gray-400">{spot.currentOccupancy}/{spot.capacity}</span>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {!isAuthenticated && (
            <div className="mt-4 pt-4 border-t border-gray-50">
              <button onClick={() => setActiveTab('profile')}
                className="w-full py-2.5 text-sm font-bold text-[#E87500] border-2 border-[#E87500]/30 rounded-xl hover:bg-[#E87500]/5 transition-colors"
              >
                Sign in to Reserve a Spot
              </button>
            </div>
          )}
        </motion.div>
      </div>

      {/* ── Map CTA banner ───────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.32 }}
        onClick={() => setActiveTab('find')}
        className="relative overflow-hidden rounded-3xl p-7 cursor-pointer group"
        style={{ background: 'linear-gradient(135deg, #154734 0%, #1a5c43 50%, #0d3524 100%)' }}
      >
        <div className="pointer-events-none absolute -top-10 -right-10 w-52 h-52 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute -bottom-6 -left-6 w-36 h-36 rounded-full bg-[#E87500]/10" />
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div>
            <p className="text-[#E87500] font-bold text-[10px] uppercase tracking-[0.15em] mb-1.5">Interactive Campus Map</p>
            <h2 className="text-xl md:text-2xl font-black text-white leading-tight">Explore the Campus Map</h2>
            <p className="text-white/60 mt-1 text-sm">See real-time availability across all UTD buildings.</p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-12 h-12 bg-[#E87500]/20 rounded-2xl flex items-center justify-center group-hover:bg-[#E87500]/30 transition-colors">
              <MapPin className="w-6 h-6 text-[#E87500]" />
            </div>
            <ArrowRight className="w-5 h-5 text-[#E87500] group-hover:translate-x-1.5 transition-transform duration-200" />
          </div>
        </div>
      </motion.div>

    </div>
  );
}
