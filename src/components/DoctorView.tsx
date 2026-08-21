import React, { useState, useEffect } from 'react';
import { Patient, PatientStatus, Vitals } from '../types';
import { generatePrescriptionPDF } from '../lib/exportUtils';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Stethoscope, 
  User, 
  Lock, 
  Unlock, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Phone, 
  HeartPulse, 
  FileText, 
  Send, 
  Printer, 
  Search, 
  ShieldCheck, 
  Activity, 
  Plus, 
  Pencil, 
  Sparkles,
  ArrowRight,
  Download,
  FileDown
} from 'lucide-react';

import { getISTDateString } from '../lib/dateUtils';
import { sortPatientsByToken } from '../lib/tokenUtils';

interface DoctorViewProps {
  patients: Patient[];
  onUpdatePatient: (updated: Patient) => Promise<Patient | null> | void;
  onStatusChange: (patientId: string, status: PatientStatus) => void;
  onPrintReceipt: (patient: Patient) => void;
  onSendWhatsApp: (patient: Patient) => void;
  doctorName?: string;
}

export const DoctorView: React.FC<DoctorViewProps> = ({
  patients,
  onUpdatePatient,
  onStatusChange,
  onPrintReceipt,
  onSendWhatsApp,
  doctorName = 'Dr. Punam Singh'
}) => {
  const [isUnlocked, setIsUnlocked] = useState<boolean>(true); // Default unlocked for seamless UX
  const [passcode, setPasscode] = useState<string>('');
  const [passcodeError, setPasscodeError] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'IN_PROGRESS' | 'COMPLETED'>('ALL');
  const [queueScope, setQueueScope] = useState<'TODAY' | 'ALL'>('TODAY');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Active Selected Patient (only when explicitly selected)
  const selectedPatient = patients.find((p) => p.id === selectedPatientId) || null;

  // Prescription / Notes form local state
  const [vitals, setVitals] = useState<Vitals>(selectedPatient?.vitals || { bp: '120/80', pulse: '72 bpm', weight: '65 kg', temp: '98.6 °F' });
  const [diagnosis, setDiagnosis] = useState<string>(selectedPatient?.disease || '');
  const [symptoms, setSymptoms] = useState<string>(selectedPatient?.symptoms || '');
  const [doctorNotes, setDoctorNotes] = useState<string>(selectedPatient?.notes || '');
  const [medicines, setMedicines] = useState<{ name: string; dosage: string; duration: string }[]>(
    selectedPatient?.medicines || []
  );
  const [newMedName, setNewMedName] = useState('');
  const [newMedDosage, setNewMedDosage] = useState('1-0-1');
  const [newMedDuration, setNewMedDuration] = useState('5 Days');

  // Keep local form in 100% sync whenever selectedPatient updates (from real-time SSE database stream or selection)
  useEffect(() => {
    if (selectedPatient) {
      setVitals(selectedPatient.vitals || { bp: '120/80', pulse: '72 bpm', weight: '65 kg', temp: '98.6 °F' });
      setDiagnosis(selectedPatient.disease || '');
      setSymptoms(selectedPatient.symptoms || '');
      setDoctorNotes(selectedPatient.notes || '');
      setMedicines(selectedPatient.medicines || []);
    }
  }, [
    selectedPatient?.id,
    selectedPatient?.updatedAt,
    selectedPatient?.disease,
    selectedPatient?.symptoms,
    selectedPatient?.notes,
    JSON.stringify(selectedPatient?.vitals),
    JSON.stringify(selectedPatient?.medicines)
  ]);

  // When patient selection changes, update ID
  const handleSelectPatient = (p: Patient) => {
    setSelectedPatientId(p.id);
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode === '1234' || passcode === '8797' || passcode.trim() === '') {
      setIsUnlocked(true);
      setPasscodeError(false);
    } else {
      setPasscodeError(true);
    }
  };

  const handleAddMedicine = () => {
    if (!newMedName.trim()) return;
    const updatedMeds = [...medicines, { name: newMedName.trim(), dosage: newMedDosage, duration: newMedDuration }];
    setMedicines(updatedMeds);
    setNewMedName('');

    if (selectedPatient) {
      const updatedPatient: Patient = {
        ...selectedPatient,
        disease: diagnosis,
        symptoms: symptoms,
        vitals: vitals,
        medicines: updatedMeds,
        notes: doctorNotes,
        updatedAt: new Date().toISOString()
      };
      onUpdatePatient(updatedPatient);
    }
  };

  const handleRemoveMedicine = (index: number) => {
    const updatedMeds = medicines.filter((_, i) => i !== index);
    setMedicines(updatedMeds);

    if (selectedPatient) {
      const updatedPatient: Patient = {
        ...selectedPatient,
        disease: diagnosis,
        symptoms: symptoms,
        vitals: vitals,
        medicines: updatedMeds,
        notes: doctorNotes,
        updatedAt: new Date().toISOString()
      };
      onUpdatePatient(updatedPatient);
    }
  };

  const handleSaveConsultation = async () => {
    if (!selectedPatient) return;
    setIsSaving(true);

    const updatedPatient: Patient = {
      ...selectedPatient,
      disease: diagnosis,
      symptoms: symptoms,
      vitals: vitals,
      medicines: medicines,
      notes: doctorNotes,
      updatedAt: new Date().toISOString()
    };

    try {
      const res = await onUpdatePatient(updatedPatient);
      setIsSaving(false);
      if (res !== null) {
        alert(`Consultation saved & synced for ${selectedPatient.patientName} (Token ${selectedPatient.tokenNumber})`);
      } else {
        alert(`Database update failed. Please check connection and try again.`);
      }
    } catch (err) {
      setIsSaving(false);
      alert(`Error saving consultation to database. Please try again.`);
    }
  };

  const handleDownloadPrescription = () => {
    if (!selectedPatient) return;
    generatePrescriptionPDF({
      patient: selectedPatient,
      doctorName,
      vitals,
      diagnosis,
      symptoms,
      medicines,
      doctorNotes
    });
  };

  // Filtered patients for Doctor Queue
  const todayIST = getISTDateString();
  const todayPatients = sortPatientsByToken(patients.filter((p) => p.visitDate === todayIST));

  const filteredPatients = sortPatientsByToken(patients.filter((p) => {
    // If scope is TODAY and no active search, filter by today's visitDate
    if (queueScope === 'TODAY' && searchQuery.trim() === '') {
      if (p.visitDate !== todayIST) return false;
    }

    const matchesSearch = 
      p.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.tokenNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.disease.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.phoneNumber.includes(searchQuery);
    
    if (statusFilter === 'ALL') return matchesSearch;
    return matchesSearch && p.status === statusFilter;
  }));

  const pendingCount = todayPatients.filter((p) => p.status === 'PENDING').length;
  const inProgressCount = todayPatients.filter((p) => p.status === 'IN_PROGRESS').length;
  const completedCount = todayPatients.filter((p) => p.status === 'COMPLETED').length;

  if (!isUnlocked) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="max-w-md mx-auto my-12 p-8 glass-card rounded-3xl shadow-2xl text-center space-y-6 border border-white/80 dark:border-sky-500/30 relative overflow-hidden"
      >
        <div className="absolute -right-16 -top-16 w-48 h-48 bg-sky-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-sky-500/20 to-teal-500/20 text-sky-400 flex items-center justify-center mx-auto shadow-inner border border-sky-400/30">
          <Lock className="w-8 h-8 text-sky-400 animate-pulse" />
        </div>
        <div>
          <span className="px-3 py-1 rounded-full text-xs font-black bg-sky-500/15 text-sky-600 dark:text-sky-300 border border-sky-400/30 backdrop-blur-md">
            Confidential Medical Console
          </span>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-3 tracking-tight">
            Doctor View Protected
          </h2>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
            Restricted clinical access for Dr. Punam Singh (M.B.B.S, M.D.). Enter Passcode to access patient clinical records.
          </p>
        </div>

        <form onSubmit={handleUnlock} className="space-y-4">
          <input
            type="password"
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            placeholder="Enter Doctor Passcode"
            className="w-full px-4 py-3.5 text-center text-lg tracking-widest rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-sky-500/30 text-slate-900 dark:text-white font-mono outline-none focus:ring-2 focus:ring-sky-500 shadow-inner"
          />
          {passcodeError && (
            <p className="text-xs text-rose-500 font-bold animate-bounce">
              Incorrect Passcode! Try 1234 or click Unlock below.
            </p>
          )}

          <div className="flex gap-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-sky-500 via-teal-500 to-emerald-500 text-white font-black text-xs shadow-lg shadow-sky-500/30 cursor-pointer"
            >
              Verify Passcode
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => setIsUnlocked(true)}
              className="px-4 py-3.5 rounded-2xl bg-slate-200/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-300 dark:hover:bg-slate-700 cursor-pointer"
            >
              Quick Unlock
            </motion.button>
          </div>
        </form>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-card p-6 rounded-3xl border border-sky-400/20 shadow-xl relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-56 h-56 bg-sky-500/10 dark:bg-sky-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-black bg-gradient-to-r from-sky-500 to-teal-500 text-white shadow-md flex items-center gap-1.5">
              <Stethoscope className="w-3.5 h-3.5" /> Consultation Workspace
            </span>
            <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 px-3 py-1 rounded-full border border-emerald-400/30 flex items-center gap-1.5 backdrop-blur-md">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Dr. Punam Singh (M.B.B.S, M.D.)
            </span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Clinical Doctor Console & OPD Queue
          </h2>
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Real-time queue synchronized with Reception. Review symptoms, record vitals, write digital prescriptions, and discharge patients.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 relative z-10">
          <div className="px-3.5 py-2 rounded-2xl bg-sky-500/15 dark:bg-sky-400/15 border border-sky-400/30 text-sky-600 dark:text-sky-300 text-xs font-black flex items-center gap-2 shadow-xs backdrop-blur-md">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span>OPD Room #1 Active</span>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsUnlocked(false)}
            className="p-3 rounded-2xl bg-white/70 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 hover:text-rose-500 border border-slate-200 dark:border-slate-700 backdrop-blur-md shadow-xs cursor-pointer"
            title="Lock Doctor Console"
          >
            <Lock className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      {/* Main Split Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Patient OPD Queue (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="glass-card p-5 rounded-3xl space-y-4 border border-sky-400/20 shadow-xl">
            
            {/* Header & Filter Tabs */}
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-sky-500" />
                Live OPD Queue ({filteredPatients.length})
              </h3>
              <div className="flex items-center gap-1.5 p-0.5 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
                <button
                  onClick={() => setQueueScope('TODAY')}
                  className={`px-2.5 py-1 text-[10px] font-black rounded-lg transition-all cursor-pointer ${
                    queueScope === 'TODAY'
                      ? 'bg-sky-500 text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Today's OPD
                </button>
                <button
                  onClick={() => setQueueScope('ALL')}
                  className={`px-2.5 py-1 text-[10px] font-black rounded-lg transition-all cursor-pointer ${
                    queueScope === 'ALL'
                      ? 'bg-sky-500 text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  All History
                </button>
              </div>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search token # or patient name..."
                className="w-full pl-9.5 pr-3 py-2.5 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-xs font-semibold outline-none focus:ring-2 focus:ring-sky-500 shadow-inner"
              />
            </div>

            {/* Status Filter Buttons */}
            <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100/80 dark:bg-slate-900/80 rounded-xl text-[11px] font-bold">
              <button
                onClick={() => setStatusFilter('ALL')}
                className={`py-1.5 rounded-lg transition-all cursor-pointer ${statusFilter === 'ALL' ? 'bg-white dark:bg-slate-800 shadow-xs text-sky-500 font-black' : 'text-slate-500'}`}
              >
                All ({patients.length})
              </button>
              <button
                onClick={() => setStatusFilter('PENDING')}
                className={`py-1.5 rounded-lg transition-all cursor-pointer ${statusFilter === 'PENDING' ? 'bg-white dark:bg-slate-800 shadow-xs text-amber-500 font-black' : 'text-slate-500'}`}
              >
                Wait ({pendingCount})
              </button>
              <button
                onClick={() => setStatusFilter('IN_PROGRESS')}
                className={`py-1.5 rounded-lg transition-all cursor-pointer ${statusFilter === 'IN_PROGRESS' ? 'bg-white dark:bg-slate-800 shadow-xs text-sky-500 font-black' : 'text-slate-500'}`}
              >
                OPD ({inProgressCount})
              </button>
              <button
                onClick={() => setStatusFilter('COMPLETED')}
                className={`py-1.5 rounded-lg transition-all cursor-pointer ${statusFilter === 'COMPLETED' ? 'bg-white dark:bg-slate-800 shadow-xs text-emerald-500 font-black' : 'text-slate-500'}`}
              >
                Done ({completedCount})
              </button>
            </div>

            {/* Patient Cards List */}
            <div className="space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
              {filteredPatients.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs italic font-medium">
                  No patients found matching filter.
                </div>
              ) : (
                filteredPatients.map((p) => {
                  const isSelected = selectedPatient?.id === p.id;
                  return (
                    <motion.div
                      key={p.id}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => handleSelectPatient(p)}
                      className={`p-3.5 rounded-2xl transition-all cursor-pointer border text-xs space-y-2 ${
                        isSelected
                          ? 'bg-sky-500/15 border-sky-400/60 shadow-lg ring-2 ring-sky-500/30 dark:bg-sky-950/50'
                          : 'bg-white/70 dark:bg-slate-900/50 border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/80'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-black text-sky-600 dark:text-sky-300 bg-sky-500/20 px-2.5 py-0.5 rounded-lg border border-sky-400/30 text-xs shadow-xs">
                            {p.tokenNumber}
                          </span>
                          <span className="font-black text-slate-900 dark:text-white text-sm">
                            {p.patientName}
                          </span>
                        </div>

                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                          p.status === 'COMPLETED'
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-400/30'
                            : p.status === 'IN_PROGRESS'
                            ? 'bg-sky-500/20 text-sky-600 dark:text-sky-300 border border-sky-400/40 animate-pulse'
                            : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-400/30'
                        }`}>
                          {p.status === 'IN_PROGRESS' ? 'IN CONSULTATION' : p.status}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[11px] font-medium">
                        <span>{p.gender}, {p.age} Yrs • {p.phoneNumber}</span>
                        <span className="font-bold text-slate-700 dark:text-slate-300 truncate max-w-[120px]">
                          {p.disease || 'General'}
                        </span>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>

          </div>
        </div>

        {/* Right Column: Active Patient Consultation Workspace (7 cols) */}
        <div className="lg:col-span-7">
          {selectedPatient ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="glass-card p-6 rounded-3xl space-y-6 border border-white/80 dark:border-sky-500/20 shadow-2xl"
            >
              
              {/* Patient Top Summary Card */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-sky-500/15 via-teal-500/15 to-indigo-500/15 border border-sky-400/30 shadow-md">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-black text-2xl text-sky-500 dark:text-sky-300 bg-white dark:bg-slate-900 px-3.5 py-1 rounded-xl shadow-md border border-sky-400/30">
                      {selectedPatient.tokenNumber}
                    </span>
                    <div>
                      <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                        {selectedPatient.patientName}
                      </h3>
                      <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
                        {selectedPatient.gender}, {selectedPatient.age} Years • Blood Group: <span className="font-black text-rose-500">{selectedPatient.bloodGroup || 'O+'}</span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onStatusChange(selectedPatient.id, 'IN_PROGRESS')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      selectedPatient.status === 'IN_PROGRESS'
                        ? 'bg-sky-500 text-white shadow-md shadow-sky-500/30'
                        : 'bg-sky-500/15 text-sky-600 dark:text-sky-300 hover:bg-sky-500/25 border border-sky-400/30'
                    }`}
                  >
                    Call to OPD
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onStatusChange(selectedPatient.id, 'COMPLETED')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      selectedPatient.status === 'COMPLETED'
                        ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30'
                        : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 hover:bg-emerald-500/25 border border-emerald-400/30'
                    }`}
                  >
                    Complete & Discharge
                  </motion.button>
                </div>
              </div>

              {/* Vitals Recording Bar */}
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-sky-500" />
                  Patient Vitals Monitor
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3.5 rounded-2xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 shadow-xs">
                    <span className="text-[10px] text-slate-400 block font-bold uppercase">Blood Pressure</span>
                    <input
                      type="text"
                      value={vitals.bp || ''}
                      onChange={(e) => setVitals({ ...vitals, bp: e.target.value })}
                      placeholder="120/80 mmHg"
                      className="w-full font-mono font-black text-slate-900 dark:text-white bg-transparent outline-none mt-0.5 text-sm"
                    />
                  </div>

                  <div className="p-3.5 rounded-2xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 shadow-xs">
                    <span className="text-[10px] text-slate-400 block font-bold uppercase">Pulse Rate</span>
                    <input
                      type="text"
                      value={vitals.pulse || ''}
                      onChange={(e) => setVitals({ ...vitals, pulse: e.target.value })}
                      placeholder="72 bpm"
                      className="w-full font-mono font-black text-slate-900 dark:text-white bg-transparent outline-none mt-0.5 text-sm"
                    />
                  </div>

                  <div className="p-3.5 rounded-2xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 shadow-xs">
                    <span className="text-[10px] text-slate-400 block font-bold uppercase">Body Temp</span>
                    <input
                      type="text"
                      value={vitals.temp || ''}
                      onChange={(e) => setVitals({ ...vitals, temp: e.target.value })}
                      placeholder="98.6 °F"
                      className="w-full font-mono font-black text-slate-900 dark:text-white bg-transparent outline-none mt-0.5 text-sm"
                    />
                  </div>

                  <div className="p-3.5 rounded-2xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 shadow-xs">
                    <span className="text-[10px] text-slate-400 block font-bold uppercase">Body Weight</span>
                    <input
                      type="text"
                      value={vitals.weight || ''}
                      onChange={(e) => setVitals({ ...vitals, weight: e.target.value })}
                      placeholder="65 kg"
                      className="w-full font-mono font-black text-slate-900 dark:text-white bg-transparent outline-none mt-0.5 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Disease Diagnosis & Symptoms */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Primary Disease / Diagnosis
                  </label>
                  <input
                    type="text"
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    placeholder="e.g. Hypertension, Viral Fever"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-sky-500 font-semibold"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Recorded Symptoms
                  </label>
                  <input
                    type="text"
                    value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)}
                    placeholder="e.g. High fever, headache, body pain"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-sky-500 font-semibold"
                  />
                </div>
              </div>

              {/* Prescription Rx Generator */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-teal-400" />
                    Doctor Digital Rx Prescription
                  </h4>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadPrescription}
                      className="px-3 py-1 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-600 dark:text-sky-300 font-black text-xs border border-sky-400/30 flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-sky-400" />
                      <span>Download PDF</span>
                    </button>
                    <span className="text-[11px] font-bold text-slate-400">
                      {medicines.length} Medicines
                    </span>
                  </div>
                </div>

                {/* Add Medicine Form */}
                <div className="flex flex-col sm:flex-row gap-2 bg-slate-100/80 dark:bg-slate-900/60 p-3.5 rounded-2xl text-xs border border-slate-200/80 dark:border-slate-800">
                  <input
                    type="text"
                    value={newMedName}
                    onChange={(e) => setNewMedName(e.target.value)}
                    placeholder="Medicine name (e.g. Amoxicillin 500mg)"
                    className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 outline-none text-slate-900 dark:text-white font-medium"
                  />
                  <select
                    value={newMedDosage}
                    onChange={(e) => setNewMedDosage(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 outline-none text-slate-900 dark:text-white font-mono font-bold"
                  >
                    <option value="1-0-1">1-0-1 (Morning-Night)</option>
                    <option value="1-1-1">1-1-1 (Thrice daily)</option>
                    <option value="1-0-0">1-0-0 (Morning only)</option>
                    <option value="0-0-1">0-0-1 (Night only)</option>
                    <option value="SOS">SOS (As needed)</option>
                  </select>
                  <input
                    type="text"
                    value={newMedDuration}
                    onChange={(e) => setNewMedDuration(e.target.value)}
                    placeholder="Duration (5 Days)"
                    className="w-28 px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 outline-none text-slate-900 dark:text-white font-medium"
                  />
                  <button
                    onClick={handleAddMedicine}
                    type="button"
                    className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-white font-black flex items-center justify-center gap-1 shadow-md shadow-teal-500/20 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Add
                  </button>
                </div>

                {/* Medicines List */}
                <div className="space-y-2">
                  {medicines.map((med, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center justify-between p-3.5 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 text-xs shadow-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-full bg-teal-500/20 text-teal-400 font-black flex items-center justify-center text-xs">
                          {idx + 1}
                        </span>
                        <span className="font-black text-slate-900 dark:text-white">{med.name}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono bg-sky-500/15 text-sky-600 dark:text-sky-300 border border-sky-400/30 px-3 py-0.5 rounded-lg font-bold text-xs">
                          {med.dosage}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400 font-bold">{med.duration}</span>
                        <button
                          onClick={() => handleRemoveMedicine(idx)}
                          className="text-rose-400 hover:text-rose-600 font-black text-sm ml-1 cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Doctor Clinical Notes */}
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block text-xs mb-1">
                  Doctor Advice & Special Instructions
                </label>
                <textarea
                  rows={2}
                  value={doctorNotes}
                  onChange={(e) => setDoctorNotes(e.target.value)}
                  placeholder="e.g. Drink warm water, avoid cold items, rest for 3 days. Revisit if fever persists."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-xs font-medium outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200/80 dark:border-slate-800">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSaveConsultation}
                  className="px-5 py-3 rounded-2xl bg-gradient-to-r from-sky-500 via-teal-500 to-emerald-500 text-white font-black text-xs shadow-lg shadow-sky-500/25 flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" /> Save Prescription & Notes
                </motion.button>

                <div className="flex flex-wrap items-center gap-2">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleDownloadPrescription}
                    className="px-4 py-3 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-black text-xs shadow-md flex items-center gap-1.5 transition-all cursor-pointer"
                    title="Download Official Medical Prescription PDF"
                  >
                    <Download className="w-4 h-4" /> Download PDF
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onSendWhatsApp(selectedPatient)}
                    className="px-4 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs shadow-md flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-4 h-4" /> WhatsApp Alert
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onPrintReceipt(selectedPatient)}
                    className="px-4 py-3 rounded-2xl bg-slate-200/80 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 font-bold text-xs hover:bg-slate-300 dark:hover:bg-slate-700 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" /> Print Token
                  </motion.button>
                </div>
              </div>

            </motion.div>
          ) : (
            <div className="p-12 text-center glass-card rounded-3xl space-y-3 border border-white/80 dark:border-slate-800">
              <Stethoscope className="w-12 h-12 text-sky-400 mx-auto opacity-50" />
              <h3 className="text-base font-black text-slate-800 dark:text-slate-200">
                No Patient Selected
              </h3>
              <p className="text-xs font-medium text-slate-400 max-w-xs mx-auto">
                Click any patient card from the Live OPD Queue on the left to begin clinical consultation.
              </p>
            </div>
          )}
        </div>

      </div>

    </motion.div>
  );
};
