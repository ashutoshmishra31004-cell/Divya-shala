import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { DEFAULT_DOCTOR, DEFAULT_RECEPTIONIST } from '../lib/storage';
import { 
  ShieldCheck, 
  Stethoscope, 
  Mail, 
  Lock, 
  User as UserIcon, 
  CheckCircle2, 
  ArrowRight, 
  KeyRound, 
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLoginSuccess }) => {
  const [mode, setMode] = useState<'LOGIN' | 'SIGNUP' | 'FORGOT' | 'VERIFY'>('LOGIN');
  const [role, setRole] = useState<UserRole>('ADMIN');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [unverifiedUser, setUnverifiedUser] = useState<User | null>(null);

  if (!isOpen) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');

    if (!email || !password) {
      setError('Please provide both email and password.');
      return;
    }

    // Match quick logins or construct user
    if (email.toLowerCase().includes('punam') || role === 'ADMIN') {
      const docUser: User = {
        ...DEFAULT_DOCTOR,
        email: email || DEFAULT_DOCTOR.email
      };
      onLoginSuccess(docUser);
      onClose();
    } else {
      const recUser: User = {
        ...DEFAULT_RECEPTIONIST,
        email: email || DEFAULT_RECEPTIONIST.email
      };
      onLoginSuccess(recUser);
      onClose();
    }
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !password) {
      setError('Please fill in all mandatory fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    // Move to Email Verification phase
    const newUser: User = {
      id: `usr_${Date.now()}`,
      email,
      name,
      role,
      isVerified: false,
      avatar: role === 'ADMIN' ? DEFAULT_DOCTOR.avatar : DEFAULT_RECEPTIONIST.avatar
    };

    setUnverifiedUser(newUser);
    setMode('VERIFY');
    setInfoMsg(`A 6-digit verification code was sent to ${email}. (Demo Code: 123456)`);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.trim() === '123456' || otpCode.length >= 4) {
      if (unverifiedUser) {
        const verified = { ...unverifiedUser, isVerified: true };
        onLoginSuccess(verified);
        onClose();
      }
    } else {
      setError('Invalid verification code. Please enter 123456 to verify.');
    }
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your registered email address.');
      return;
    }
    setInfoMsg(`Password reset instructions have been sent to ${email}.`);
  };

  const handleQuickDemoDoctor = () => {
    onLoginSuccess(DEFAULT_DOCTOR);
    onClose();
  };

  const handleQuickDemoReception = () => {
    onLoginSuccess(DEFAULT_RECEPTIONIST);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-md glass-card rounded-3xl shadow-2xl overflow-hidden"
      >
        {/* Header Header Banner */}
        <div className="bg-gradient-to-r from-sky-500 to-teal-500 p-6 text-white text-center relative">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-white/10 backdrop-blur-md p-1 border border-white/20 flex items-center justify-center mb-3">
            <Stethoscope className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Divya Shala</h2>
          <p className="text-xs text-sky-100 mt-1">
            Dr. Punam Singh • Healthcare Management Portal
          </p>
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {infoMsg && (
            <div className="mb-4 p-3 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900 text-sky-600 dark:text-sky-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-sky-500" />
              <span>{infoMsg}</span>
            </div>
          )}

          {/* Quick Demo Accounts Helper */}
          {mode === 'LOGIN' && (
            <div className="mb-5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-2 uppercase tracking-wider">
                ⚡ Quick 1-Click Access
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleQuickDemoDoctor}
                  className="flex items-center justify-center gap-1.5 p-2 rounded-xl bg-sky-50 dark:bg-sky-950/50 hover:bg-sky-100 text-sky-700 dark:text-sky-300 text-xs font-semibold transition-colors border border-sky-200/60 dark:border-sky-800"
                >
                  <Sparkles className="w-3.5 h-3.5 text-sky-500" />
                  Dr. Punam Singh
                </button>
                <button
                  type="button"
                  onClick={handleQuickDemoReception}
                  className="flex items-center justify-center gap-1.5 p-2 rounded-xl bg-teal-50 dark:bg-teal-950/50 hover:bg-teal-100 text-teal-700 dark:text-teal-300 text-xs font-semibold transition-colors border border-teal-200/60 dark:border-teal-800"
                >
                  <UserIcon className="w-3.5 h-3.5 text-teal-500" />
                  Receptionist
                </button>
              </div>
            </div>
          )}

          {/* LOGIN FORM */}
          {mode === 'LOGIN' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              {/* Role Picker */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl mb-4">
                <button
                  type="button"
                  onClick={() => { setRole('ADMIN'); setEmail(DEFAULT_DOCTOR.email); }}
                  className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    role === 'ADMIN'
                      ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  Doctor (Admin)
                </button>
                <button
                  type="button"
                  onClick={() => { setRole('RECEPTIONIST'); setEmail(DEFAULT_RECEPTIONIST.email); }}
                  className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    role === 'RECEPTIONIST'
                      ? 'bg-white dark:bg-slate-900 text-teal-600 dark:text-teal-400 shadow-sm'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  Receptionist
                </button>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="doctor@divyashala.med"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-sky-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-sky-500 outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 cursor-pointer text-slate-600 dark:text-slate-400">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded text-sky-500 focus:ring-sky-500"
                  />
                  <span>Remember Me</span>
                </label>
                <button
                  type="button"
                  onClick={() => setMode('FORGOT')}
                  className="text-sky-600 dark:text-sky-400 font-semibold hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-teal-500 text-white font-semibold text-xs shadow-lg shadow-sky-500/20 hover:opacity-95 transition-opacity flex items-center justify-center gap-2"
              >
                Sign In to Dashboard
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="text-center pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-xs text-slate-500">Need a new account? </span>
                <button
                  type="button"
                  onClick={() => setMode('SIGNUP')}
                  className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline"
                >
                  Register Staff Member
                </button>
              </div>
            </form>
          )}

          {/* SIGNUP FORM */}
          {mode === 'SIGNUP' && (
            <form onSubmit={handleSignupSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Dr. Punam Singh / Anjali Sharma"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-sky-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="user@divyashala.med"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-sky-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-sky-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Select Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs outline-none"
                >
                  <option value="ADMIN">Admin (Doctor - Dr. Punam Singh)</option>
                  <option value="RECEPTIONIST">Receptionist Staff</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-teal-500 text-white font-semibold text-xs shadow-lg shadow-sky-500/20 hover:opacity-95 transition-opacity"
              >
                Continue to Verification
              </button>

              <div className="text-center pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-xs text-slate-500">Already registered? </span>
                <button
                  type="button"
                  onClick={() => setMode('LOGIN')}
                  className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline"
                >
                  Sign In
                </button>
              </div>
            </form>
          )}

          {/* EMAIL VERIFICATION STEP */}
          {mode === 'VERIFY' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="text-center">
                <div className="w-12 h-12 mx-auto rounded-full bg-sky-100 dark:bg-sky-900/50 flex items-center justify-center text-sky-600 mb-2">
                  <KeyRound className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Verify Email Address</h3>
                <p className="text-xs text-slate-500 mt-1">Enter the 6-digit verification OTP sent to your email.</p>
              </div>

              <div>
                <input
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="Enter 123456"
                  className="w-full text-center tracking-[0.5em] font-mono text-lg py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold text-xs shadow-md shadow-emerald-500/20 hover:opacity-95 transition-opacity"
              >
                Verify & Launch Session
              </button>
            </form>
          )}

          {/* FORGOT PASSWORD FORM */}
          {mode === 'FORGOT' && (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Reset Account Password</h3>
              <p className="text-xs text-slate-500">Enter your email to receive a password reset link.</p>

              <div>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="doctor@divyashala.med"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-sky-500 text-white font-semibold text-xs shadow-md shadow-sky-500/20"
              >
                Send Recovery Instructions
              </button>

              <button
                type="button"
                onClick={() => setMode('LOGIN')}
                className="w-full text-center text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                Back to Sign In
              </button>
            </form>
          )}

        </div>
      </motion.div>
    </div>
  );
};
