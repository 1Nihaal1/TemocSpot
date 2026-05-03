import React from 'react';
import { Search, Bell, User as UserIcon, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Navbar({ activeTab, setActiveTab }: NavbarProps) {
  const { user, logout, isAuthenticated } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [showNotifications, setShowNotifications] = React.useState(false);
  const [showSearch, setShowSearch] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'find', label: 'Find Study Spots' },
    { id: 'reservations', label: 'Reservations' },
    { id: 'stats', label: 'Statistics' },
  ];

  return (
    <nav className="bg-[#154734] text-white sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <div 
            className="flex items-center gap-2 cursor-pointer" 
            onClick={() => setActiveTab('home')}
          >
            <div className="bg-[#E87500] p-1.5 rounded-md">
              <span className="font-bold text-xl italic tracking-tighter">UTD</span>
            </div>
            <span className="font-semibold text-lg lg:text-xl">Temoc Spot</span>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex space-x-4 lg:space-x-8">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`px-3 py-2 text-sm font-medium transition-colors relative ${
                  activeTab === item.id ? 'text-white' : 'text-gray-300 hover:text-white'
                }`}
              >
                {item.label}
                {activeTab === item.id && (
                  <motion.div
                    layoutId="nav-underline"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#E87500]"
                  />
                )}
              </button>
            ))}
          </div>

          {/* Icons & Avatar */}
          <div className="flex items-center space-x-4 relative">
            <button 
              onClick={() => setShowSearch(!showSearch)}
              className="p-2 hover:bg-[#1C5A42] rounded-full transition-colors hidden sm:block relative"
            >
              <Search className="w-5 h-5 text-gray-200" />
            </button>
            {showSearch && (
              <div className="absolute top-12 right-12 w-64 bg-white rounded-xl shadow-lg border border-gray-100 p-2 text-gray-800 z-50">
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    setShowSearch(false);
                    // Pass building filter intent by storing in session and triggering navigation
                    sessionStorage.setItem('temoc_search_building', searchQuery);
                    setActiveTab('find');
                  }}
                  className="relative"
                >
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input 
                    autoFocus
                    type="text" 
                    placeholder="Search JSOM, ECSS..." 
                    className="w-full pl-8 pr-2 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#154734]"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </form>
              </div>
            )}
            
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 hover:bg-[#1C5A42] rounded-full transition-colors relative"
            >
              <Bell className="w-5 h-5 text-gray-200" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-[#154734]"></span>
            </button>
            <AnimatePresence>
              {showNotifications && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-12 right-4 w-72 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50"
                >
                  <div className="p-4 border-b border-gray-50 bg-gray-50/50">
                    <h4 className="font-bold text-sm text-gray-900">Notifications</h4>
                  </div>
                  <div className="p-4 text-center">
                    <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Bell className="w-6 h-6 text-emerald-500" />
                    </div>
                    <p className="text-sm font-medium text-gray-800 mb-1">You're all caught up!</p>
                    <p className="text-xs text-gray-500">Check back later for updates on your reservations.</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            
            {isAuthenticated ? (
              <div className="flex items-center space-x-3 ml-2 border-l border-[#1C5A42] pl-4">
                <div className="text-right hidden lg:block">
                  <p className="text-sm font-medium leading-none">{user?.name}</p>
                  <p className="text-xs text-gray-400 mt-1">{user?.parkingPass.toUpperCase()} PASS</p>
                </div>
                <button 
                  onClick={() => setActiveTab('profile')}
                  className="bg-[#E87500] p-1 rounded-full border-2 border-white/20 hover:border-white transition-all overflow-hidden"
                >
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name}`} alt="avatar" className="w-7 h-7" />
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setActiveTab('profile')}
                className="bg-[#E87500] px-4 py-1.5 rounded-md hover:bg-[#C66500] transition-colors text-sm font-semibold"
              >
                Login
              </button>
            )}

            {/* Mobile Menu Toggle */}
            <button 
              className="md:hidden p-2 hover:bg-[#1C5A42] rounded-md transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-[#1C5A42] border-t border-[#154734]"
          >
            <div className="px-4 pt-2 pb-6 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`block w-full text-left px-3 py-3 rounded-md text-base font-medium ${
                    activeTab === item.id ? 'bg-[#154734] text-white' : 'text-gray-300 hover:bg-[#154734] hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              {isAuthenticated && (
                <button
                  onClick={() => logout()}
                  className="w-full text-left px-3 py-3 rounded-md text-base font-medium text-red-300 hover:bg-red-900/20"
                >
                  <div className="flex items-center gap-2">
                    <LogOut className="w-5 h-5" />
                    Logout
                  </div>
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
