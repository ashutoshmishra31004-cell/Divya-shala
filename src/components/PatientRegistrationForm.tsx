import React, { useState, useEffect } from 'react';
import { Patient, BloodGroup, Gender } from '../types';
import { fetchNextTokenNumber } from '../lib/storage';
import { 
  UserPlus, 
  Stethoscope, 
  Phone, 
  Calendar, 
  MapPin, 
  Activity, 
  Heart, 
  FileText, 
  MessageSquare, 
  Sparkles, 
  User as UserIcon,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import confetti from 'canvas-confetti';

import { getISTDateString } from '../lib/dateUtils';

interface PatientRegistrationFormProps {
  onRegisterSuccess: (patient: Patient, sendWhatsApp: boolean) => void;
  onCancel?: () => void;
}

export const PatientRegistrationForm: React.FC<PatientRegistrationFormProps> = ({
  onRegisterSuccess,
  onCancel
}) => {
  const [tokenPreview, setTokenPreview] = useState<string>('A001');
  const [patientName, setPatientName] = useState('');
  const [age, setAge] = useState<number | ''>('');
  const [gender, setGender] = useState<Gender>('Male');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');
  const [disease, setDisease] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O+');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [visitDate, setVisitDate] = useState<string>(getISTDateString());
  const [doctorName] = useState<string>('Dr. Punam Singh');
  const [sendWhatsApp, setSendWhatsApp] = useState<boolean>(true);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    let active = true;
    const updateToken = () => {
      fetchNextTokenNumber().then((t) => {
        if (active && t) setTokenPreview(t);
      });
    };
    updateToken();
    const interval = setInterval(updateToken, 10000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const validateForm = () => {
    const errs: { [key: string]: string } = {};

    if (!patientName.trim()) {
      errs.patientName = 'Patient full name is required';
    }

    if (!age || Number(age) <= 0 || Number(age) > 120) {
      errs.age = 'Enter a valid age (1-120)';
    }

    if (!phoneNumber.trim() || phoneNumber.replace(/\D/g, '').length < 10) {
      errs.phoneNumber = 'Enter a valid 10-digit mobile number';
    }

    if (!disease.trim()) {
      errs.disease = 'Primary disease or condition is required';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    const newPatient: Patient = {
      id: `pat_${Date.now()}`,
      tokenNumber: tokenPreview,
      patientName: patientName.trim(),
      age: Number(age),
      gender,
      phoneNumber: phoneNumber.trim(),
      address: address.trim() || 'N/A',
      disease: disease.trim(),
      symptoms: symptoms.trim() || 'None reported',
      bloodGroup,
      emergencyContact: emergencyContact.trim() || phoneNumber.trim(),
      visitDate: visitDate || getISTDateString(),
      doctorName: 'Dr. Punam Singh',
      status: 'PENDING',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      vitals: {
        bp: '120/80',
        pulse: '76 bpm',
        weight: '65 kg',
        temp: '98.6 °F'
      }
    };

    // Trigger celebratory success animation
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (e) {
      // Ignore if confetti fails
    }

    onRegisterSuccess(newPatient, sendWhatsApp);
    setPatientName('');
    setAge('');
    setPhoneNumber('');
    setAddress('');
    setDisease('');
    setSymptoms('');
    setEmergencyContact('');
    setErrors({});
  };

  return (
    <div className="glass-card rounded-3xl overflow-hidden max-w-4xl mx-auto my-4 transition-all border border-white/80 dark:border-sky-500/20 shadow-2xl">
      {/* Card Banner Header */}
      <div className="bg-gradient-to-r from-sky-500 via-teal-500 to-emerald-500 p-6 sm:p-8 text-white relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 overflow-hidden">
        <div className="absolute -right-12 -top-12 w-56 h-56 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-3 py-1 rounded-full text-xs font-black bg-white/20 backdrop-blur-md text-white border border-white/30 shadow-xs">
              New Patient Registration
            </span>
            <span className="text-xs text-sky-100 flex items-center gap-1 font-bold">
              <Sparkles className="w-3.5 h-3.5" /> OPD Digital Entry
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">Divya Shala Registration Desk</h2>
          <p className="text-xs text-sky-100 mt-1 font-medium max-w-xl leading-relaxed">
            Fill in the patient's medical details below. A digital token & receipt will be generated instantly.
          </p>
        </div>

        {/* Auto Generated Token Badge */}
        <div className="bg-white/15 backdrop-blur-md p-4 rounded-2xl border border-white/30 text-center shrink-0 shadow-lg relative z-10">
          <span className="text-[10px] font-black text-sky-100 uppercase tracking-widest block">
            Auto Token Number
          </span>
          <span className="text-3xl sm:text-4xl font-black font-mono tracking-wider text-white">
            {tokenPreview}
          </span>
        </div>
      </div>

      {/* Form Content */}
      <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
        
        {/* Section 1: Patient Basic Info */}
        <div>
          <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3.5 flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-sky-500" />
            1. Personal & Contact Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            
            {/* Patient Name */}
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Patient Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="e.g. Ramesh Chandra Prasad"
                className={`w-full px-4 py-3 rounded-2xl border ${
                  errors.patientName ? 'border-rose-500 bg-rose-50/50' : 'border-slate-200/80 dark:border-slate-800'
                } bg-white/80 dark:bg-slate-900/80 text-slate-900 dark:text-white text-xs sm:text-sm font-semibold focus:ring-2 focus:ring-sky-500 outline-none shadow-xs`}
              />
              {errors.patientName && (
                <span className="text-[11px] text-rose-500 mt-1 block font-bold">{errors.patientName}</span>
              )}
            </div>

            {/* Age */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Age (Years) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                max="120"
                required
                value={age}
                onChange={(e) => setAge(e.target.value ? parseInt(e.target.value, 10) : '')}
                placeholder="e.g. 42"
                className={`w-full px-4 py-3 rounded-2xl border ${
                  errors.age ? 'border-rose-500 bg-rose-50/50' : 'border-slate-200/80 dark:border-slate-800'
                } bg-white/80 dark:bg-slate-900/80 text-slate-900 dark:text-white text-xs sm:text-sm font-semibold focus:ring-2 focus:ring-sky-500 outline-none shadow-xs`}
              />
              {errors.age && (
                <span className="text-[11px] text-rose-500 mt-1 block font-bold">{errors.age}</span>
              )}
            </div>

            {/* Gender */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Gender
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender)}
                className="w-full px-4 py-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 text-slate-900 dark:text-white text-xs sm:text-sm font-bold focus:ring-2 focus:ring-sky-500 outline-none shadow-xs"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Phone Number */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Phone Number <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className={`w-full pl-10 pr-4 py-3 rounded-2xl border ${
                    errors.phoneNumber ? 'border-rose-500 bg-rose-50/50' : 'border-slate-200/80 dark:border-slate-800'
                  } bg-white/80 dark:bg-slate-900/80 text-slate-900 dark:text-white text-xs sm:text-sm font-mono font-bold focus:ring-2 focus:ring-sky-500 outline-none shadow-xs`}
                />
              </div>
              {errors.phoneNumber && (
                <span className="text-[11px] text-rose-500 mt-1 block font-bold">{errors.phoneNumber}</span>
              )}
            </div>

            {/* Blood Group */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1 flex items-center gap-1">
                <Heart className="w-3.5 h-3.5 text-rose-500" />
                Blood Group
              </label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                className="w-full px-4 py-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 text-slate-900 dark:text-white text-xs sm:text-sm focus:ring-2 focus:ring-sky-500 outline-none font-black text-rose-600 dark:text-rose-400 shadow-xs"
              >
                <option value="O+">O+</option>
                <option value="A+">A+</option>
                <option value="B+">B+</option>
                <option value="AB+">AB+</option>
                <option value="O-">O-</option>
                <option value="A-">A-</option>
                <option value="B-">B-</option>
                <option value="AB-">AB-</option>
              </select>
            </div>

            {/* Emergency Contact */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Emergency Contact Number
              </label>
              <input
                type="tel"
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                placeholder="Family / Guardian Contact"
                className="w-full px-4 py-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 text-slate-900 dark:text-white text-xs sm:text-sm font-mono font-bold focus:ring-2 focus:ring-sky-500 outline-none shadow-xs"
              />
            </div>

            {/* Address */}
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-sky-500" />
                Residential Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House no., Street, Colony, City"
                className="w-full px-4 py-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 text-slate-900 dark:text-white text-xs sm:text-sm font-semibold focus:ring-2 focus:ring-sky-500 outline-none shadow-xs"
              />
            </div>

          </div>
        </div>

        {/* Section 2: Clinical Details & Diagnosis */}
        <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800">
          <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3.5 flex items-center gap-2">
            <Activity className="w-4 h-4 text-teal-500" />
            2. Medical Condition & OPD Routing
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Primary Disease / Condition */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Primary Disease / Condition <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={disease}
                onChange={(e) => setDisease(e.target.value)}
                placeholder="e.g. High Fever, Hypertension, Joint Pain"
                className={`w-full px-4 py-3 rounded-2xl border ${
                  errors.disease ? 'border-rose-500 bg-rose-50/50' : 'border-slate-200/80 dark:border-slate-800'
                } bg-white/80 dark:bg-slate-900/80 text-slate-900 dark:text-white text-xs sm:text-sm font-semibold focus:ring-2 focus:ring-sky-500 outline-none shadow-xs`}
              />
              {errors.disease && (
                <span className="text-[11px] text-rose-500 mt-1 block font-bold">{errors.disease}</span>
              )}
            </div>

            {/* Visit Date */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-sky-500" />
                Visit Date
              </label>
              <input
                type="date"
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 text-slate-900 dark:text-white text-xs sm:text-sm font-bold focus:ring-2 focus:ring-sky-500 outline-none shadow-xs"
              />
            </div>

            {/* Symptoms */}
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1 flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-slate-400" />
                Observed Symptoms & Complaints
              </label>
              <textarea
                rows={2}
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="e.g. Headache since 3 days, body weakness, nauseous"
                className="w-full px-4 py-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 text-slate-900 dark:text-white text-xs sm:text-sm font-medium focus:ring-2 focus:ring-sky-500 outline-none resize-none shadow-xs"
              />
            </div>

            {/* Attending Doctor (Auto Dr. Punam Singh) */}
            <div className="sm:col-span-2 bg-slate-100/80 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-sky-500/15 text-sky-500 flex items-center justify-center font-bold border border-sky-400/30 shadow-xs">
                  <Stethoscope className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                    Attending Physician
                  </span>
                  <span className="text-sm font-black text-slate-900 dark:text-white">
                    {doctorName}
                  </span>
                </div>
              </div>

              <span className="px-3.5 py-1 rounded-full text-xs font-black bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-400/30">
                Verified Doctor
              </span>
            </div>

          </div>
        </div>

        {/* Section 3: Meta WhatsApp Integration Settings */}
        <div className="p-4.5 rounded-2xl bg-emerald-500/10 dark:bg-emerald-950/40 border border-emerald-400/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <MessageSquare className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                Meta WhatsApp Business Notification
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              </h4>
              <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400 mt-0.5">
                Send instant notification to Dr. Punam Singh (<span className="font-mono font-bold">8797101274</span>) upon registration.
              </p>
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer bg-white/80 dark:bg-slate-900 px-3.5 py-2 rounded-xl border border-emerald-400/40 shadow-xs shrink-0">
            <input
              type="checkbox"
              checked={sendWhatsApp}
              onChange={(e) => setSendWhatsApp(e.target.checked)}
              className="rounded text-emerald-500 focus:ring-emerald-500"
            />
            <span className="text-xs font-black text-emerald-700 dark:text-emerald-300">
              Send Alert to 8797101274
            </span>
          </label>
        </div>

        {/* Actions Footer */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200/80 dark:border-slate-800">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>
          )}

          <button
            type="submit"
            className="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-sky-500 via-teal-500 to-emerald-500 text-white font-black text-xs sm:text-sm shadow-xl shadow-sky-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2.5 cursor-pointer border border-white/30"
          >
            <CheckCircle2 className="w-5 h-5 stroke-[2.5]" />
            <span>Submit Registration & Generate Receipt</span>
          </button>
        </div>

      </form>
    </div>
  );
};
