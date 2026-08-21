import React from 'react';
import { Patient } from '../types';
import { PatientRegistrationForm } from './PatientRegistrationForm';
import { UserPlus } from 'lucide-react';

interface RegistrationViewProps {
  patients: Patient[];
  onRegisterSuccess: (newPatient: Patient, shouldSendWA: boolean) => void;
  onPrintReceipt?: (patient: Patient) => void;
  onViewDoctorConsole?: () => void;
}

export const RegistrationView: React.FC<RegistrationViewProps> = ({
  onRegisterSuccess,
}) => {
  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-card p-6 rounded-3xl border border-sky-100/50 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-500 text-white flex items-center gap-1 shadow-xs">
              <UserPlus className="w-3.5 h-3.5" /> Reception & Patient Counter
            </span>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Divya Shala OPD Desk
            </span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white">
            Patient OPD Registration Counter
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Register new patients and issue token receipts. Patients registered here automatically appear in Dr. Punam Singh's Doctor View.
          </p>
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-2 shrink-0 bg-slate-100/80 dark:bg-slate-800/60 p-1.5 rounded-2xl border border-slate-200/60 dark:border-slate-700">
          <div className="px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 bg-white dark:bg-slate-900 text-teal-600 dark:text-teal-400 shadow-sm">
            <UserPlus className="w-4 h-4" />
            <span>New Token Register</span>
          </div>
        </div>
      </div>

      {/* Patient Registration Form */}
      <div className="space-y-6">
        <PatientRegistrationForm
          onRegisterSuccess={onRegisterSuccess}
        />
      </div>
    </div>
  );
};

