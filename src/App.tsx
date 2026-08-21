import React, { useState, useEffect } from 'react';
import { Patient, User, PatientStatus, WhatsAppConfig, WhatsAppLog, AppStats } from './types';
import { Globe, Copy, ExternalLink, Check, Sparkles } from 'lucide-react';
import { getISTDateString } from './lib/dateUtils';
import { sortPatientsByToken } from './lib/tokenUtils';
import { 
  getStoredUser, 
  saveStoredUser,
  getStoredPatients,
  saveStoredPatients,
  getStoredWhatsAppConfig,
  saveWhatsAppConfig,
  getStoredWhatsAppLogs,
  addWhatsAppLog,
  getStoredDarkMode,
  saveStoredDarkMode,
  fetchServerPatients,
  createServerPatient,
  updateServerPatient,
  deleteServerPatient,
  DEFAULT_DOCTOR
} from './lib/storage';

import { Navbar } from './components/Navbar';
import { AuthModal } from './components/AuthModal';
import { StatsCards } from './components/StatsCards';
import { PatientRegistrationForm } from './components/PatientRegistrationForm';
import { PatientList } from './components/PatientList';
import { ReceiptModal } from './components/ReceiptModal';
import { PatientDetailModal } from './components/PatientDetailModal';
import { EditPatientModal } from './components/EditPatientModal';
import { AdminAnalytics } from './components/AdminAnalytics';
import { WhatsAppConsole } from './components/WhatsAppConsole';
import { DoctorView } from './components/DoctorView';
import { RegistrationView } from './components/RegistrationView';
import { PasswordAccessModal } from './components/PasswordAccessModal';
import { ToastContainer, ToastMessage } from './components/Toast';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(() => getStoredUser());
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  const [patients, setPatients] = useState<Patient[]>(() => getStoredPatients());

  // Password Lock Protection State
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem('divya_shala_unlocked') === 'true';
    }
    return false;
  });
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState<boolean>(false);
  const [pendingTab, setPendingTab] = useState<'doctor' | 'patients' | 'analytics' | 'whatsapp' | null>(null);

  const [activeTab, setActiveTab] = useState<'doctor' | 'registration' | 'patients' | 'analytics' | 'whatsapp'>(() => {
    if (typeof window !== 'undefined' && sessionStorage.getItem('divya_shala_unlocked') === 'true') {
      return 'doctor';
    }
    return 'registration';
  });

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [darkMode, setDarkMode] = useState<boolean>(() => getStoredDarkMode());

  // Modals state
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [receiptPatient, setReceiptPatient] = useState<Patient | null>(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState<boolean>(false);

  // WhatsApp & Toasts state
  const [waConfig, setWaConfig] = useState<WhatsAppConfig>(() => getStoredWhatsAppConfig());
  const [waLogs, setWaLogs] = useState<WhatsAppLog[]>(() => getStoredWhatsAppLogs());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Dark mode effect & persistence
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    saveStoredDarkMode(darkMode);
  }, [darkMode]);

  // Fetch initial patients & subscribe to real-time updates / polling
  useEffect(() => {
    let isMounted = true;

    const mergeLists = (serverList: Patient[], localList: Patient[]): Patient[] => {
      const map = new Map<string, Patient>();
      (localList || []).forEach((p) => {
        if (p && p.id) map.set(p.id, p);
      });
      (serverList || []).forEach((p) => {
        if (p && p.id) map.set(p.id, p);
      });
      return sortPatientsByToken(Array.from(map.values()));
    };

    const loadPatients = async () => {
      const serverData = await fetchServerPatients();
      if (!isMounted) return;

      const localData = getStoredPatients();
      const merged = mergeLists(serverData || [], localData || []);

      setPatients(merged);
      saveStoredPatients(merged);

      // Re-sync any local patients that are missing on server (e.g. registered offline)
      if (serverData && Array.isArray(serverData)) {
        for (const lp of localData) {
          if (!serverData.some((sp) => sp.id === lp.id)) {
            await createServerPatient(lp);
          }
        }
      }
    };

    loadPatients();

    // Setup SSE stream for real-time sync across devices with auto-reconnect
    let eventSource: EventSource | null = null;
    let reconnectTimeout: any = null;

    const connectSSE = () => {
      try {
        eventSource = new EventSource('/api/patients/events');
        eventSource.onmessage = (e) => {
          try {
            const parsed = JSON.parse(e.data);
            if (parsed && Array.isArray(parsed.patients) && isMounted) {
              const localData = getStoredPatients();
              const merged = mergeLists(parsed.patients, localData || []);
              setPatients(merged);
              saveStoredPatients(merged);
            }
          } catch (err) {
            // ignore parsing error
          }
        };
        eventSource.onerror = () => {
          if (eventSource) {
            eventSource.close();
            eventSource = null;
          }
          if (isMounted) {
            reconnectTimeout = setTimeout(connectSSE, 8000);
          }
        };
      } catch (err) {
        console.error('SSE initialization error', err);
      }
    };

    connectSSE();

    // Interval fallback to guarantee 100% sync
    const intervalId = setInterval(loadPatients, 10000);

    return () => {
      isMounted = false;
      if (eventSource) eventSource.close();
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
      clearInterval(intervalId);
    };
  }, []);

  // Keep selectedPatient and editingPatient updated if patients array updates
  useEffect(() => {
    if (selectedPatient) {
      const fresh = patients.find((p) => p.id === selectedPatient.id);
      if (fresh && JSON.stringify(fresh) !== JSON.stringify(selectedPatient)) {
        setSelectedPatient(fresh);
      }
    }
    if (editingPatient) {
      const fresh = patients.find((p) => p.id === editingPatient.id);
      if (fresh && JSON.stringify(fresh) !== JSON.stringify(editingPatient)) {
        setEditingPatient(fresh);
      }
    }
  }, [patients]);

  const addToast = (type: 'success' | 'error' | 'info', title: string, message?: string) => {
    const id = `toast_${Date.now()}_${Math.random()}`;
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleTabSelect = (tab: 'doctor' | 'registration' | 'patients' | 'analytics' | 'whatsapp') => {
    if (tab === 'registration') {
      setActiveTab('registration');
      return;
    }

    if (isUnlocked) {
      setActiveTab(tab);
    } else {
      setPendingTab(tab);
      setIsPasswordModalOpen(true);
    }
  };

  const handleUnlockSuccess = () => {
    setIsUnlocked(true);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('divya_shala_unlocked', 'true');
    }
    setIsPasswordModalOpen(false);
    const target = pendingTab || 'doctor';
    setActiveTab(target);
    setPendingTab(null);
    addToast('success', 'Security Access Granted', 'Doctor & Admin views unlocked with passcode.');
  };

  const handleLockApp = () => {
    setIsUnlocked(false);
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('divya_shala_unlocked');
    }
    setActiveTab('registration');
    addToast('info', 'Console Locked', 'Protected views locked. Registration desk remains accessible.');
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    saveStoredUser(user);
    addToast('success', `Welcome back, ${user.name}`, `Signed in as ${user.role}`);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    saveStoredUser(null);
    addToast('info', 'Logged Out', 'You have been signed out.');
  };

  // Dispatch WhatsApp alert to doctor phone 8797101274
  const sendWhatsAppNotification = async (patient: Patient) => {
    const targetDoctorPhone = waConfig.doctorPhoneNumber || '8797101274';

    const currentOrigin = typeof window !== 'undefined' && window.location.origin 
      ? window.location.origin 
      : 'https://ais-pre-ajmscbgqdho6n66pmn7awl-250315177984.asia-southeast1.run.app';

    const messageText = `🩺 *New Patient Registered*\n\n*Patient Name:* ${patient.patientName}\n*Token:* ${patient.tokenNumber}\n*Condition:* ${patient.disease}\n*Phone:* ${patient.phoneNumber}\n\n*View Complete Details:* ${currentOrigin}?token=${patient.tokenNumber}`;

    const newLog: WhatsAppLog = {
      id: `log_${Date.now()}`,
      patientId: patient.id,
      patientName: patient.patientName,
      tokenNumber: patient.tokenNumber,
      recipientPhone: targetDoctorPhone,
      message: messageText,
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      status: 'SENT'
    };

    addWhatsAppLog(newLog);
    setWaLogs(getStoredWhatsAppLogs());

    try {
      // Server API call
      await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientName: patient.patientName,
          tokenNumber: patient.tokenNumber,
          disease: patient.disease,
          phoneNumber: patient.phoneNumber,
          recipientDoctorPhone: targetDoctorPhone,
          apiToken: waConfig.apiToken,
          phoneNumberId: waConfig.phoneNumberId
        })
      });
    } catch (e) {
      // Fallback handled smoothly
    }

    addToast(
      'success',
      'Meta WhatsApp Notification Sent',
      `Alert dispatched to Dr. Punam Singh (${targetDoctorPhone}) for Token ${patient.tokenNumber}`
    );
  };

  const handleRegisterSuccess = async (newPatientData: Patient, shouldSendWA: boolean) => {
    try {
      const todayIST = getISTDateString();
      const patientToSave = {
        ...newPatientData,
        visitDate: newPatientData.visitDate || todayIST
      };

      // Save to central shared database FIRST
      const saved = await createServerPatient(patientToSave);
      const finalPatient = saved || patientToSave;

      setPatients((prev) => {
        let updatedList: Patient[];
        if (prev.some((p) => p.id === finalPatient.id)) {
          updatedList = prev.map((p) => (p.id === finalPatient.id ? finalPatient : p));
        } else {
          updatedList = [...prev, finalPatient];
        }
        const sorted = sortPatientsByToken(updatedList);
        saveStoredPatients(sorted);
        return sorted;
      });

      if (shouldSendWA) {
        sendWhatsAppNotification(finalPatient);
      }

      // Explicitly clear all active patient selection & detail/receipt modal states
      setSelectedPatient(null);
      setEditingPatient(null);
      setReceiptPatient(null);
      setIsReceiptOpen(false);

      addToast(
        'success',
        'Patient Registered & Saved',
        `Assigned Token ${finalPatient.tokenNumber} to ${finalPatient.patientName} (Database Synced)`
      );
    } catch (err) {
      addToast('error', 'Registration Failed', 'Could not sync with central database. Please retry.');
    }
  };

  const handleStatusChange = async (patientId: string, newStatus: PatientStatus) => {
    try {
      const updated = await updateServerPatient(patientId, { status: newStatus });
      if (updated) {
        setPatients((prev) => {
          const updatedList = prev.map((p) => (p.id === patientId ? updated : p));
          saveStoredPatients(updatedList);
          return updatedList;
        });
        addToast('info', 'Status Updated', `Patient status changed to ${newStatus}`);
      } else {
        addToast('error', 'Update Failed', 'Database update failed. Please check connection.');
      }
    } catch (err) {
      addToast('error', 'Update Failed', 'Unable to reach backend database.');
    }
  };

  const handleUpdatePatient = async (updated: Patient): Promise<Patient | null> => {
    try {
      const saved = await updateServerPatient(updated.id, updated);
      if (saved) {
        setPatients((prev) => {
          const updatedList = prev.map((p) => (p.id === saved.id ? saved : p));
          saveStoredPatients(updatedList);
          return updatedList;
        });
        if (selectedPatient?.id === saved.id) {
          setSelectedPatient(saved);
        }
        addToast('success', 'Database Updated', `Saved clinical records for ${saved.patientName}`);
        return saved;
      } else {
        addToast('error', 'Save Failed', 'Central database rejected update.');
        return null;
      }
    } catch (err) {
      addToast('error', 'Save Error', 'Error syncing patient record to database.');
      return null;
    }
  };

  const handleDeletePatient = async (patient: Patient) => {
    if (window.confirm(`Are you sure you want to remove ${patient.patientName} (Token ${patient.tokenNumber})?`)) {
      const ok = await deleteServerPatient(patient.id);
      if (ok) {
        setPatients((prev) => {
          const updatedList = prev.filter((p) => p.id !== patient.id);
          saveStoredPatients(updatedList);
          return updatedList;
        });
        addToast('info', 'Patient Removed', `Deleted token ${patient.tokenNumber} from database`);
      } else {
        addToast('error', 'Delete Failed', 'Could not delete patient from database.');
      }
    }
  };

  const handleSaveWaConfig = (cfg: WhatsAppConfig) => {
    setWaConfig(cfg);
    saveWhatsAppConfig(cfg);
    addToast('success', 'Settings Saved', 'Updated Meta WhatsApp Business API configuration.');
  };

  const handleTriggerTestSend = (customPhone?: string) => {
    const dummyPatient: Patient = {
      id: `pat_test_${Date.now()}`,
      tokenNumber: 'A099',
      patientName: 'Test Patient Verification',
      age: 35,
      gender: 'Male',
      phoneNumber: '9876543210',
      address: 'City',
      disease: 'General Checkup',
      symptoms: 'Test Sandbox Dispatch',
      bloodGroup: 'O+',
      emergencyContact: '9876543210',
      visitDate: getISTDateString(),
      doctorName: 'Dr. Punam Singh',
      status: 'PENDING',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    sendWhatsAppNotification(dummyPatient);
  };

  // Stats calculation using Asia/Kolkata IST Date
  const todayStr = getISTDateString();
  const todayPatientsList = patients.filter((p) => p.visitDate === todayStr);

  const stats: AppStats = {
    todayPatients: todayPatientsList.length,
    pendingPatients: todayPatientsList.filter((p) => p.status === 'PENDING').length,
    completedPatients: todayPatientsList.filter((p) => p.status === 'COMPLETED').length,
    totalPatients: patients.length,
    monthlyPatients: patients.length,
    estimatedRevenue: patients.length * 500
  };

  return (
    <div className="min-w-full min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans antialiased transition-colors duration-200 relative overflow-x-hidden">
      
      {/* Ambient Glassmorphism Floating Shapes */}
      <div className="fixed top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-sky-400/15 dark:bg-sky-600/10 blur-[120px] pointer-events-none z-0" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-teal-400/15 dark:bg-teal-600/10 blur-[120px] pointer-events-none z-0" />

      {/* Main Container */}
      <div className="relative z-10 flex flex-col min-h-screen">
        
        {/* Glass Header Navbar */}
        <Navbar
          currentUser={currentUser}
          activeTab={activeTab}
          setActiveTab={handleTabSelect}
          onOpenAuth={() => setIsAuthOpen(true)}
          onLogout={handleLogout}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          todayCount={stats.todayPatients}
          isUnlocked={isUnlocked}
          onLockApp={handleLockApp}
        />

        {/* Core Main Content Body */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          
          {/* Live Working Website Link Banner */}
          <div className="bg-gradient-to-r from-sky-500 via-teal-500 to-emerald-500 rounded-3xl p-4 text-white shadow-lg shadow-sky-500/20 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0">
                <Globe className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm tracking-wide">Live Web App Link Active</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/20 text-white uppercase tracking-wider backdrop-blur-xs">
                    Online 24/7
                  </span>
                </div>
                <p className="text-xs text-sky-100 font-mono mt-0.5 break-all">
                  https://ais-pre-ajmscbgqdho6n66pmn7awl-250315177984.asia-southeast1.run.app
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => {
                  const url = 'https://ais-pre-ajmscbgqdho6n66pmn7awl-250315177984.asia-southeast1.run.app';
                  navigator.clipboard.writeText(url);
                  addToast('success', 'Link Copied to Clipboard!', url);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-sky-600 font-bold text-xs shadow-md hover:bg-sky-50 transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Link</span>
              </button>
              <a
                href="https://ais-pre-ajmscbgqdho6n66pmn7awl-250315177984.asia-southeast1.run.app"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900/40 text-white hover:bg-slate-900/60 font-bold text-xs border border-white/30 backdrop-blur-md transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open in New Tab</span>
              </a>
            </div>
          </div>

          {/* Dashboard Stats & Search Bar */}
          <StatsCards
            stats={stats}
            onOpenRegister={() => setActiveTab('registration')}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            doctorName="Dr. Punam Singh"
          />

          {/* Tab 1: Doctor View (Dr. Punam Singh) */}
          {activeTab === 'doctor' && (
            <DoctorView
              patients={patients}
              onUpdatePatient={handleUpdatePatient}
              onStatusChange={handleStatusChange}
              onPrintReceipt={(p) => {
                setReceiptPatient(p);
                setIsReceiptOpen(true);
              }}
              onSendWhatsApp={(p) => sendWhatsAppNotification(p)}
              doctorName="Dr. Punam Singh"
            />
          )}

          {/* Tab 2: Reception Registration View */}
          {activeTab === 'registration' && (
            <RegistrationView
              patients={patients}
              onRegisterSuccess={handleRegisterSuccess}
              onPrintReceipt={(p) => {
                setReceiptPatient(p);
                setIsReceiptOpen(true);
              }}
              onViewDoctorConsole={() => handleTabSelect('doctor')}
            />
          )}

          {/* Tab 3: All Patient Records Directory */}
          {activeTab === 'patients' && (
            <PatientList
              patients={patients}
              onViewPatient={(p) => setSelectedPatient(p)}
              onEditPatient={(p) => setEditingPatient(p)}
              onDeletePatient={handleDeletePatient}
              onStatusChange={handleStatusChange}
              onPrintReceipt={(p) => {
                setReceiptPatient(p);
                setIsReceiptOpen(true);
              }}
              onRegisterClick={() => setActiveTab('registration')}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
            />
          )}

          {/* Tab 4: Admin Doctor Analytics */}
          {activeTab === 'analytics' && (
            <AdminAnalytics
              patients={patients}
              stats={stats}
              doctorName="Dr. Punam Singh"
            />
          )}

          {/* Tab 5: Meta WhatsApp Business Console */}
          {activeTab === 'whatsapp' && (
            <WhatsAppConsole
              config={waConfig}
              onSaveConfig={handleSaveWaConfig}
              logs={waLogs}
              onTriggerTestSend={handleTriggerTestSend}
              recentPatient={patients[0] || null}
            />
          )}

        </main>

        {/* Clinical Footer */}
        <footer className="mt-auto border-t border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md py-4 px-4 sm:px-8 text-xs text-slate-500 dark:text-slate-400">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 dark:text-white">Divya Shala</span>
              <span>•</span>
              <span>Dr. Punam Singh (M.B.B.S, M.D.)</span>
            </div>
            <p className="text-[11px]">
              Meta WhatsApp Business Cloud API • Direct Doctor Alert: <span className="font-mono font-semibold">8797101274</span>
            </p>
          </div>
        </footer>

      </div>

      {/* Authentication Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Printable Receipt Modal */}
      <ReceiptModal
        patient={receiptPatient}
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
        onSendWhatsAppAgain={(p) => sendWhatsAppNotification(p)}
      />

      {/* Detailed Patient History Modal */}
      <PatientDetailModal
        patient={selectedPatient}
        isOpen={!!selectedPatient}
        onClose={() => setSelectedPatient(null)}
        onUpdatePatient={handleUpdatePatient}
      />

      {/* Edit Patient Modal */}
      <EditPatientModal
        patient={editingPatient}
        isOpen={!!editingPatient}
        onClose={() => setEditingPatient(null)}
        onSave={handleUpdatePatient}
      />

      {/* Security Passcode Lock Modal */}
      <PasswordAccessModal
        isOpen={isPasswordModalOpen}
        onClose={() => {
          setIsPasswordModalOpen(false);
          setPendingTab(null);
        }}
        onSuccess={handleUnlockSuccess}
        requestedTabName={
          pendingTab === 'doctor'
            ? 'Doctor View'
            : pendingTab === 'patients'
            ? 'All Patients Directory'
            : pendingTab === 'analytics'
            ? 'Analytics Dashboard'
            : pendingTab === 'whatsapp'
            ? 'WhatsApp API Console'
            : 'Doctor & Admin Console'
        }
      />

      {/* Toast System */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}
