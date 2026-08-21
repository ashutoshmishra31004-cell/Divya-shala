import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import { Patient } from '../types';
import { getISTDateString } from './dateUtils';

export function exportPatientsToPDF(patients: Patient[]) {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  // Header Banner
  doc.setFillColor(14, 165, 233); // Sky-500
  doc.rect(0, 0, 297, 24, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('DIVYA SHALA - PATIENT REGISTER', 14, 15);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Doctor: Dr. Punam Singh | Generated: ${new Date().toLocaleDateString('en-IN')}`, 200, 15);

  // Table Headers
  const startY = 32;
  const colWidths = [20, 45, 18, 20, 32, 60, 40, 30, 25];
  const headers = ['Token', 'Patient Name', 'Age', 'Gender', 'Phone', 'Disease / Condition', 'Symptoms', 'Date', 'Status'];

  doc.setFillColor(241, 245, 249); // slate-100
  doc.rect(14, startY - 6, 269, 10, 'F');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 41, 59);

  let currentX = 16;
  headers.forEach((h, idx) => {
    doc.text(h, currentX, startY);
    currentX += colWidths[idx];
  });

  // Rows
  let currentY = startY + 8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);

  patients.forEach((p, index) => {
    if (currentY > 190) {
      doc.addPage();
      currentY = 20;
    }

    // Alternating background
    if (index % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(14, currentY - 5, 269, 8, 'F');
    }

    doc.setTextColor(15, 23, 42);
    let rowX = 16;

    // Token
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(2, 132, 199);
    doc.text(p.tokenNumber, rowX, currentY);
    rowX += colWidths[0];

    // Name
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);
    const truncName = p.patientName.length > 22 ? p.patientName.slice(0, 20) + '...' : p.patientName;
    doc.text(truncName, rowX, currentY);
    rowX += colWidths[1];

    // Age
    doc.text(p.age.toString(), rowX, currentY);
    rowX += colWidths[2];

    // Gender
    doc.text(p.gender, rowX, currentY);
    rowX += colWidths[3];

    // Phone
    doc.text(p.phoneNumber, rowX, currentY);
    rowX += colWidths[4];

    // Disease
    const truncDisease = p.disease.length > 30 ? p.disease.slice(0, 28) + '...' : p.disease;
    doc.text(truncDisease, rowX, currentY);
    rowX += colWidths[5];

    // Symptoms
    const truncSymptoms = (p.symptoms || '-').length > 20 ? (p.symptoms || '-').slice(0, 18) + '...' : (p.symptoms || '-');
    doc.text(truncSymptoms, rowX, currentY);
    rowX += colWidths[6];

    // Date
    doc.text(p.visitDate, rowX, currentY);
    rowX += colWidths[7];

    // Status
    if (p.status === 'COMPLETED') doc.setTextColor(16, 185, 129);
    else if (p.status === 'IN_PROGRESS') doc.setTextColor(245, 158, 11);
    else doc.setTextColor(239, 68, 68);
    doc.setFont('helvetica', 'bold');
    doc.text(p.status, rowX, currentY);

    currentY += 8;
  });

  // Footer
  const totalPages = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(`Divya Shala Healthcare System - Confidential Patient Record | Page ${i} of ${totalPages}`, 14, 202);
  }

  doc.save(`DivyaShala_Patients_${getISTDateString()}.pdf`);
}

export function exportPatientsToExcel(patients: Patient[]) {
  const data = patients.map((p) => ({
    'Token Number': p.tokenNumber,
    'Patient Name': p.patientName,
    Age: p.age,
    Gender: p.gender,
    'Phone Number': p.phoneNumber,
    Address: p.address,
    'Disease / Condition': p.disease,
    Symptoms: p.symptoms,
    'Blood Group': p.bloodGroup,
    'Emergency Contact': p.emergencyContact,
    'Visit Date': p.visitDate,
    'Attending Doctor': p.doctorName || 'Dr. Punam Singh',
    Status: p.status,
    'BP Vitals': p.vitals?.bp || '-',
    'Pulse Rate': p.vitals?.pulse || '-',
    'Body Temp': p.vitals?.temp || '-',
    Notes: p.notes || '-'
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);

  // Set column widths
  worksheet['!cols'] = [
    { wch: 12 },
    { wch: 24 },
    { wch: 8 },
    { wch: 10 },
    { wch: 15 },
    { wch: 30 },
    { wch: 30 },
    { wch: 25 },
    { wch: 12 },
    { wch: 18 },
    { wch: 14 },
    { wch: 20 },
    { wch: 14 },
    { wch: 12 },
    { wch: 12 },
    { wch: 12 },
    { wch: 35 }
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Divya Shala Patients');

  XLSX.writeFile(workbook, `DivyaShala_PatientRegister_${getISTDateString()}.xlsx`);
}

export interface PrescriptionData {
  patient: Patient;
  doctorName?: string;
  vitals?: { bp?: string; pulse?: string; weight?: string; temp?: string };
  diagnosis?: string;
  symptoms?: string;
  medicines?: { name: string; dosage: string; duration: string }[];
  doctorNotes?: string;
}

export function generatePrescriptionPDF(data: PrescriptionData) {
  const {
    patient,
    doctorName = 'Dr. Punam Singh',
    vitals = patient.vitals || { bp: '120/80', pulse: '72 bpm', weight: '65 kg', temp: '98.6 °F' },
    diagnosis = patient.disease || 'General OPD Checkup',
    symptoms = patient.symptoms || 'N/A',
    medicines = data.medicines || patient.medicines || [
      { name: 'Paracetamol 500mg', dosage: '1-0-1 (After Food)', duration: '3 Days' },
      { name: 'Multivitamin Tab', dosage: '0-1-0 (After Food)', duration: '10 Days' }
    ],
    doctorNotes = patient.notes || 'Take proper rest, drink plenty of fluids, and visit again if symptoms persist.'
  } = data;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  // Page dimensions: 210mm x 297mm

  // Top Header Banner (Sky Blue Theme)
  doc.setFillColor(14, 116, 144); // Dark Cyan / Blue
  doc.rect(0, 0, 210, 36, 'F');

  // Doctor Header Details (Left)
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(doctorName.toUpperCase(), 14, 14);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('M.B.B.S., M.D. - Senior Consultant Physician', 14, 20);
  doc.text('Reg No: BMC-87942/2018 | Dept. of General Medicine', 14, 25);
  doc.text('Timing: 09:00 AM - 02:00 PM & 05:00 PM - 08:00 PM', 14, 30);

  // Clinic Header Details (Right)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('DIVYA SHALA CLINIC', 196, 14, { align: 'right' });

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('OPD Complex, Main Road, Sector 4', 196, 19, { align: 'right' });
  doc.text('Ph: +91 98765 43210 | Helpline: 0612-234567', 196, 24, { align: 'right' });
  doc.text('Email: opd@divyashala.org | www.divyashala.org', 196, 29, { align: 'right' });

  // Accent Cyan Bar below header
  doc.setFillColor(6, 182, 212);
  doc.rect(0, 36, 210, 3, 'F');

  // Title: OFFICIAL CLINICAL PRESCRIPTION
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('PATIENT MEDICAL PRESCRIPTION & CONSULTATION RECORD', 14, 46);

  // Patient Info Box Container
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, 49, 182, 32, 3, 3, 'FD');

  // Patient Details Grid
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);

  // Column 1
  doc.setFont('helvetica', 'bold');
  doc.text('Token Number:', 18, 56);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(14, 116, 144);
  doc.text(patient.tokenNumber || 'A001', 46, 56);

  doc.setTextColor(51, 65, 85);
  doc.setFont('helvetica', 'bold');
  doc.text('Patient Name:', 18, 63);
  doc.setFont('helvetica', 'normal');
  doc.text(patient.patientName || 'N/A', 46, 63);

  doc.setFont('helvetica', 'bold');
  doc.text('Age / Gender:', 18, 70);
  doc.setFont('helvetica', 'normal');
  doc.text(`${patient.age} Yrs / ${patient.gender}`, 46, 70);

  doc.setFont('helvetica', 'bold');
  doc.text('Phone Number:', 18, 77);
  doc.setFont('helvetica', 'normal');
  doc.text(patient.phoneNumber || 'N/A', 46, 77);

  // Column 2
  doc.setFont('helvetica', 'bold');
  doc.text('Date of Visit:', 110, 56);
  doc.setFont('helvetica', 'normal');
  doc.text(patient.visitDate || getISTDateString(), 138, 56);

  doc.setFont('helvetica', 'bold');
  doc.text('Blood Group:', 110, 63);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(225, 29, 72); // Rose red
  doc.text(patient.bloodGroup || 'O+', 138, 63);

  doc.setTextColor(51, 65, 85);
  doc.setFont('helvetica', 'bold');
  doc.text('Address:', 110, 70);
  doc.setFont('helvetica', 'normal');
  const truncAddr = (patient.address || 'N/A').length > 30 ? (patient.address || '').slice(0, 28) + '...' : patient.address || 'N/A';
  doc.text(truncAddr, 138, 70);

  doc.setFont('helvetica', 'bold');
  doc.text('Emergency Ph:', 110, 77);
  doc.setFont('helvetica', 'normal');
  doc.text(patient.emergencyContact || 'N/A', 138, 77);

  // Vitals & Clinical Assessment Box
  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(14, 85, 182, 22, 2, 2, 'FD');

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(14, 116, 144);
  doc.text('PATIENT VITALS:', 18, 91);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  const bpVal = vitals.bp || '120/80';
  const pulseVal = vitals.pulse || '72 bpm';
  const tempVal = vitals.temp || '98.6 °F';
  const weightVal = vitals.weight || '65 kg';
  doc.text(`BP: ${bpVal}  |  Pulse: ${pulseVal}  |  Temp: ${tempVal}  |  Weight: ${weightVal}`, 50, 91);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(14, 116, 144);
  doc.text('DIAGNOSIS:', 18, 97);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(diagnosis, 50, 97);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(14, 116, 144);
  doc.text('SYMPTOMS:', 18, 103);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(symptoms, 50, 103);

  // Divider
  doc.setDrawColor(14, 116, 144);
  doc.setLineWidth(0.5);
  doc.line(14, 112, 196, 112);

  // Rx Heading
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(14, 116, 144);
  doc.text('Rx', 14, 122);

  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text('(Prescribed Medicines)', 28, 120);

  // Prescribed Medicines Table Header
  let tableY = 127;
  doc.setFillColor(14, 116, 144);
  doc.rect(14, tableY, 182, 8, 'F');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text('#', 18, tableY + 5.5);
  doc.text('Medicine Name & Strength', 30, tableY + 5.5);
  doc.text('Dosage Schedule', 120, tableY + 5.5);
  doc.text('Duration', 165, tableY + 5.5);

  tableY += 8;

  // Medicines List Rows
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);

  if (medicines.length === 0) {
    doc.setTextColor(148, 163, 184);
    doc.text('No specific medicines added to prescription list.', 18, tableY + 8);
    tableY += 12;
  } else {
    medicines.forEach((med, idx) => {
      // Alternating row background
      if (idx % 2 === 0) {
        doc.setFillColor(248, 250, 252);
        doc.rect(14, tableY, 182, 9, 'F');
      }

      doc.setDrawColor(226, 232, 240);
      doc.rect(14, tableY, 182, 9, 'S');

      doc.setTextColor(14, 116, 144);
      doc.setFont('helvetica', 'bold');
      doc.text((idx + 1).toString(), 18, tableY + 6);

      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.text(med.name, 30, tableY + 6);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(30, 41, 59);
      doc.text(med.dosage, 120, tableY + 6);

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(14, 116, 144);
      doc.text(med.duration, 165, tableY + 6);

      tableY += 9;
    });
  }

  // Doctor Advice & Notes Section
  tableY += 6;
  doc.setFillColor(254, 252, 232); // Light yellow box for advice
  doc.setDrawColor(253, 224, 71);
  doc.roundedRect(14, tableY, 182, 26, 2, 2, 'FD');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(161, 98, 7);
  doc.text('DOCTOR ADVICE & INSTRUCTIONS:', 18, tableY + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);

  const splitNotes = doc.splitTextToSize(doctorNotes, 172);
  doc.text(splitNotes, 18, tableY + 13);

  // Doctor Signature & Stamp Area
  const sigY = 230;

  // Digital Verification Badge
  doc.setDrawColor(14, 116, 144);
  doc.setFillColor(240, 253, 250);
  doc.roundedRect(14, sigY, 75, 28, 3, 3, 'FD');

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(13, 148, 136);
  doc.text('VERIFIED DIGITAL PRESCRIPTION', 18, sigY + 8);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Issued via Divya Shala OPD System`, 18, sigY + 14);
  doc.text(`Timestamp: ${new Date().toLocaleString('en-IN')}`, 18, sigY + 19);
  doc.text(`Token Ref: ${patient.tokenNumber}`, 18, sigY + 24);

  // Doctor Signature Line Right
  doc.setDrawColor(71, 85, 105);
  doc.line(135, sigY + 16, 196, sigY + 16);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(doctorName, 135, sigY + 22);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text('M.B.B.S, M.D. (General Medicine)', 135, sigY + 26);
  doc.text('Authorized Medical Officer Stamp', 135, sigY + 30);

  // Bottom Page Border & Disclaimer
  doc.setFillColor(14, 116, 144);
  doc.rect(0, 288, 210, 9, 'F');

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text('DIVYA SHALA OPD CLINIC • Confidential Patient Document • Emergency Contact: +91 98765 43210', 105, 294, { align: 'center' });

  // Save PDF
  const filename = `Prescription_${patient.tokenNumber}_${patient.patientName.replace(/\s+/g, '_')}.pdf`;
  doc.save(filename);
}

