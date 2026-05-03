import React from 'react';
import { Mail, Shield, Heart, History, LogOut, Lock, Eye, EyeOff, AlertCircle, MapPin, BookOpen } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useReservations } from '../context/ReservationContext';
import { MOCK_SPOTS } from '../types';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface ProfileProps {
  setActiveTab: (tab: string) => void;
  setTargetSpotId?: (id: string | null) => void;
}

export default function Profile({ setActiveTab, setTargetSpotId }: ProfileProps) {
  const { user, login, logout, isAuthenticated, toggleFavorite } = useAuth();
  const { pastReservations } = useReservations();

  const [email, setEmail]               = React.useState('');
  const [password, setPassword]         = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError]               = React.useState('');
  const [isLoading, setIsLoading]       = React.useState(false);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    setTimeout(() => {
      const result = login(email, password);
      if (!result.success) setError(result.error ?? 'Login failed. Please try again.');
      setIsLoading(false);
    }, 600);
  };

  // ── Login form ──────────────────────────────────────────────────────────────
  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto mt-12 mb-20 px-4">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100"
        >
          <div className="mb-8 text-center">
            <div className="w-16 h-16 bg-[#154734] rounded-2xl flex items-center justify-center mx-auto mb-4">
              <span className="text-white font-bold text-3xl italic tracking-tighter">UTD</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Sign in to Temoc Spot</h1>
            <p className="text-gray-500 mt-2 text-sm">Use your UTD NetID credentials to sign in.</p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 px-1">
                UTD Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type="email" required placeholder="netid@utdallas.edu"
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#154734] transition-all text-sm"
                  value={email} onChange={e => { setEmail(e.target.value); setError(''); }}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 px-1">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type={showPassword ? 'text' : 'password'} required placeholder="Enter your password"
                  className="w-full pl-10 pr-11 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#154734] transition-all text-sm"
                  value={password} onChange={e => { setPassword(e.target.value); setError(''); }}
                />
                <button type="button" onClick={() => setShowPassword(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {error && (
              <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2.5 bg-red-50 border border-red-100 rounded-xl px-4 py-3"
              >
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                <p className="text-sm text-red-600 font-medium">{error}</p>
              </motion.div>
            )}

            <button type="submit" disabled={isLoading}
              className={cn(
                'w-full py-3 rounded-xl font-bold text-sm transition-all active:scale-[0.98] shadow-md flex items-center justify-center gap-2',
                isLoading
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
                  : 'bg-[#E87500] text-white hover:bg-[#C66500] hover:shadow-lg'
              )}
            >
              {isLoading ? (
                <>
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
                    className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full"
                  />
                  Signing in…
                </>
              ) : 'Sign in with NetID'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-gray-400 leading-relaxed">
            By signing in, you agree to follow UTD campus study spot usage policies.
          </p>
        </motion.div>
      </div>
    );
  }

  // ── Authenticated profile ───────────────────────────────────────────────────

  // Build the list of favorited spots from live user.favorites IDs
  const favoriteSpots = (user?.favorites ?? [])
    .map(id => MOCK_SPOTS.find(s => s.id === id))
    .filter((s): s is NonNullable<typeof s> => s !== undefined);

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <header>
        <h1 className="text-3xl font-bold text-gray-900">User Profile</h1>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

        {/* ── User card ─────────────────────────────────────────── */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="md:col-span-1 bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col items-center text-center"
        >
          <div className="relative w-24 h-24 mb-4">
            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name}`} alt="avatar"
              className="w-full h-full rounded-3xl border-4 border-[#154734]/10"
            />
            <div className="absolute -bottom-1 -right-1 bg-emerald-500 w-6 h-6 rounded-full border-4 border-white" title="Verified UTD Account" />
          </div>
          <h3 className="text-xl font-bold text-gray-900">{user?.name}</h3>
          <p className="text-sm font-medium text-gray-400">{user?.email}</p>

          <div className="mt-6 w-full space-y-3">
            <div className="flex justify-between items-center p-3 bg-orange-50 rounded-xl border border-orange-100">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-orange-600" />
                <span className="text-xs font-bold text-orange-800 uppercase tracking-wider">Priority Level</span>
              </div>
              <span className="text-xs font-bold bg-orange-600 text-white px-2 py-0.5 rounded-full uppercase">
                {user?.parkingPass}
              </span>
            </div>
            <button onClick={() => logout()}
              className="w-full flex items-center justify-center gap-2 py-3 text-sm font-bold text-red-500 hover:bg-red-50 rounded-xl transition-colors"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </motion.div>

        {/* ── Stats + Favorites ──────────────────────────────────── */}
        <div className="md:col-span-2 space-y-6">

          {/* Stat cards */}
          <div className="grid grid-cols-2 gap-4">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100"
            >
              <Heart className="w-6 h-6 text-red-500 mb-2" />
              {/* Live count from user.favorites */}
              <p className="text-2xl font-bold text-gray-900">{favoriteSpots.length}</p>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Favorite Spots</p>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100"
            >
              <History className="w-6 h-6 text-[#154734] mb-2" />
              {/* Live count from ReservationContext */}
              <p className="text-2xl font-bold text-gray-900">{pastReservations.length}</p>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Past Sessions</p>
            </motion.div>
          </div>

          {/* Favorites list */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100"
          >
            <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Heart className="w-5 h-5 text-red-500 fill-current" /> Favorite Study Spaces
            </h4>

            {favoriteSpots.length === 0 ? (
              <div className="py-6 text-center">
                <p className="text-gray-400 text-sm italic">No favorites yet.</p>
                <button onClick={() => setActiveTab('find')}
                  className="mt-3 text-xs font-bold text-[#E87500] hover:underline"
                >
                  Browse spots to add some →
                </button>
              </div>
            ) : (
              <div className="space-y-1">
                {favoriteSpots.map(spot => (
                  <div key={spot.id}
                    className="flex items-center justify-between py-3 px-1 border-b border-gray-50 last:border-0 group"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className={cn('w-2 h-2 rounded-full shrink-0',
                        spot.status === 'available' ? 'bg-emerald-500' : 'bg-red-400'
                      )} />
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-800 truncate">{spot.name}</p>
                        <div className="flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-gray-400" />
                          <span className="text-xs text-gray-400">{spot.building}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 ml-3">
                      <button onClick={() => {
                        if (setTargetSpotId) setTargetSpotId(spot.id);
                        setActiveTab('find');
                      }}
                        className="text-xs font-bold text-[#E87500] hover:underline uppercase tracking-wider flex items-center gap-1"
                      >
                        <BookOpen className="w-3 h-3" /> Book Now
                      </button>
                      {/* Remove from favorites */}
                      <button onClick={() => toggleFavorite(spot.id)}
                        className="p-1 text-gray-300 hover:text-red-400 transition-colors"
                        title="Remove from favorites"
                      >
                        <Heart className="w-4 h-4 fill-current" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

        </div>
      </div>
    </div>
  );
}
