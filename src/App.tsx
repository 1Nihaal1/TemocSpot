/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ReservationProvider } from './context/ReservationContext';
import Navbar from './components/Navbar';
import StatsDashboard from './components/StatsDashboard';
import FindSpots from './components/FindSpots';
import UserReservations from './components/UserReservations';
import Profile from './components/Profile';
import HomePage from './components/HomePage';
import { motion, AnimatePresence } from 'motion/react';

const VALID_TABS = ['home', 'stats', 'find', 'reservations', 'profile'];

function AppContent() {
  const { isAuthenticated } = useAuth();
  const [targetSpotId, setTargetSpotId] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<string>(() => {
    const saved = localStorage.getItem('temoc_active_tab');
    return saved && VALID_TABS.includes(saved) ? saved : 'home';
  });

  // Persist the active tab across refreshes
  useEffect(() => {
    localStorage.setItem('temoc_active_tab', activeTab);
  }, [activeTab]);

  // If the user just logged out while on a protected tab, redirect to home
  useEffect(() => {
    if (!isAuthenticated && activeTab === 'reservations') {
      setActiveTab('home');
    }
  }, [isAuthenticated, activeTab]);

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <HomePage setActiveTab={setActiveTab} />;
      case 'stats':
        return <StatsDashboard />;
      case 'find':
        return <FindSpots targetSpotId={targetSpotId} setTargetSpotId={setTargetSpotId} />;
      case 'reservations':
        return <UserReservations />;
      case 'profile':
        return <Profile setActiveTab={setActiveTab} setTargetSpotId={setTargetSpotId} />;
      default:
        return <HomePage setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ReservationProvider>
        <AppContent />
      </ReservationProvider>
    </AuthProvider>
  );
}
