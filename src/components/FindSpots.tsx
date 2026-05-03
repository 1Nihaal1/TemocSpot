import React, { useState, useMemo, useEffect } from 'react';
import { Search, Filter, MapPin, List, Clock, Users, Wifi, Zap, Wind, X, Heart, CalendarDays, CheckCircle } from 'lucide-react';
import { MOCK_SPOTS, StudySpot, BUILDINGS, UTD_BUILDINGS } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { useReservations, addHoursToTime, AddReservationParams } from '../context/ReservationContext';
import CampusMap from './CampusMap';

// ─── Time helpers ─────────────────────────────────────────────────────────────

function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

function defaultStartTime(): string {
  const h = new Date().getHours() + 1;
  if (h > 21) return '8:00 AM';
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:00 ${period}`;
}

function formatDateLabel(isoDate: string): string {
  // Append T00:00:00 to avoid UTC midnight shifting the date
  const d = new Date(`${isoDate}T00:00:00`);
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

// 8:00 AM – 9:30 PM in 30-minute steps
const TIME_SLOTS: string[] = (() => {
  const slots: string[] = [];
  for (let h = 8; h <= 21; h++) {
    for (const min of [0, 30]) {
      if (h === 21 && min === 30) continue;
      const period = h >= 12 ? 'PM' : 'AM';
      const h12 = h % 12 === 0 ? 12 : h % 12;
      slots.push(`${h12}:${String(min).padStart(2, '0')} ${period}`);
    }
  }
  return slots;
})();

// ─── Occupancy level ─────────────────────────────────────────────────────────

function getOccupancyLevel(spot: StudySpot): { label: string; color: string } {
  if (spot.status === 'full') return { label: 'Full',   color: 'bg-red-100 text-red-700'     };
  const r = spot.capacity > 0 ? spot.currentOccupancy / spot.capacity : 0;
  if (r <= 0.4)  return { label: 'Low',    color: 'bg-emerald-100 text-emerald-700' };
  if (r <= 0.75) return { label: 'Medium', color: 'bg-orange-100 text-orange-700'  };
  return               { label: 'High',   color: 'bg-red-100 text-red-700'         };
}

// ─── Component ───────────────────────────────────────────────────────────────

interface FindSpotsProps {
  targetSpotId?: string | null;
  setTargetSpotId?: (id: string | null) => void;
}

export default function FindSpots({ targetSpotId, setTargetSpotId }: FindSpotsProps) {
  const { isAuthenticated, toggleFavorite, isFavorite, checkAndRecordBooking } = useAuth();
  const { addReservation } = useReservations();

  // View / filter state
  const [view, setView] = useState<'list' | 'map'>('list');
  const [search, setSearch] = useState(() => {
    const saved = sessionStorage.getItem('temoc_search_building');
    if (saved) {
      sessionStorage.removeItem('temoc_search_building');
      return saved;
    }
    return '';
  });
  const [selectedType, setSelectedType] = useState('all');
  const [selectedBuilding, setSelectedBuilding] = useState('all');
  const [mapBannerLabel, setMapBannerLabel] = useState<string | null>(null);

  // Booking flow state
  const [pendingSpotId, setPendingSpotId]       = useState<string | null>(null);
  const [pendingDate, setPendingDate]            = useState(todayISO);
  const [pendingStartTime, setPendingStartTime]  = useState(defaultStartTime);
  const [pendingDuration, setPendingDuration]    = useState<1 | 2 | 3>(1);
  const [isBooking, setIsBooking]                = useState<string | null>(null);
  const [confirmedId, setConfirmedId]            = useState<string | null>(null);

  // Computed end-time preview
  const pendingEndTime = useMemo(
    () => addHoursToTime(pendingStartTime, pendingDuration),
    [pendingStartTime, pendingDuration],
  );

  // Handle incoming targetSpotId from Profile (or other places)
  useEffect(() => {
    if (targetSpotId) {
      setPendingSpotId(targetSpotId);
      setPendingDate(todayISO());
      setPendingStartTime(defaultStartTime());
      setPendingDuration(1);
      setView('list');
      setSearch('');
      setSelectedType('all');
      setSelectedBuilding('all');
      setMapBannerLabel(null);
      
      if (setTargetSpotId) setTargetSpotId(null);

      // Scroll to the spot slightly after render
      setTimeout(() => {
        const el = document.getElementById(`spot-${targetSpotId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
    }
  }, [targetSpotId, setTargetSpotId]);

  const MAP_ID_TO_FILTER: Record<string, string> = {
    mcdermott: 'Library Building',
    ecss:      'Engineering Building',
    ecsn:      'Engineering Building',
    su:        'Student Union',
    ssb:       'Science Building',
    jsom:      'all',
    cb3:       'all',
  };

  const handleMapSelect = (buildingId: string) => {
    const building = UTD_BUILDINGS.find(b => b.id === buildingId);
    if (!building) return;
    setSelectedBuilding(MAP_ID_TO_FILTER[buildingId] ?? 'all');
    setMapBannerLabel(building.name);
    setView('list');
  };

  const filteredSpots = MOCK_SPOTS.filter(spot => {
    const matchSearch = spot.name.toLowerCase().includes(search.toLowerCase()) ||
                        spot.building.toLowerCase().includes(search.toLowerCase());
    const matchType   = selectedType === 'all'     || spot.type === selectedType;
    const matchBldg   = selectedBuilding === 'all' || spot.building === selectedBuilding;
    return matchSearch && matchType && matchBldg;
  });

  const amenitiesMap: Record<string, React.ElementType> = {
    'Outlets': Zap, 'Silent Zone': Wind, 'Whiteboard': List,
    'Food Nearby': Users, 'PC': MapPin, 'Dual Monitor': List,
    'Charging Stations': Zap, 'Linux Terminal': Search, 'Privacy Slats': Filter,
  };

  // Step 1 — open the booking panel for this spot
  const handleBook = (spotId: string) => {
    if (!isAuthenticated) {
      alert('Please sign in with your UTD account to reserve a spot.');
      return;
    }
    if (pendingSpotId === spotId) {
      setPendingSpotId(null);
    } else {
      setPendingSpotId(spotId);
      setPendingDate(todayISO());
      setPendingStartTime(defaultStartTime());
      setPendingDuration(1);
    }
  };

  // Step 2 — confirm and write to global reservation state
  const handleConfirmBook = (spot: StudySpot) => {
    const streak = checkAndRecordBooking(spot.id);
    if (!streak.allowed) {
      alert(`You've booked "${spot.name}" 5 times in a row. Please choose a different spot to ensure fair access.`);
      setPendingSpotId(null);
      return;
    }

    const params: AddReservationParams = {
      spotId:    spot.id,
      spotName:  spot.name,
      building:  spot.building,
      location:  `${spot.building}, Room TBD`,
      date:      formatDateLabel(pendingDate),
      startTime: pendingStartTime,
      duration:  pendingDuration,
    };

    const result = addReservation(params);
    if (!result.success) {
      alert(result.error);
      setPendingSpotId(null);
      return;
    }

    setIsBooking(spot.id);
    setPendingSpotId(null);

    setTimeout(() => {
      setIsBooking(null);
      setConfirmedId(spot.id);
      setTimeout(() => setConfirmedId(null), 2500);
    }, 900);
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header + view toggle */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Find Study Spots</h1>
          <p className="text-gray-500 mt-1">Discover and reserve available spaces across campus.</p>
        </div>
        <div className="flex p-1 bg-gray-100 rounded-xl w-fit">
          {(['list', 'map'] as const).map(v => (
            <button key={v} onClick={() => setView(v)}
              className={cn('px-4 py-1.5 rounded-lg text-sm font-bold flex items-center gap-2 transition-all',
                view === v ? 'bg-white text-[#154734] shadow-sm' : 'text-gray-500 hover:text-gray-700'
              )}
            >
              {v === 'list' ? <><List className="w-4 h-4" /> List</> : <><MapPin className="w-4 h-4" /> Map</>}
            </button>
          ))}
        </div>
      </header>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col lg:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input type="text" placeholder="Search by building or spot name…"
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#154734] transition-all text-sm"
            value={search} onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 w-full lg:w-auto">
          <select className="flex-1 px-4 py-2 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#154734]"
            value={selectedBuilding} onChange={e => setSelectedBuilding(e.target.value)}>
            <option value="all">All Buildings</option>
            {BUILDINGS.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
          <select className="flex-1 px-4 py-2 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#154734]"
            value={selectedType} onChange={e => setSelectedType(e.target.value)}>
            <option value="all">All Types</option>
            <option value="quiet">Quiet Area</option>
            <option value="group">Group Study</option>
            <option value="computer">Computer Lab</option>
          </select>
        </div>
      </div>

      {view === 'list' ? (
        <div className="space-y-4">
          {/* Map-selection banner */}
          <AnimatePresence>
            {mapBannerLabel && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                className="flex items-center justify-between bg-[#154734]/10 border border-[#154734]/25 px-4 py-3 rounded-2xl"
              >
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#154734] shrink-0" />
                  <span className="text-sm font-semibold text-[#154734]">Filtered by map selection:</span>
                  <span className="text-sm font-bold text-gray-900">{mapBannerLabel}</span>
                </div>
                <button onClick={() => { setMapBannerLabel(null); setSelectedBuilding('all'); }}
                  className="text-gray-400 hover:text-gray-600 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredSpots.map(spot => {
                const occupancy  = getOccupancyLevel(spot);
                const isPending  = pendingSpotId === spot.id;
                const inProgress = isBooking === spot.id;
                const done       = confirmedId === spot.id;

                return (
                  <motion.div key={spot.id} layout id={`spot-${spot.id}`}
                    initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                    className={cn(
                      'bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col hover:shadow-md transition-shadow relative overflow-hidden',
                      spot.status === 'full' && 'opacity-75'
                    )}
                  >
                    {/* Header row */}
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className={cn('px-3 py-1 rounded-full text-xs font-bold tracking-wider',
                          spot.type === 'quiet' ? 'bg-indigo-50 text-indigo-700' :
                          spot.type === 'group' ? 'bg-orange-50 text-orange-700' :
                          'bg-emerald-50 text-emerald-700'
                        )}>
                          {spot.type.toUpperCase()}
                        </div>
                        <div className={cn('px-2 py-1 rounded-full text-[10px] font-bold tracking-wider', occupancy.color)}>
                          {occupancy.label}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {isAuthenticated && (
                          <button onClick={() => toggleFavorite(spot.id)}
                            className="p-1 rounded-full hover:bg-gray-100 transition-colors"
                            title={isFavorite(spot.id) ? 'Remove from favorites' : 'Add to favorites'}
                          >
                            <Heart className={cn('w-4 h-4 transition-colors',
                              isFavorite(spot.id) ? 'fill-red-500 text-red-500' : 'text-gray-300'
                            )} />
                          </button>
                        )}
                        <div className={cn('flex items-center gap-1.5 px-2 py-1 rounded-md',
                          spot.status === 'available' ? 'text-emerald-600' : 'text-red-500'
                        )}>
                          <Circle className="w-2 h-2 fill-current" />
                          <span className="text-[10px] font-bold uppercase tracking-widest">{spot.status}</span>
                        </div>
                      </div>
                    </div>

                    <h3 className="text-xl font-bold text-gray-900">{spot.name}</h3>
                    <div className="flex items-center gap-1.5 text-gray-400 mt-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span className="text-xs font-medium">{spot.building}</span>
                    </div>

                    {/* Occupancy bar */}
                    <div className="mt-6">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Occupancy</p>
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold text-gray-800">{spot.currentOccupancy}/{spot.capacity}</span>
                        <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div className={cn('h-full rounded-full transition-all duration-1000',
                            (spot.currentOccupancy / spot.capacity) > 0.8 ? 'bg-red-500' : 'bg-[#154734]'
                          )} style={{ width: `${(spot.currentOccupancy / spot.capacity) * 100}%` }} />
                        </div>
                      </div>
                    </div>

                    {/* Amenities */}
                    <div className="mt-5 flex flex-wrap gap-2">
                      {spot.amenities.map(amenity => {
                        const Icon = amenitiesMap[amenity] ?? Wifi;
                        return (
                          <div key={amenity} className="flex items-center gap-1.5 bg-gray-50 px-2 py-1 rounded-lg border border-gray-100">
                            <Icon className="w-3 h-3 text-gray-400" />
                            <span className="text-[10px] font-medium text-gray-600">{amenity}</span>
                          </div>
                        );
                      })}
                    </div>

                    {/* ── Booking panel (date + time + duration + end-time preview) ── */}
                    <AnimatePresence>
                      {isPending && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-4 overflow-hidden"
                        >
                          <div className="p-4 bg-[#154734]/5 rounded-2xl border border-[#154734]/15 space-y-3">
                            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center gap-1.5">
                              <CalendarDays className="w-3 h-3" /> Book This Spot
                            </p>

                            {/* Date */}
                            <div>
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Date</label>
                              <input type="date" min={todayISO()} value={pendingDate}
                                onChange={e => setPendingDate(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#154734] bg-white"
                              />
                            </div>

                            {/* Start time */}
                            <div>
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Start Time</label>
                              <select value={pendingStartTime} onChange={e => setPendingStartTime(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#154734] bg-white"
                              >
                                {TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}
                              </select>
                            </div>

                            {/* Duration */}
                            <div>
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Duration (max 3 hrs)</label>
                              <div className="flex gap-2">
                                {([1, 2, 3] as const).map(h => (
                                  <button key={h} onClick={() => setPendingDuration(h)}
                                    className={cn('flex-1 py-2 rounded-xl text-sm font-bold transition-all',
                                      pendingDuration === h
                                        ? 'bg-[#154734] text-white'
                                        : 'bg-white text-gray-600 border border-gray-200 hover:border-[#154734]'
                                    )}
                                  >
                                    {h}h
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* End time preview */}
                            <div className="flex items-center justify-between bg-white rounded-xl px-3 py-2.5 border border-gray-100">
                              <span className="text-xs text-gray-500 font-medium">Ends at</span>
                              <span className="text-sm font-bold text-[#154734]">{pendingEndTime}</span>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2">
                              <button onClick={() => handleConfirmBook(spot)}
                                className="flex-1 py-2.5 bg-[#E87500] text-white rounded-xl text-sm font-bold hover:bg-[#C66500] transition-all active:scale-95"
                              >
                                Confirm Booking
                              </button>
                              <button onClick={() => setPendingSpotId(null)}
                                className="px-4 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm font-bold hover:bg-gray-200 transition-all"
                              >
                                Back
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Footer: clock label + reserve button */}
                    <div className="mt-auto pt-6 border-t border-gray-50 flex items-center justify-between" style={{ marginTop: '2rem' }}>
                      <div className="flex items-center gap-2 text-gray-500">
                        <Clock className="w-4 h-4" />
                        <span className="text-xs font-medium">Up to 3 hrs</span>
                      </div>
                      <button
                        disabled={spot.status === 'full' || inProgress}
                        onClick={() => handleBook(spot.id)}
                        className={cn(
                          'px-6 py-2 rounded-xl text-sm font-bold transition-all active:scale-95 flex items-center gap-2',
                          spot.status === 'full'   ? 'bg-gray-100 text-gray-400 cursor-not-allowed' :
                          inProgress               ? 'bg-[#154734] text-white cursor-wait' :
                          done                     ? 'bg-emerald-600 text-white' :
                          isPending                ? 'bg-gray-200 text-gray-600' :
                          'bg-[#E87500] text-white hover:bg-[#C66500] shadow-sm hover:shadow-md'
                        )}
                      >
                        {inProgress ? (
                          <><motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
                            className="w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> Booking…</>
                        ) : done ? (
                          <><CheckCircle className="w-4 h-4" /> Booked!</>
                        ) : spot.status === 'full' ? 'Full' : isPending ? 'Choosing…' : 'Reserve'}
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <CampusMap onSelectSpot={handleMapSelect} />
          <p className="text-xs text-center text-gray-400">
            Click a pin to see spot details · Pin color = building type · Grey = no spots available
          </p>
        </div>
      )}
    </div>
  );
}

function Circle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className}>
      <circle cx="50" cy="50" r="50" />
    </svg>
  );
}
