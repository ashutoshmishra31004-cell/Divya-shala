import React, { useState } from 'react';
import { Patient, PatientStatus, Gender, BloodGroup, PatientFilterOptions } from '../types';
import { exportPatientsToPDF, exportPatientsToExcel, generatePrescriptionPDF } from '../lib/exportUtils';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Filter, 
  FileSpreadsheet, 
  FileText, 
  Printer, 
  Eye, 
  Edit3, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  MoreHorizontal,
  Phone,
  Calendar,
  UserCheck,
  ChevronRight,
  Sparkles,
  Download
} from 'lucide-react';

import { getISTDateString } from '../lib/dateUtils';
import { sortPatientsByToken } from '../lib/tokenUtils';

interface PatientListProps {
  patients: Patient[];
  onViewPatient: (p: Patient) => void;
  onEditPatient: (p: Patient) => void;
  onDeletePatient: (p: Patient) => void;
  onStatusChange: (patientId: string, newStatus: PatientStatus) => void;
  onPrintReceipt: (p: Patient) => void;
  onRegisterClick: () => void;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
}

export const PatientList: React.FC<PatientListProps> = ({
  patients,
  onViewPatient,
  onEditPatient,
  onDeletePatient,
  onStatusChange,
  onPrintReceipt,
  onRegisterClick,
  searchQuery,
  setSearchQuery
}) => {
  const [statusFilter, setStatusFilter] = useState<PatientStatus | 'ALL'>('ALL');
  const [genderFilter, setGenderFilter] = useState<Gender | 'ALL'>('ALL');
  const [bloodFilter, setBloodFilter] = useState<BloodGroup | 'ALL'>('ALL');
  const [dateFilter, setDateFilter] = useState<'ALL' | 'TODAY' | 'THIS_WEEK'>('ALL');

  // Filtering Logic
  const filteredPatients = sortPatientsByToken(patients.filter((p) => {
    // Search filter
    const q = searchQuery.toLowerCase().trim();
    if (q) {
      const matchName = p.patientName.toLowerCase().includes(q);
      const matchToken = p.tokenNumber.toLowerCase().includes(q);
      const matchPhone = p.phoneNumber.includes(q);
      const matchDisease = p.disease.toLowerCase().includes(q);
      if (!matchName && !matchToken && !matchPhone && !matchDisease) return false;
    }

    // Status filter
    if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;

    // Gender filter
    if (genderFilter !== 'ALL' && p.gender !== genderFilter) return false;

    // Blood filter
    if (bloodFilter !== 'ALL' && p.bloodGroup !== bloodFilter) return false;

    // Date filter
    if (dateFilter === 'TODAY') {
      const todayStr = getISTDateString();
      if (p.visitDate !== todayStr) return false;
    }

    return true;
  }));

  const handleExportPDF = () => {
    exportPatientsToPDF(filteredPatients);
  };

  const handleExportExcel = () => {
    exportPatientsToExcel(filteredPatients);
  };

  const getStatusBadge = (status: PatientStatus, id: string) => {
    switch (status) {
      case 'PENDING':
        return (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onStatusChange(id, 'IN_PROGRESS')}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-950/70 text-amber-600 dark:text-amber-300 border border-amber-300/60 dark:border-amber-700/60 hover:bg-amber-100 dark:hover:bg-amber-900/80 transition-all cursor-pointer shadow-xs"
            title="Click to start consultation (IN_PROGRESS)"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Pending</span>
          </motion.button>
        );
      case 'IN_PROGRESS':
        return (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onStatusChange(id, 'COMPLETED')}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-sky-50 dark:bg-sky-950/70 text-sky-600 dark:text-sky-300 border border-sky-300/60 dark:border-sky-700/60 hover:bg-sky-100 dark:hover:bg-sky-900/80 transition-all cursor-pointer shadow-xs"
            title="Click to mark consultation complete (COMPLETED)"
          >
            <Sparkles className="w-3.5 h-3.5 animate-spin" />
            <span>In Progress</span>
          </motion.button>
        );
      case 'COMPLETED':
        return (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onStatusChange(id, 'PENDING')}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-300 border border-emerald-300/60 dark:border-emerald-700/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/80 transition-all cursor-pointer shadow-xs"
            title="Consultation completed. Click to reset."
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Completed</span>
          </motion.button>
        );
      default:
        return (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
            {status}
          </span>
        );
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass-card rounded-3xl overflow-hidden transition-all shadow-2xl border border-white/80 dark:border-sky-500/20"
    >
      
      {/* Top Controls Bar */}
      <div className="p-6 border-b border-white/60 dark:border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-48 h-48 bg-sky-500/10 rounded-full blur-2xl pointer-events-none" />
        
        {/* Title */}
        <div className="relative z-10">
          <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2.5 tracking-tight">
            <span>Patient Queue & History Register</span>
            <span className="px-3 py-1 rounded-full text-xs font-black bg-gradient-to-r from-sky-500 to-teal-500 text-white shadow-md shadow-sky-500/20">
              {filteredPatients.length} Patients
            </span>
          </h2>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
            Manage registrations, update clinical consultation status, and export medical records.
          </p>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap relative z-10">
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleExportPDF}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/80 dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs transition-all border border-slate-200 dark:border-slate-700/80 shadow-xs cursor-pointer backdrop-blur-md"
          >
            <FileText className="w-4 h-4 text-rose-500" />
            <span>Export PDF</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleExportExcel}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/80 dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs transition-all border border-slate-200 dark:border-slate-700/80 shadow-xs cursor-pointer backdrop-blur-md"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
            <span>Export Excel</span>
          </motion.button>
        </div>
      </div>

      {/* Filter Chips Bar */}
      <div className="px-6 py-3.5 bg-slate-50/80 dark:bg-slate-900/60 border-b border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
        
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="font-extrabold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
            <Filter className="w-4 h-4 text-sky-500" /> Filters:
          </span>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-bold outline-none focus:ring-2 focus:ring-sky-500 shadow-xs transition-all"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>

          {/* Gender Filter */}
          <select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value as any)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-bold outline-none focus:ring-2 focus:ring-sky-500 shadow-xs transition-all"
          >
            <option value="ALL">All Genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>

          {/* Blood Group Filter */}
          <select
            value={bloodFilter}
            onChange={(e) => setBloodFilter(e.target.value as any)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-bold outline-none focus:ring-2 focus:ring-sky-500 shadow-xs transition-all"
          >
            <option value="ALL">All Blood Groups</option>
            <option value="O+">O+</option>
            <option value="A+">A+</option>
            <option value="B+">B+</option>
            <option value="AB+">AB+</option>
            <option value="O-">O-</option>
            <option value="A-">A-</option>
          </select>

          {/* Date Filter */}
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as any)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-bold outline-none focus:ring-2 focus:ring-sky-500 shadow-xs transition-all"
          >
            <option value="ALL">All Dates</option>
            <option value="TODAY">Today Only</option>
          </select>
        </div>

        {(statusFilter !== 'ALL' || genderFilter !== 'ALL' || bloodFilter !== 'ALL' || dateFilter !== 'ALL') && (
          <button
            onClick={() => {
              setStatusFilter('ALL');
              setGenderFilter('ALL');
              setBloodFilter('ALL');
              setDateFilter('ALL');
            }}
            className="text-sky-500 hover:text-sky-400 font-black hover:underline cursor-pointer"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Patient Table */}
      {filteredPatients.length === 0 ? (
        <div className="p-16 text-center">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-slate-100 dark:bg-slate-800/80 flex items-center justify-center text-slate-400 mb-4 border border-slate-200 dark:border-slate-700 shadow-inner">
            <Search className="w-8 h-8 text-sky-500" />
          </div>
          <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">No Patients Found</h3>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
            No registered patients match your search criteria. Try adjusting filters or register a new patient.
          </p>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={onRegisterClick}
            className="mt-5 px-6 py-3 rounded-2xl bg-gradient-to-r from-sky-500 via-teal-500 to-emerald-500 text-white font-extrabold text-xs shadow-lg shadow-sky-500/25 cursor-pointer"
          >
            + Register New Patient
          </motion.button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100/80 dark:bg-slate-900/80 text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-800">
                <th className="py-4 px-5">Token</th>
                <th className="py-4 px-5">Patient Name & Age</th>
                <th className="py-4 px-5">Phone / Address</th>
                <th className="py-4 px-5">Disease / Condition</th>
                <th className="py-4 px-5">Visit Date</th>
                <th className="py-4 px-5">Status</th>
                <th className="py-4 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs font-medium">
              {filteredPatients.map((patient) => (
                <tr
                  key={patient.id}
                  className="hover:bg-sky-500/10 dark:hover:bg-sky-500/10 transition-colors group"
                >
                  {/* Token Number */}
                  <td className="py-4 px-5 font-mono font-bold text-sky-600 dark:text-sky-400">
                    <span className="px-3 py-1 rounded-xl bg-sky-500/15 dark:bg-sky-950/80 border border-sky-400/30 text-sm font-black inline-block shadow-2xs">
                      {patient.tokenNumber}
                    </span>
                  </td>

                  {/* Name & Age */}
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-2">
                      <div>
                        <span className="font-black text-slate-900 dark:text-white text-sm block tracking-tight">
                          {patient.patientName}
                        </span>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-bold">
                          <span>{patient.age} Yrs</span>
                          <span>•</span>
                          <span>{patient.gender}</span>
                          <span className="px-2 py-0.2 rounded-md text-[10px] font-black bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30">
                            {patient.bloodGroup}
                          </span>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Phone / Address */}
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200 font-mono font-bold">
                      <Phone className="w-3.5 h-3.5 text-sky-500" />
                      <span>{patient.phoneNumber}</span>
                    </div>
                    <span className="text-[11px] text-slate-400 truncate max-w-[160px] block mt-0.5 font-medium">
                      {patient.address}
                    </span>
                  </td>

                  {/* Disease */}
                  <td className="py-4 px-5">
                    <span className="font-black text-slate-900 dark:text-white block">
                      {patient.disease}
                    </span>
                    {patient.symptoms && (
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[200px] block font-medium">
                        {patient.symptoms}
                      </span>
                    )}
                  </td>

                  {/* Visit Date */}
                  <td className="py-4 px-5 text-slate-600 dark:text-slate-400 font-bold">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-sky-500" />
                      <span>{patient.visitDate}</span>
                    </div>
                  </td>

                  {/* Status Toggle Pill */}
                  <td className="py-4 px-5">
                    {getStatusBadge(patient.status, patient.id)}
                  </td>

                  {/* Action Buttons */}
                  <td className="py-4 px-5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {/* View details */}
                      <button
                        onClick={() => onViewPatient(patient)}
                        className="p-2 rounded-xl text-slate-400 hover:text-sky-400 hover:bg-sky-500/10 transition-all cursor-pointer"
                        title="View Full History & Vitals"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {/* Download Prescription PDF */}
                      <button
                        onClick={() => generatePrescriptionPDF({ patient })}
                        className="p-2 rounded-xl text-slate-400 hover:text-sky-400 hover:bg-sky-500/10 transition-all cursor-pointer"
                        title="Download Prescription (PDF)"
                      >
                        <Download className="w-4 h-4 text-sky-400" />
                      </button>

                      {/* Print receipt */}
                      <button
                        onClick={() => onPrintReceipt(patient)}
                        className="p-2 rounded-xl text-slate-400 hover:text-teal-400 hover:bg-teal-500/10 transition-all cursor-pointer"
                        title="Print Token Receipt"
                      >
                        <Printer className="w-4 h-4" />
                      </button>

                      {/* Edit */}
                      <button
                        onClick={() => onEditPatient(patient)}
                        className="p-2 rounded-xl text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all cursor-pointer"
                        title="Edit Patient Details"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => onDeletePatient(patient)}
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all cursor-pointer"
                        title="Delete Record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </motion.div>
  );
};

