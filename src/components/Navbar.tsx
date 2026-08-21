import React, { useState } from 'react';
import { User } from '../types';
import { motion } from 'motion/react';
import { 
  Stethoscope, 
  Users, 
  UserPlus, 
  BarChart3, 
  MessageSquare, 
  Sun, 
  Moon, 
  LogOut, 
  ShieldCheck, 
  CheckCircle2,
  Sparkles,
  Share2,
  Check,
  Lock,
  Unlock
} from 'lucide-react';

interface NavbarProps {
  currentUser: User | null;
  activeTab: 'doctor' | 'registration' | 'patients' | 'analytics' | 'whatsapp';
  setActiveTab: (tab: 'doctor' | 'registration' | 'patients' | 'analytics' | 'whatsapp') => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  todayCount: number;
  isUnlocked?: boolean;
  onLockApp?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  activeTab,
  setActiveTab,
  onOpenAuth,
  onLogout,
  darkMode,
  setDarkMode,
  todayCount,
  isUnlocked = false,
  onLockApp
}) => {
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyWebsiteLink = () => {
    const liveUrl = 'https://ais-pre-ajmscbgqdho6n66pmn7awl-250315177984.asia-southeast1.run.app';
    const currentUrl = typeof window !== 'undefined' && window.location.href ? window.location.href : liveUrl;
    navigator.clipboard.writeText(currentUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-nav transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Brand Logo */}
          <motion.div 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-3 cursor-pointer group" 
            onClick={() => setActiveTab('registration')}
          >
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-sky-500 via-teal-400 to-indigo-500 p-0.5 shadow-lg shadow-sky-500/20 group-hover:shadow-sky-500/40 transition-all duration-300 flex items-center justify-center">
              <div className="w-full h-full bg-white/95 dark:bg-slate-900/95 rounded-[14px] flex items-center justify-center backdrop-blur-md">
                <Stethoscope className="w-5 h-5 text-sky-500 group-hover:rotate-12 transition-transform duration-300" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-xl tracking-tight text-slate-900 dark:text-white font-sans">
                  Divya <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-500 to-teal-400">Shala</span>
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 backdrop-blur-md shadow-2xs">
                  <Sparkles className="w-3 h-3 text-emerald-500 animate-pulse" /> Dr. Punam Singh
                </span>
              </div>
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 leading-none tracking-wide">
                Digital Clinic & Patient Care
              </p>
            </div>
          </motion.div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1.5 bg-white/50 dark:bg-slate-900/60 p-1.5 rounded-2xl border border-white/70 dark:border-slate-800 backdrop-blur-xl shadow-lg shadow-sky-500/5">
            
            {/* Registration View Tab (Unlocked Reception Desk) */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveTab('registration')}
              className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                activeTab === 'registration'
                  ? 'bg-gradient-to-r from-teal-500 to-emerald-500 text-white shadow-md shadow-teal-500/25 border border-white/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/40 dark:hover:bg-slate-800/40'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>Registration Desk</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-400/20 text-emerald-300 font-extrabold border border-emerald-400/30">
                🔓
              </span>
            </motion.button>

            {/* Doctor View Tab (Protected) */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveTab('doctor')}
              className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                activeTab === 'doctor'
                  ? 'bg-gradient-to-r from-sky-500 to-indigo-500 text-white shadow-md shadow-sky-500/25 border border-white/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/40 dark:hover:bg-slate-800/40'
              }`}
            >
              <Stethoscope className="w-4 h-4" />
              <span>Doctor View</span>
              {!isUnlocked ? (
                <Lock className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
              ) : (
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              )}
            </motion.button>

            {/* Patient Register Directory (Protected) */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveTab('patients')}
              className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                activeTab === 'patients'
                  ? 'bg-gradient-to-r from-sky-600 to-teal-500 text-white shadow-md shadow-sky-500/25 border border-white/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/40 dark:hover:bg-slate-800/40'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>All Patients</span>
              {!isUnlocked && <Lock className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />}
              {todayCount > 0 && (
                <span className="px-2 py-0.5 text-[10px] font-black rounded-full bg-sky-100 dark:bg-sky-950/90 text-sky-600 dark:text-sky-300 border border-sky-400/30">
                  {todayCount}
                </span>
              )}
            </motion.button>

            {/* Analytics Tab (Protected) */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveTab('analytics')}
              className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                activeTab === 'analytics'
                  ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md shadow-indigo-500/25 border border-white/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/40 dark:hover:bg-slate-800/40'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Analytics</span>
              {!isUnlocked && <Lock className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />}
            </motion.button>

            {/* WhatsApp Tab (Protected) */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveTab('whatsapp')}
              className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                activeTab === 'whatsapp'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/25 border border-white/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/40 dark:hover:bg-slate-800/40'
              }`}
            >
              <MessageSquare className="w-4 h-4 text-emerald-400" />
              <span>WhatsApp API</span>
              {!isUnlocked && <Lock className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />}
            </motion.button>
          </nav>

          {/* Right Utilities */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Security Lock / Unlock Badge */}
            {isUnlocked ? (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={onLockApp}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25 border border-emerald-500/30 text-xs font-black transition-all cursor-pointer shadow-2xs"
                title="Click to re-lock protected tabs"
              >
                <Unlock className="w-3.5 h-3.5 text-emerald-500" />
                <span>Unlocked</span>
              </motion.button>
            ) : (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setActiveTab('doctor')}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 hover:bg-amber-500/25 border border-amber-500/30 text-xs font-black transition-all cursor-pointer shadow-2xs"
                title="Doctor & Admin views are locked with password Ashu@2005"
              >
                <Lock className="w-3.5 h-3.5 text-amber-500" />
                <span>Protected</span>
              </motion.button>
            )}

            {/* Share / Copy Website Link Button */}
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleCopyWebsiteLink}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer ${
                copiedLink
                  ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30'
                  : 'bg-sky-500/10 text-sky-600 dark:text-sky-300 hover:bg-sky-500/20 border border-sky-400/30'
              }`}
              title="Copy Live Working Website Link"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Link Copied!' : 'Copy Link'}</span>
            </motion.button>

            {/* Interactive Segmented Light / Dark Mode Toggle */}
            <div className="flex items-center p-0.5 rounded-xl bg-slate-200/80 dark:bg-slate-900/90 border border-slate-300/60 dark:border-slate-800 shadow-inner">
              <button
                onClick={() => setDarkMode(false)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                  !darkMode
                    ? 'bg-white text-sky-950 shadow-md border border-slate-200'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
                title="Light Mode Active - Click to select Light Theme"
              >
                <Sun className={`w-3.5 h-3.5 ${!darkMode ? 'text-amber-500' : 'text-slate-400'}`} />
                <span className="hidden sm:inline">Light</span>
              </button>
              <button
                onClick={() => setDarkMode(true)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                  darkMode
                    ? 'bg-slate-950 text-sky-300 shadow-md border border-sky-500/40'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
                title="Dark Mode Active - Click to select Dark Theme"
              >
                <Moon className={`w-3.5 h-3.5 ${darkMode ? 'text-sky-300 fill-sky-300/20' : 'text-slate-400'}`} />
                <span className="hidden sm:inline">Dark</span>
              </button>
            </div>

            {/* Current User Profile / Login */}
            {currentUser ? (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <img
                    src={currentUser.avatar || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&auto=format&fit=crop&q=80'}
                    alt={currentUser.name}
                    className="w-8 h-8 rounded-full object-cover border-2 border-sky-400/40 shadow-xs"
                  />
                  <div className="hidden lg:block text-left">
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-black text-slate-900 dark:text-white leading-tight">
                        {currentUser.name}
                      </span>
                      {currentUser.isVerified && (
                        <span title="Verified Account" className="inline-flex">
                          <CheckCircle2 className="w-3.5 h-3.5 text-sky-500" />
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 block font-mono uppercase">
                      {currentUser.role === 'ADMIN' ? 'Admin / Doctor' : 'Receptionist'}
                    </span>
                  </div>
                </div>

                <button
                  onClick={onLogout}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors ml-1 cursor-pointer"
                  title="Logout Session"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-sky-500 to-teal-500 text-white shadow-md shadow-sky-500/20 hover:opacity-90 transition-opacity cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation Bar */}
      <div className="md:hidden flex items-center justify-around border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl py-2 px-2 text-xs">
        <button
          onClick={() => setActiveTab('registration')}
          className={`flex flex-col items-center gap-0.5 p-1 ${
            activeTab === 'registration' ? 'text-teal-500 font-black' : 'text-slate-500'
          }`}
        >
          <UserPlus className="w-4 h-4" />
          <span>Register</span>
        </button>
        <button
          onClick={() => setActiveTab('doctor')}
          className={`flex flex-col items-center gap-0.5 p-1 relative ${
            activeTab === 'doctor' ? 'text-sky-500 font-black' : 'text-slate-500'
          }`}
        >
          <div className="relative">
            <Stethoscope className="w-4 h-4" />
            {!isUnlocked && <Lock className="w-2.5 h-2.5 text-amber-500 absolute -top-1 -right-2" />}
          </div>
          <span>Doctor</span>
        </button>
        <button
          onClick={() => setActiveTab('patients')}
          className={`flex flex-col items-center gap-0.5 p-1 relative ${
            activeTab === 'patients' ? 'text-sky-500 font-black' : 'text-slate-500'
          }`}
        >
          <div className="relative">
            <Users className="w-4 h-4" />
            {!isUnlocked && <Lock className="w-2.5 h-2.5 text-amber-500 absolute -top-1 -right-2" />}
          </div>
          <span>Patients</span>
        </button>
        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex flex-col items-center gap-0.5 p-1 relative ${
            activeTab === 'analytics' ? 'text-indigo-500 font-black' : 'text-slate-500'
          }`}
        >
          <div className="relative">
            <BarChart3 className="w-4 h-4" />
            {!isUnlocked && <Lock className="w-2.5 h-2.5 text-amber-500 absolute -top-1 -right-2" />}
          </div>
          <span>Analytics</span>
        </button>
        <button
          onClick={() => setActiveTab('whatsapp')}
          className={`flex flex-col items-center gap-0.5 p-1 relative ${
            activeTab === 'whatsapp' ? 'text-emerald-500 font-black' : 'text-slate-500'
          }`}
        >
          <div className="relative">
            <MessageSquare className="w-4 h-4" />
            {!isUnlocked && <Lock className="w-2.5 h-2.5 text-amber-500 absolute -top-1 -right-2" />}
          </div>
          <span>WhatsApp</span>
        </button>
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="flex flex-col items-center gap-0.5 p-1 text-slate-500 dark:text-slate-400"
          title="Toggle Theme"
        >
          {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          <span className="text-[10px]">{darkMode ? 'Light' : 'Dark'}</span>
        </button>
      </div>
    </header>
  );
};


