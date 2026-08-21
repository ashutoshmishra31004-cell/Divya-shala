import React, { useRef } from 'react';
import { Patient } from '../types';
import { 
  Printer, 
  Download, 
  MessageSquare, 
  X, 
  CheckCircle2, 
  Stethoscope, 
  Calendar, 
  Phone, 
  Shield, 
  Sparkles 
} from 'lucide-react';
import { jsPDF } from 'jspdf';

interface ReceiptModalProps {
  patient: Patient | null;
  isOpen: boolean;
  onClose: () => void;
  onSendWhatsAppAgain?: (p: Patient) => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  patient,
  isOpen,
  onClose,
  onSendWhatsAppAgain
}) => {
  const receiptRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !patient) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a5'
    });

    // Header Background
    doc.setFillColor(14, 165, 233);
    doc.rect(0, 0, 148, 20, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('DIVYA SHALA CLINIC', 10, 12);
    doc.setFontSize(8);
    doc.text('Dr. Punam Singh (M.B.B.S, M.D.)', 95, 12);

    // Token Banner
    doc.setFillColor(240, 249, 255);
    doc.rect(10, 25, 128, 16, 'F');
    doc.setDrawColor(186, 230, 253);
    doc.rect(10, 25, 128, 16, 'S');

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(9);
    doc.text('PATIENT OPD TOKEN RECEIPT', 14, 32);

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(2, 132, 199);
    doc.text(`TOKEN: ${patient.tokenNumber}`, 90, 35);

    // Patient Details Table
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);

    let startY = 48;
    const items = [
      ['Patient Name:', patient.patientName],
      ['Age / Gender:', `${patient.age} Yrs / ${patient.gender}`],
      ['Phone Number:', patient.phoneNumber],
      ['Blood Group:', patient.bloodGroup || 'N/A'],
      ['Condition:', patient.disease],
      ['Symptoms:', patient.symptoms || 'N/A'],
      ['Emergency Contact:', patient.emergencyContact || 'N/A'],
      ['Visit Date:', patient.visitDate],
      ['Attending Physician:', patient.doctorName || 'Dr. Punam Singh']
    ];

    items.forEach(([label, value]) => {
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(71, 85, 105);
      doc.text(label, 12, startY);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(15, 23, 42);
      doc.text(value, 50, startY);
      startY += 7;
    });

    // Signature Area
    startY += 12;
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text('Authorized Signature & Stamp', 95, startY);
    doc.line(90, startY - 2, 140, startY - 2);
    doc.text('Dr. Punam Singh', 95, startY + 4);

    // Footer
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text('Divya Shala Healthcare • Digital OPD Receipt • Contact: 8797101274', 12, 195);

    doc.save(`DivyaShala_Receipt_${patient.tokenNumber}.pdf`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-lg glass-card rounded-3xl shadow-2xl overflow-hidden my-8">
        
        {/* Header Bar */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              Patient Registration Complete
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* PRINTABLE AREA */}
        <div ref={receiptRef} className="p-6 sm:p-8 space-y-6 print:p-4 print:text-black">
          
          {/* Clinic Receipt Branding */}
          <div className="border-b-2 border-dashed border-sky-200 dark:border-slate-700 pb-5">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Stethoscope className="w-6 h-6 text-sky-500" />
                  <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                    DIVYA SHALA
                  </h1>
                </div>
                <p className="text-xs font-semibold text-sky-600 dark:text-sky-400 mt-0.5">
                  Dr. Punam Singh (M.B.B.S, M.D.)
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Digital OPD & Patient Management System
                </p>
              </div>

              {/* Big Token Badge */}
              <div className="px-4 py-2 rounded-2xl bg-sky-50 dark:bg-sky-950/60 border-2 border-sky-400 text-center">
                <span className="text-[10px] font-bold text-sky-600 dark:text-sky-300 uppercase block tracking-widest">
                  TOKEN NO.
                </span>
                <span className="text-3xl font-black font-mono text-sky-600 dark:text-sky-400">
                  {patient.tokenNumber}
                </span>
              </div>
            </div>
          </div>

          {/* Patient Details Grid */}
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 font-semibold block uppercase">Patient Name</span>
              <span className="text-sm font-bold text-slate-900 dark:text-white mt-0.5 block">
                {patient.patientName}
              </span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 font-semibold block uppercase">Age / Gender</span>
              <span className="text-sm font-bold text-slate-900 dark:text-white mt-0.5 block">
                {patient.age} Yrs • {patient.gender}
              </span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 font-semibold block uppercase">Phone Number</span>
              <span className="text-sm font-bold font-mono text-slate-900 dark:text-white mt-0.5 block">
                +91 {patient.phoneNumber}
              </span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 font-semibold block uppercase">Blood Group</span>
              <span className="text-sm font-bold text-rose-600 dark:text-rose-400 mt-0.5 block">
                {patient.bloodGroup}
              </span>
            </div>

            <div className="col-span-2 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 font-semibold block uppercase">Primary Condition</span>
              <span className="text-xs font-bold text-slate-900 dark:text-white mt-0.5 block">
                {patient.disease}
              </span>
            </div>

            {patient.symptoms && (
              <div className="col-span-2 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 font-semibold block uppercase">Symptoms</span>
                <span className="text-xs text-slate-700 dark:text-slate-300 mt-0.5 block">
                  {patient.symptoms}
                </span>
              </div>
            )}

            <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 font-semibold block uppercase">Emergency Contact</span>
              <span className="text-xs font-mono font-semibold text-slate-800 dark:text-slate-200 mt-0.5 block">
                {patient.emergencyContact}
              </span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 font-semibold block uppercase">Visit Date</span>
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-0.5 block">
                {patient.visitDate}
              </span>
            </div>
          </div>

          {/* Doctor Signature Footer */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
            <div>
              <span className="text-[10px] text-slate-400 block">Attending Physician</span>
              <span className="font-bold text-slate-900 dark:text-white">Dr. Punam Singh</span>
            </div>

            <div className="text-right">
              <div className="w-24 border-b border-slate-400 border-dashed mb-1 ml-auto" />
              <span className="text-[10px] text-slate-400 block">Doctor Signature & Stamp</span>
            </div>
          </div>

        </div>

        {/* Action Buttons Bar */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold text-xs shadow-sm hover:opacity-90 transition-opacity"
            >
              <Printer className="w-4 h-4" />
              Print Receipt
            </button>

            <button
              onClick={handleDownloadPDF}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500 text-white font-semibold text-xs shadow-sm hover:opacity-90 transition-opacity"
            >
              <Download className="w-4 h-4" />
              Download PDF
            </button>
          </div>

          {onSendWhatsAppAgain && (
            <button
              onClick={() => onSendWhatsAppAgain(patient)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 text-white font-semibold text-xs shadow-sm hover:opacity-90 transition-opacity"
            >
              <MessageSquare className="w-4 h-4" />
              Resend WhatsApp (8797101274)
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
