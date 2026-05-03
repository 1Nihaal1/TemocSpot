import React, { createContext, useContext, useState } from 'react';

// ─── Shared types ────────────────────────────────────────────────────────────

export interface ActiveReservation {
  id: string;
  spotId: string;
  spotName: string;
  building: string;
  location: string;
  date: string;       // "May 2, 2026"
  startTime: string;  // "2:30 PM"
  endTime: string;    // "5:30 PM"
  duration: number;   // hours booked so far (can increase via extend)
  timeLeft: string;   // "1h 45m"
  status: 'active';
}

export interface PastReservation {
  id: string;
  spotId: string;
  spotName: string;
  location: string;
  date: string;
  duration: string;   // "2h 0m"
  status: 'completed' | 'cancelled';
}

export interface AddReservationParams {
  spotId: string;
  spotName: string;
  building: string;
  location: string;
  date: string;
  startTime: string;
  duration: 1 | 2 | 3;
}

interface ReservationContextType {
  activeReservations: ActiveReservation[];
  pastReservations: PastReservation[];
  addReservation: (params: AddReservationParams) => { success: boolean; error?: string };
  cancelReservation: (id: string) => void;
  extendReservation: (id: string) => { success: boolean; error?: string };
}

// ─── Time utilities (exported so FindSpots can compute end-time previews) ────

export function timeToMinutes(timeStr: string): number {
  const m = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!m) return 0;
  let h = parseInt(m[1]);
  const min = parseInt(m[2]);
  const period = m[3].toUpperCase();
  if (period === 'PM' && h !== 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;
  return h * 60 + min;
}

export function minutesToTime(total: number): string {
  total = ((total % 1440) + 1440) % 1440;
  const h24 = Math.floor(total / 60);
  const min = total % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(min).padStart(2, '0')} ${period}`;
}

export function addHoursToTime(timeStr: string, hours: number): string {
  return minutesToTime(timeToMinutes(timeStr) + hours * 60);
}

function addMinutesToTimeLeft(timeLeft: string, minutes: number): string {
  const m = timeLeft.match(/(\d+)h\s*(\d+)m/);
  if (!m) return timeLeft;
  const total = parseInt(m[1]) * 60 + parseInt(m[2]) + minutes;
  return `${Math.floor(total / 60)}h ${total % 60}m`;
}

// ─── Seed data ────────────────────────────────────────────────────────────────

const TODAY_LABEL = new Date().toLocaleDateString('en-US', {
  month: 'long', day: 'numeric', year: 'numeric',
});

const SEED_ACTIVE: ActiveReservation[] = [
  {
    id: 'res_seed_1',
    spotId: '1',
    spotName: 'Library Quiet Room',
    building: 'McDermott Library',
    location: 'McDermott Library, 3rd Floor',
    date: TODAY_LABEL,
    startTime: '2:30 PM',
    endTime: '5:30 PM',
    duration: 3,
    timeLeft: '1h 45m',
    status: 'active',
  },
];

const SEED_PAST: PastReservation[] = [
  {
    id: 'res_seed_2',
    spotId: '3',
    spotName: 'Engineering Building Lab',
    location: 'ECSN, Room 2.120',
    date: 'April 28, 2026',
    duration: '2h 0m',
    status: 'completed',
  },
  {
    id: 'res_seed_3',
    spotId: '2',
    spotName: 'Student Union Study Hall',
    location: 'Student Union, 1st Floor',
    date: 'April 25, 2026',
    duration: '3h 0m',
    status: 'completed',
  },
];

const MAX_HOURS = 3;

// ─── Context & Provider ───────────────────────────────────────────────────────

const ReservationContext = createContext<ReservationContextType | undefined>(undefined);

export function ReservationProvider({ children }: { children: React.ReactNode }) {
  const [activeReservations, setActiveReservations] = useState<ActiveReservation[]>(() => {
    try {
      const raw = localStorage.getItem('temoc_active_reservations');
      return raw ? JSON.parse(raw) : SEED_ACTIVE;
    } catch { return SEED_ACTIVE; }
  });

  const [pastReservations, setPastReservations] = useState<PastReservation[]>(() => {
    try {
      const raw = localStorage.getItem('temoc_past_reservations');
      return raw ? JSON.parse(raw) : SEED_PAST;
    } catch { return SEED_PAST; }
  });

  const saveActive = (next: ActiveReservation[]) => {
    setActiveReservations(next);
    localStorage.setItem('temoc_active_reservations', JSON.stringify(next));
  };

  const savePast = (next: PastReservation[]) => {
    setPastReservations(next);
    localStorage.setItem('temoc_past_reservations', JSON.stringify(next));
  };

  const addReservation = (params: AddReservationParams): { success: boolean; error?: string } => {
    const newStart = timeToMinutes(params.startTime);
    const newEnd = newStart + params.duration * 60;

    const hasOverlap = activeReservations.some(r => {
      if (r.date !== params.date) return false;
      const rStart = timeToMinutes(r.startTime);
      const rEnd = timeToMinutes(r.endTime);
      return Math.max(newStart, rStart) < Math.min(newEnd, rEnd);
    });

    if (hasOverlap) {
      return { success: false, error: 'You already have an active reservation during this time period.' };
    }

    const newRes: ActiveReservation = {
      id: `res_${Date.now()}`,
      ...params,
      endTime: addHoursToTime(params.startTime, params.duration),
      timeLeft: `${params.duration}h 0m`,
      status: 'active',
    };
    saveActive([newRes, ...activeReservations]);
    return { success: true };
  };

  const cancelReservation = (id: string) => {
    const res = activeReservations.find(r => r.id === id);
    if (res) {
      savePast([
        { id: res.id, spotId: res.spotId, spotName: res.spotName, location: res.location, date: res.date, duration: `${res.duration}h 0m`, status: 'cancelled' },
        ...pastReservations,
      ]);
    }
    saveActive(activeReservations.filter(r => r.id !== id));
  };

  const extendReservation = (id: string): { success: boolean; error?: string } => {
    const res = activeReservations.find(r => r.id === id);
    if (!res) return { success: false, error: 'Reservation not found.' };
    if (res.duration >= MAX_HOURS) {
      return { success: false, error: `Cannot extend past the ${MAX_HOURS}-hour maximum.` };
    }
    saveActive(activeReservations.map(r =>
      r.id !== id ? r : {
        ...r,
        duration: r.duration + 1,
        timeLeft: addMinutesToTimeLeft(r.timeLeft, 60),
        endTime: addHoursToTime(r.endTime, 1),
      }
    ));
    return { success: true };
  };

  return (
    <ReservationContext.Provider value={{ activeReservations, pastReservations, addReservation, cancelReservation, extendReservation }}>
      {children}
    </ReservationContext.Provider>
  );
}

export function useReservations() {
  const ctx = useContext(ReservationContext);
  if (!ctx) throw new Error('useReservations must be used within ReservationProvider');
  return ctx;
}
