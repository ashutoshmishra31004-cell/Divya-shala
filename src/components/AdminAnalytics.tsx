import React from 'react';
import { Patient, AppStats } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  AreaChart, 
  Area 
} from 'recharts';
import { 
  TrendingUp, 
  DollarSign, 
  Users, 
  Activity, 
  Award, 
  PieChart as PieChartIcon, 
  Calendar, 
  Sparkles,
  Stethoscope
} from 'lucide-react';

interface AdminAnalyticsProps {
  patients: Patient[];
  stats: AppStats;
  doctorName?: string;
}

const COLORS = ['#0ea5e9', '#14b8a6', '#f59e0b', '#8b5cf6', '#ec4899', '#64748b'];

export const AdminAnalytics: React.FC<AdminAnalyticsProps> = ({
  patients,
  stats,
  doctorName = 'Dr. Punam Singh'
}) => {

  // Monthly patients trend data
  const monthlyData = [
    { month: 'Mar', patients: 120, revenue: 60000 },
    { month: 'Apr', patients: 145, revenue: 72500 },
    { month: 'May', patients: 180, revenue: 90000 },
    { month: 'Jun', patients: 210, revenue: 105000 },
    { month: 'Jul', patients: 240, revenue: 120000 },
    { month: 'Aug', patients: stats.totalPatients > 0 ? stats.totalPatients * 5 : 280, revenue: 140000 }
  ];

  // Calculate Disease Statistics breakdown
  const diseaseMap: { [key: string]: number } = {};
  patients.forEach((p) => {
    const key = p.disease.trim() || 'General';
    diseaseMap[key] = (diseaseMap[key] || 0) + 1;
  });

  const diseaseData = Object.keys(diseaseMap).map((disease) => ({
    name: disease.length > 18 ? disease.slice(0, 16) + '...' : disease,
    count: diseaseMap[disease]
  }));

  // Status breakdown data
  const statusData = [
    { name: 'Completed', value: stats.completedPatients || 1, color: '#10b981' },
    { name: 'Pending', value: stats.pendingPatients || 1, color: '#f59e0b' },
    { name: 'In OPD Queue', value: Math.max(1, stats.todayPatients - stats.completedPatients), color: '#0ea5e9' }
  ];

  const estimatedTodayRevenue = stats.todayPatients * 500; // Rs 500 avg fee
  const estimatedMonthlyRevenue = (stats.totalPatients + 200) * 500;

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-card p-6 sm:p-8 rounded-3xl border border-white/80 dark:border-sky-500/20 shadow-2xl">
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full text-xs font-black bg-gradient-to-r from-sky-500 to-indigo-500 text-white shadow-md shadow-sky-500/20">
              Doctor Admin Suite
            </span>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {doctorName}
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Clinical Analytics & Operational Dashboard
          </h2>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Insights on patient volume trends, disease distribution, and estimated clinic consultation revenue.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-2.5 text-xs font-black bg-white/80 dark:bg-slate-900/80 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-md backdrop-blur-md shrink-0">
          <Stethoscope className="w-4 h-4 text-sky-500" />
          <span className="text-slate-900 dark:text-white">General OPD Efficiency: <span className="text-emerald-500">94%</span></span>
        </div>
      </div>

      {/* 4 Financial & OPD Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Today's Estimated Revenue */}
        <div className="p-6 rounded-3xl glass-card transition-all border border-white/80 dark:border-slate-800 shadow-xl hover:shadow-2xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Today's Est. Revenue</span>
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center font-black text-lg border border-emerald-400/30">
              ₹
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl sm:text-3xl font-black font-mono text-slate-900 dark:text-white tracking-tight">
              ₹{estimatedTodayRevenue.toLocaleString('en-IN')}
            </span>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 block mt-1.5 font-bold flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" /> Based on ₹500/OPD Consultation
            </span>
          </div>
        </div>

        {/* Monthly Est Revenue */}
        <div className="p-6 rounded-3xl glass-card transition-all border border-white/80 dark:border-slate-800 shadow-xl hover:shadow-2xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Monthly Est. Revenue</span>
            <div className="w-10 h-10 rounded-2xl bg-sky-500/15 text-sky-500 flex items-center justify-center font-black text-lg border border-sky-400/30">
              ₹
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl sm:text-3xl font-black font-mono text-slate-900 dark:text-white tracking-tight">
              ₹{estimatedMonthlyRevenue.toLocaleString('en-IN')}
            </span>
            <span className="text-[11px] text-sky-600 dark:text-sky-400 block mt-1.5 font-bold">
              +14.2% Growth vs Last Month
            </span>
          </div>
        </div>

        {/* Avg Consultation Time */}
        <div className="p-6 rounded-3xl glass-card transition-all border border-white/80 dark:border-slate-800 shadow-xl hover:shadow-2xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Avg Consultation Time</span>
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-500 flex items-center justify-center border border-amber-400/30">
              <Activity className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl sm:text-3xl font-black font-mono text-slate-900 dark:text-white tracking-tight">
              11.5 Mins
            </span>
            <span className="text-[11px] text-amber-600 dark:text-amber-400 block mt-1.5 font-bold">
              Optimal Patient Care Pace
            </span>
          </div>
        </div>

        {/* Total Patients Reached */}
        <div className="p-6 rounded-3xl glass-card transition-all border border-white/80 dark:border-slate-800 shadow-xl hover:shadow-2xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Total Registered OPD</span>
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/15 text-indigo-500 flex items-center justify-center border border-indigo-400/30">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl sm:text-3xl font-black font-mono text-slate-900 dark:text-white tracking-tight">
              {stats.totalPatients} Patients
            </span>
            <span className="text-[11px] text-indigo-600 dark:text-indigo-400 block mt-1.5 font-bold">
              100% Digitized Records
            </span>
          </div>
        </div>

      </div>

      {/* Charts Row 1: Monthly Trend Area & Disease Breakdown Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Monthly Patient Growth Chart */}
        <div className="p-6 sm:p-8 rounded-3xl glass-card border border-white/80 dark:border-slate-800 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-sky-500" />
                Monthly Patient Registration Growth
              </h3>
              <p className="text-[11px] font-medium text-slate-400 mt-0.5">Total OPD visits over recent months</p>
            </div>
            <span className="text-xs font-black text-sky-600 dark:text-sky-300 bg-sky-500/15 border border-sky-400/30 px-3 py-1 rounded-full shadow-xs">
              2026 Trend
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPatients" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.5}/>
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#33415522" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} fontWeight="bold" />
                <YAxis stroke="#94a3b8" fontSize={11} fontWeight="bold" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #0ea5e955',
                    borderRadius: '16px',
                    color: '#fff',
                    fontSize: '12px',
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)'
                  }}
                />
                <Area type="monotone" dataKey="patients" stroke="#0ea5e9" strokeWidth={3} fillOpacity={1} fill="url(#colorPatients)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Disease Statistics Pie & Bar */}
        <div className="p-6 sm:p-8 rounded-3xl glass-card border border-white/80 dark:border-slate-800 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <PieChartIcon className="w-4 h-4 text-teal-500" />
                Disease & Medical Condition Statistics
              </h3>
              <p className="text-[11px] font-medium text-slate-400 mt-0.5">Distribution of registered complaints</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={diseaseData.length > 0 ? diseaseData : [{ name: 'General', count: 1 }]} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#33415522" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} fontWeight="bold" />
                <YAxis stroke="#94a3b8" fontSize={11} fontWeight="bold" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #14b8a655',
                    borderRadius: '16px',
                    color: '#fff',
                    fontSize: '12px',
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)'
                  }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {diseaseData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Recent Activity List */}
      <div className="p-6 sm:p-8 rounded-3xl glass-card border border-white/80 dark:border-slate-800 shadow-2xl">
        <h3 className="text-base font-black text-slate-900 dark:text-white mb-4">
          Recent Registered Patients Log
        </h3>

        <div className="space-y-2.5">
          {patients.slice(0, 5).map((p) => (
            <div
              key={p.id}
              className="p-4 rounded-2xl bg-white/60 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-xs shadow-2xs hover:border-sky-500/30 transition-all"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono font-black text-sky-500 bg-sky-500/15 px-3 py-1 rounded-xl border border-sky-400/30 text-xs">
                  {p.tokenNumber}
                </span>
                <div>
                  <span className="font-black text-slate-900 dark:text-white block tracking-tight text-sm">{p.patientName}</span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">{p.disease} • {p.age} Yrs</span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[11px] font-mono font-bold text-slate-400 block">{p.visitDate}</span>
                <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full inline-block mt-0.5 ${
                  p.status === 'COMPLETED' ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-400/30' : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-400/30'
                }`}>
                  {p.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
