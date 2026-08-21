import React from 'react';
import { Users, Clock, CheckCircle2, UserCheck, Plus, Search, Calendar, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { AppStats } from '../types';

interface StatsCardsProps {
  stats: AppStats;
  onOpenRegister: () => void;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  doctorName?: string;
}

export const StatsCards: React.FC<StatsCardsProps> = ({
  stats,
  onOpenRegister,
  searchQuery,
  setSearchQuery,
  doctorName = 'Dr. Punam Singh'
}) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="space-y-6 mb-8"
    >
      {/* Top Banner Greeting */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 glass-card p-6 sm:p-8 rounded-3xl relative overflow-hidden group border border-white/80 dark:border-sky-500/20 shadow-2xl">
        <div className="absolute -right-20 -top-20 w-72 h-72 bg-sky-500/15 dark:bg-sky-500/20 rounded-full blur-3xl pointer-events-none group-hover:bg-sky-500/30 transition-all duration-700" />
        <div className="absolute -left-20 -bottom-20 w-72 h-72 bg-teal-500/15 dark:bg-teal-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-black bg-gradient-to-r from-sky-500 to-teal-400 text-white shadow-md shadow-sky-500/20 backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-white animate-ping" />
              Today's OPD Live
            </span>
            <span className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5 font-bold bg-white/60 dark:bg-slate-900/60 px-3 py-1 rounded-full border border-slate-200/80 dark:border-slate-800 backdrop-blur-md">
              <Calendar className="w-3.5 h-3.5 text-sky-500" />
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2 flex-wrap">
            <span>Clinic Dashboard</span>
            <span className="text-slate-300 dark:text-slate-700 font-light">•</span>
            <span className="bg-gradient-to-r from-sky-500 via-teal-400 to-indigo-400 bg-clip-text text-transparent flex items-center gap-1.5">
              <Sparkles className="w-6 h-6 text-sky-400 inline animate-spin-slow" />
              {doctorName}
            </span>
          </h1>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-medium max-w-2xl leading-relaxed">
            Real-time digital patient registration, automated queue token generation, and instant Meta WhatsApp notifications.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-3 relative z-10 shrink-0">
          <motion.button
            whileHover={{ scale: 1.04, boxShadow: '0 0 25px rgba(14, 165, 233, 0.5)' }}
            whileTap={{ scale: 0.96 }}
            onClick={onOpenRegister}
            className="flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-sky-500 via-teal-500 to-emerald-500 text-white font-extrabold text-xs sm:text-sm shadow-xl shadow-sky-500/30 transition-all cursor-pointer border border-white/30 backdrop-blur-md"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
            <span>Register New Patient</span>
          </motion.button>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* Today's Queue */}
        <motion.div 
          whileHover={{ y: -4 }}
          className="p-6 rounded-3xl glass-card glass-card-hover transition-all group relative overflow-hidden border border-sky-400/20"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">Today's Queue</span>
            <div className="w-11 h-11 rounded-2xl bg-sky-500/10 dark:bg-sky-400/20 text-sky-500 flex items-center justify-center group-hover:scale-110 group-hover:bg-sky-500 group-hover:text-white transition-all duration-300 shadow-md border border-sky-500/30">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-5 flex items-baseline justify-between">
            <span className="text-4xl font-black text-slate-900 dark:text-white font-mono tracking-tight">
              {stats.todayPatients}
            </span>
            <span className="text-[11px] font-black text-sky-600 dark:text-sky-400 bg-sky-500/15 px-3 py-1 rounded-full border border-sky-400/30 backdrop-blur-md flex items-center gap-1.5 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-sky-500 animate-ping" />
              Live OPD
            </span>
          </div>
        </motion.div>

        {/* Pending Patients */}
        <motion.div 
          whileHover={{ y: -4 }}
          className="p-6 rounded-3xl glass-card glass-card-hover transition-all group relative overflow-hidden border border-amber-400/20"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">Pending Patients</span>
            <div className="w-11 h-11 rounded-2xl bg-amber-500/10 dark:bg-amber-400/20 text-amber-500 flex items-center justify-center group-hover:scale-110 group-hover:bg-amber-500 group-hover:text-white transition-all duration-300 shadow-md border border-amber-500/30">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-5 flex items-baseline justify-between">
            <span className="text-4xl font-black text-slate-900 dark:text-white font-mono tracking-tight">
              {stats.pendingPatients}
            </span>
            <span className="text-[11px] font-black text-amber-600 dark:text-amber-400 bg-amber-500/15 px-3 py-1 rounded-full border border-amber-400/30 backdrop-blur-md shadow-2xs">
              In Waiting Room
            </span>
          </div>
        </motion.div>

        {/* Completed Consultations */}
        <motion.div 
          whileHover={{ y: -4 }}
          className="p-6 rounded-3xl glass-card glass-card-hover transition-all group relative overflow-hidden border border-emerald-400/20"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">Completed Consults</span>
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 dark:bg-emerald-400/20 text-emerald-500 flex items-center justify-center group-hover:scale-110 group-hover:bg-emerald-500 group-hover:text-white transition-all duration-300 shadow-md border border-emerald-500/30">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-5 flex items-baseline justify-between">
            <span className="text-4xl font-black text-slate-900 dark:text-white font-mono tracking-tight">
              {stats.completedPatients}
            </span>
            <span className="text-[11px] font-black text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 px-3 py-1 rounded-full border border-emerald-400/30 backdrop-blur-md shadow-2xs">
              Discharged
            </span>
          </div>
        </motion.div>

        {/* Total Patients */}
        <motion.div 
          whileHover={{ y: -4 }}
          className="p-6 rounded-3xl glass-card glass-card-hover transition-all group relative overflow-hidden border border-indigo-400/20"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Registered</span>
            <div className="w-11 h-11 rounded-2xl bg-indigo-500/10 dark:bg-indigo-400/20 text-indigo-500 flex items-center justify-center group-hover:scale-110 group-hover:bg-indigo-500 group-hover:text-white transition-all duration-300 shadow-md border border-indigo-500/30">
              <UserCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-5 flex items-baseline justify-between">
            <span className="text-4xl font-black text-slate-900 dark:text-white font-mono tracking-tight">
              {stats.totalPatients}
            </span>
            <span className="text-[11px] font-black text-indigo-600 dark:text-indigo-400 bg-indigo-500/15 px-3 py-1 rounded-full border border-indigo-400/30 backdrop-blur-md shadow-2xs">
              Database Records
            </span>
          </div>
        </motion.div>
      </div>

      {/* Global Search Bar */}
      <div className="relative group">
        <Search className="w-5 h-5 text-slate-400 group-focus-within:text-sky-500 absolute left-4.5 top-4 transition-colors" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search patient by Name, Token (e.g., A001), Phone number, or Disease condition..."
          className="w-full pl-12 pr-12 py-3.5 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-white/80 dark:border-sky-500/20 text-slate-900 dark:text-white text-xs sm:text-sm placeholder-slate-400 shadow-xl focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all font-medium"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-4 top-3.5 text-xs font-black text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 transition-colors cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>
    </motion.div>
  );
};


