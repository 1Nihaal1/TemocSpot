import React from 'react';
import { 
  Building2, 
  CheckCircle2, 
  Users, 
  TrendingUp, 
  Circle 
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from 'recharts';
import { PEAK_HOURS_DATA, MOCK_SPOTS } from '../types';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export default function StatsDashboard() {
  const stats = [
    { label: 'Total Study Spaces', value: '250', icon: Building2, color: 'text-emerald-700', bg: 'bg-emerald-50' },
    { label: 'Available Spaces', value: '185', icon: CheckCircle2, color: 'text-teal-700', bg: 'bg-teal-50', badge: 'Availability', badgeColor: 'bg-emerald-100 text-emerald-800' },
    { label: 'Occupied Spaces', value: '65', icon: Users, color: 'text-orange-700', bg: 'bg-orange-50', badge: 'Occupancy', badgeColor: 'bg-orange-100 text-orange-800' },
    { label: 'Average Occupancy Today', value: '26%', icon: TrendingUp, color: 'text-emerald-700', bg: 'bg-emerald-50' },
  ];

  const occupancyLevels = [
    { building: 'Library Building', level: 'LOW', color: 'bg-emerald-100 text-emerald-700' },
    { building: 'Student Union', level: 'MEDIUM', color: 'bg-orange-100 text-orange-700' },
    { building: 'Engineering Building', level: 'HIGH', color: 'bg-red-100 text-red-700' },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-gray-900">Study Space Statistics</h1>
        <p className="text-gray-500 mt-1">Real-time insights on study space availability across campus.</p>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between"
          >
            <div className="flex justify-between items-start">
              <div className={cn("p-2.5 rounded-xl", stat.bg)}>
                <stat.icon className={cn("w-6 h-6", stat.color)} />
              </div>
              {stat.badge && (
                <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-semibold", stat.badgeColor)}>
                  {stat.badge}
                </span>
              )}
            </div>
            <div className="mt-4">
              <p className="text-gray-500 text-sm font-medium">{stat.label}</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Occupancy Table */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
        >
          <h3 className="text-lg font-bold text-gray-900 mb-4">Current Occupancy Levels</h3>
          <div className="space-y-4">
            {occupancyLevels.map((item) => (
              <div key={item.building} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <span className="text-gray-700 font-medium">{item.building}</span>
                <span className={cn("px-3 py-1 rounded-lg text-xs font-bold tracking-wider", item.color)}>
                  {item.level}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-6 flex items-center space-x-4 text-xs font-medium">
            <div className="flex items-center gap-1.5"><Circle className="w-3 h-3 fill-emerald-500 text-emerald-500" /> <span className="text-gray-600">Green = Low</span></div>
            <div className="flex items-center gap-1.5"><Circle className="w-3 h-3 fill-orange-500 text-orange-500" /> <span className="text-gray-600">Orange = Medium</span></div>
            <div className="flex items-center gap-1.5"><Circle className="w-3 h-3 fill-red-500 text-red-500" /> <span className="text-gray-600">Red = High</span></div>
          </div>
        </motion.div>

        {/* Peak Hours Chart */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
        >
          <h3 className="text-lg font-bold text-gray-900 mb-2">Peak Study Hours Today</h3>
          <div className="h-[200px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={PEAK_HOURS_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#154734" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#154734" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis 
                  dataKey="time" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#6b7280' }} 
                  interval={2}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#6b7280' }}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#154734" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorValue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center mt-4">
             <p className="text-xs text-gray-400 font-medium">Time (8 AM - 10 PM)</p>
          </div>
        </motion.div>
      </div>

      {/* Most Popular Spots */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
      >
        <h3 className="text-lg font-bold text-gray-900 mb-4">Most Popular Study Spots</h3>
        <div className="space-y-4">
          {MOCK_SPOTS.slice(0, 5).map((spot, i) => (
            <div key={spot.id} className="flex flex-col sm:flex-row sm:items-center py-3 border-b border-gray-50 last:border-0 group">
              <div className="flex items-center space-x-4 flex-1">
                <span className="text-gray-400 font-bold text-sm w-4">{i + 1}</span>
                <span className="text-gray-800 font-semibold">{spot.name}</span>
              </div>
              <div className="flex items-center space-x-6 mt-2 sm:mt-0 w-full sm:w-auto">
                <div className="flex-1 sm:w-48 hidden xs:block">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">popularity</span>
                  </div>
                  <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${spot.popularity}%` }}
                      transition={{ delay: 0.5 + (i * 0.1), duration: 1 }}
                      className={cn(
                        "h-full rounded-full transition-all duration-1000",
                        spot.popularity > 80 ? "bg-[#154734]" : "bg-orange-600"
                      )} 
                    />
                  </div>
                </div>
                <div className="text-right min-w-[120px]">
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Average occupancy</p>
                  <p className="font-bold text-gray-700">{spot.popularity > 80 ? 'Average occupancy' : spot.popularity > 60 ? '3/4 full' : '1/2 full'}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      <footer className="pt-8 pb-4 text-center">
        <p className="text-xs text-gray-400 font-medium uppercase tracking-[0.2em]">Temoc Spot - University Study Space Reservation System</p>
      </footer>
    </div>
  );
}
