import React, { useState, useEffect } from 'react';
import { Patient, Vitals } from '../types';
import { generatePrescriptionPDF } from '../lib/exportUtils';
import { getISTDateString } from '../lib/dateUtils';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  User, 
  Phone, 
  MapPin, 
  Heart, 
  Activity, 
  FileText, 
  Calendar, 
  Stethoscope, 
  Plus, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Download,
  Sparkles
} from 'lucide-react';

interface PatientDetailModalProps {
  patient: Patient | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdatePatient: (updated: Patient) => void;
}

export const PatientDetailModal: React.FC<PatientDetailModalProps> = ({
  patient,
  isOpen,
  onClose,
  onUpdatePatient
}) => {
  const [bp, setBp] = useState(patient?.vitals?.bp || '120/80');
  const [pulse, setPulse] = useState(patient?.vitals?.pulse || '76 bpm');
  const [weight, setWeight] = useState(patient?.vitals?.weight || '68 kg');
  const [temp, setTemp] = useState(patient?.vitals?.temp || '98.6 °F');
  const [doctorNotes, setDoctorNotes] = useState(patient?.notes || '');
  const [newDiagnosis, setNewDiagnosis] = useState('');
  const [newPrescription, setNewPrescription] = useState('');

  useEffect(() => {
    if (patient) {
      setBp(patient.vitals?.bp || '120/80');
      setPulse(patient.vitals?.pulse || '76 bpm');
      setWeight(patient.vitals?.weight || '68 kg');
      setTemp(patient.vitals?.temp || '98.6 °F');
      setDoctorNotes(patient.notes || '');
    }
  }, [patient?.id, patient?.updatedAt, JSON.stringify(patient?.vitals), patient?.notes]);

  if (!isOpen || !patient) return null;

  const handleSaveNotesAndVitals = () => {
    const updated: Patient = {
      ...patient,
      vitals: { bp, pulse, weight, temp },
      notes: doctorNotes,
      updatedAt: new Date().toISOString()
    };
    onUpdatePatient(updated);
  };

  const handleAddHistoryItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDiagnosis || !newPrescription) return;

    const historyItem = {
      id: `hist_${Date.now()}`,
      date: getISTDateString(),
      diagnosis: newDiagnosis,
      prescription: newPrescription,
      doctor: 'Dr. Punam Singh'
    };

    const currentHistory = patient.history || [];
    const updated: Patient = {
      ...patient,
      history: [historyItem, ...currentHistory],
      updatedAt: new Date().toISOString()
    };

    onUpdatePatient(updated);
    setNewDiagnosis('');
    setNewPrescription('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-3xl glass-card rounded-3xl shadow-2xl overflow-hidden my-8 border border-white/80 dark:border-slate-800"
      >
        
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-sky-500 via-teal-500 to-indigo-500 p-6 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-inner">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-black tracking-tight">{patient.patientName}</span>
                <span className="px-3 py-0.5 rounded-full text-xs font-mono font-black bg-white/20 backdrop-blur-sm border border-white/30">
                  {patient.tokenNumber}
                </span>
              </div>
              <p className="text-xs text-sky-100 font-medium mt-0.5">
                {patient.age} Yrs • {patient.gender} • Blood Group {patient.bloodGroup}
              </p>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </motion.button>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 space-y-6">
          
          {/* Section 1: Contact & Registration Info */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="bg-white/70 dark:bg-slate-800/70 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-xs">
              <span className="text-slate-400 font-bold block mb-0.5">Contact Phone</span>
              <span className="text-sm font-black font-mono text-slate-900 dark:text-white flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-sky-500" />
                +91 {patient.phoneNumber}
              </span>
            </div>

            <div className="bg-white/70 dark:bg-slate-800/70 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-xs">
              <span className="text-slate-400 font-bold block mb-0.5">Primary Disease</span>
              <span className="text-sm font-black text-slate-900 dark:text-white">
                {patient.disease}
              </span>
            </div>

            <div className="bg-white/70 dark:bg-slate-800/70 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-xs">
              <span className="text-slate-400 font-bold block mb-0.5">Attending Doctor</span>
              <span className="text-sm font-black text-slate-900 dark:text-white">
                {patient.doctorName || 'Dr. Punam Singh'}
              </span>
            </div>
          </div>

          {/* Section 2: Vitals Monitor */}
          <div>
            <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Activity className="w-4 h-4 text-sky-500" />
              Vital Signs Monitor
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-2xl bg-sky-500/10 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/80 shadow-xs">
                <span className="text-[10px] text-sky-600 dark:text-sky-300 font-black block uppercase tracking-wide">Blood Pressure</span>
                <input
                  type="text"
                  value={bp}
                  onChange={(e) => setBp(e.target.value)}
                  className="w-full text-base font-black font-mono text-slate-900 dark:text-white bg-transparent outline-none mt-1"
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-rose-500/10 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/80 shadow-xs">
                <span className="text-[10px] text-rose-600 dark:text-rose-300 font-black block uppercase tracking-wide">Pulse Rate</span>
                <input
                  type="text"
                  value={pulse}
                  onChange={(e) => setPulse(e.target.value)}
                  className="w-full text-base font-black font-mono text-slate-900 dark:text-white bg-transparent outline-none mt-1"
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-teal-500/10 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800/80 shadow-xs">
                <span className="text-[10px] text-teal-600 dark:text-teal-300 font-black block uppercase tracking-wide">Body Weight</span>
                <input
                  type="text"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full text-base font-black font-mono text-slate-900 dark:text-white bg-transparent outline-none mt-1"
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-500/10 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 shadow-xs">
                <span className="text-[10px] text-amber-600 dark:text-amber-300 font-black block uppercase tracking-wide">Body Temp</span>
                <input
                  type="text"
                  value={temp}
                  onChange={(e) => setTemp(e.target.value)}
                  className="w-full text-base font-black font-mono text-slate-900 dark:text-white bg-transparent outline-none mt-1"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Doctor's Clinical Notes */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-500" />
                Dr. Punam Singh's Clinical Prescription Notes
              </h3>
              <div className="flex items-center gap-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={() => generatePrescriptionPDF({
                    patient,
                    vitals: { bp, pulse, weight, temp },
                    doctorNotes
                  })}
                  className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-md flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF Prescription</span>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSaveNotesAndVitals}
                  className="px-3 py-1.5 rounded-xl bg-sky-500 text-white font-bold text-xs hover:opacity-90 shadow-md cursor-pointer"
                >
                  Save Vitals & Notes
                </motion.button>
              </div>
            </div>

            <textarea
              rows={3}
              value={doctorNotes}
              onChange={(e) => setDoctorNotes(e.target.value)}
              placeholder="Enter prescription details, advice, lab test orders, or follow-up schedule..."
              className="w-full p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-slate-900 dark:text-white text-xs outline-none focus:ring-2 focus:ring-sky-500 font-medium shadow-xs"
            />
          </div>

          {/* Section 4: Prior Visit History Timeline */}
          <div>
            <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-500" />
              Patient Visit Timeline & Past Prescriptions
            </h3>

            {/* Add Visit Form */}
            <form onSubmit={handleAddHistoryItem} className="p-4 rounded-2xl bg-white/70 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 space-y-3 mb-4 shadow-xs">
              <span className="text-xs font-black text-slate-700 dark:text-slate-300 block">
                + Add Consultation Entry
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <input
                  type="text"
                  value={newDiagnosis}
                  onChange={(e) => setNewDiagnosis(e.target.value)}
                  placeholder="Diagnosis / Reason"
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold outline-none focus:ring-2 focus:ring-sky-500"
                />
                <input
                  type="text"
                  value={newPrescription}
                  onChange={(e) => setNewPrescription(e.target.value)}
                  placeholder="Prescription / Rx details"
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                className="px-4 py-2 rounded-xl bg-teal-500 text-white font-bold text-xs hover:opacity-90 shadow-xs cursor-pointer"
              >
                Log Entry
              </motion.button>
            </form>

            {/* Timeline items */}
            {(!patient.history || patient.history.length === 0) ? (
              <p className="text-xs text-slate-400 italic font-medium">No previous visit records logged.</p>
            ) : (
              <div className="space-y-3">
                {patient.history.map((h) => (
                  <div key={h.id} className="p-3.5 rounded-2xl bg-white/60 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 flex items-start gap-3 text-xs shadow-2xs">
                    <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 dark:text-white">{h.diagnosis}</span>
                        <span className="text-[10px] text-slate-400 font-mono font-semibold">{h.date}</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 mt-0.5 font-medium">
                        Rx: {h.prescription}
                      </p>
                      <span className="text-[10px] text-sky-600 dark:text-sky-400 block mt-1 font-bold">
                        Doctor: {h.doctor}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </motion.div>
    </div>
  );
};

