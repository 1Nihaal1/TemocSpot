import React, { createContext, useContext, useState } from 'react';
import { User } from '../types';

interface LoginResult {
  success: boolean;
  error?: string;
}

// FR-17: consecutive booking streak persisted in localStorage
interface BookingStreak {
  lastSpotId: string | null;
  count: number;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => LoginResult;
  logout: () => void;
  isAuthenticated: boolean;
  // FR-16: favorites management
  toggleFavorite: (spotId: string) => void;
  isFavorite: (spotId: string) => boolean;
  // FR-17: consecutive booking enforcement
  checkAndRecordBooking: (spotId: string) => { allowed: boolean };
}

const MAX_CONSECUTIVE = 5;

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function readStreak(): BookingStreak {
  try {
    const raw = localStorage.getItem('temoc_booking_streak');
    return raw ? JSON.parse(raw) : { lastSpotId: null, count: 0 };
  } catch {
    return { lastSpotId: null, count: 0 };
  }
}

function writeStreak(streak: BookingStreak): void {
  localStorage.setItem('temoc_booking_streak', JSON.stringify(streak));
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('temoc_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const persist = (updated: User) => {
    setUser(updated);
    localStorage.setItem('temoc_user', JSON.stringify(updated));
  };

  const login = (email: string, password: string): LoginResult => {
    if (!email.trim()) return { success: false, error: 'Email address is required.' };
    if (!email.endsWith('@utdallas.edu')) return { success: false, error: 'Only UTD email addresses are allowed (@utdallas.edu).' };
    if (!password.trim()) return { success: false, error: 'Password is required.' };
    if (password.length < 6) return { success: false, error: 'Password must be at least 6 characters.' };

    const mockUser: User = {
      id: 'user_1',
      name: 'Temoc Student',
      email,
      parkingPass: 'orange',
      favorites: ['1', '3'],
    };
    persist(mockUser);
    return { success: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('temoc_user');
  };

  // FR-16: toggle a spot in/out of the user's favorites list
  const toggleFavorite = (spotId: string) => {
    if (!user) return;
    const already = user.favorites.includes(spotId);
    persist({
      ...user,
      favorites: already
        ? user.favorites.filter(id => id !== spotId)
        : [...user.favorites, spotId],
    });
  };

  const isFavorite = (spotId: string): boolean =>
    user?.favorites.includes(spotId) ?? false;

  // FR-17: allow booking only if the same spot has not been booked 5 times in a row
  const checkAndRecordBooking = (spotId: string): { allowed: boolean } => {
    const streak = readStreak();
    if (streak.lastSpotId === spotId) {
      const next = streak.count + 1;
      if (next > MAX_CONSECUTIVE) {
        return { allowed: false };
      }
      writeStreak({ lastSpotId: spotId, count: next });
    } else {
      writeStreak({ lastSpotId: spotId, count: 1 });
    }
    return { allowed: true };
  };

  return (
    <AuthContext.Provider value={{
      user, login, logout, isAuthenticated: !!user,
      toggleFavorite, isFavorite, checkAndRecordBooking,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
