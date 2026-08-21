import React, { useState } from 'react';
import { WhatsAppConfig, WhatsAppLog, Patient } from '../types';
import { 
  MessageSquare, 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink, 
  Copy, 
  Settings, 
  RefreshCw,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Terminal
} from 'lucide-react';

interface WhatsAppConsoleProps {
  config: WhatsAppConfig;
  onSaveConfig: (c: WhatsAppConfig) => void;
  logs: WhatsAppLog[];
  onTriggerTestSend: (customDoctorPhone?: string) => void;
  recentPatient?: Patient | null;
}

export const WhatsAppConsole: React.FC<WhatsAppConsoleProps> = ({
  config,
  onSaveConfig,
  logs,
  onTriggerTestSend,
  recentPatient
}) => {
  const [doctorPhone, setDoctorPhone] = useState(config.doctorPhoneNumber || '8797101274');
  const [apiToken, setApiToken] = useState(config.apiToken || '');
  const [phoneNumberId, setPhoneNumberId] = useState(config.phoneNumberId || '');
  const [autoSend, setAutoSend] = useState(config.autoSendOnRegister ?? true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveConfig({
      doctorPhoneNumber: doctorPhone.trim(),
      apiToken: apiToken.trim(),
      phoneNumberId: phoneNumberId.trim(),
      autoSendOnRegister: autoSend,
      useMetaCloudApi: true
    });
  };

  const currentOrigin = typeof window !== 'undefined' && window.location.origin
    ? window.location.origin
    : 'https://ais-pre-ajmscbgqdho6n66pmn7awl-250315177984.asia-southeast1.run.app';

  const sampleMessage = `🩺 *New Patient Registered*\n\n*Patient Name:* ${recentPatient?.patientName || '[Patient Name]'}\n*Token:* ${recentPatient?.tokenNumber || 'A001'}\n*Condition:* ${recentPatient?.disease || '[Condition]'}\n*Phone:* ${recentPatient?.phoneNumber || '[Phone Number]'}\n\n*View Complete Details:* ${currentOrigin}?token=${recentPatient?.tokenNumber || 'A001'}`;

  const directWaWebLink = `https://wa.me/91${doctorPhone.trim() || '8797101274'}?text=${encodeURIComponent(sampleMessage)}`;

  const handleCopyMessage = (msg: string, id: string) => {
    navigator.clipboard.writeText(msg);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-sky-500/10 dark:from-emerald-950/40 dark:via-teal-950/40 dark:to-sky-950/40 p-6 rounded-3xl border border-emerald-100 dark:border-emerald-900/40">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500 text-white flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5" /> Meta WhatsApp Business API
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              Target Phone: 8797101274
            </span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white">
            Doctor Notification Sandbox & Log Inspector
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Automated WhatsApp notification service sending patient alerts to Dr. Punam Singh upon registration.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => onTriggerTestSend(doctorPhone)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-500/25 hover:opacity-95 transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Dispatch Test Notification</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: WhatsApp Config & Direct Trigger */}
        <div className="space-y-6">
          
          {/* Config Card */}
          <div className="p-6 rounded-3xl glass-card transition-all">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
              <Settings className="w-4 h-4 text-emerald-500" />
              WhatsApp Business API Settings
            </h3>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Doctor WhatsApp Phone Number
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 font-mono text-slate-400">+91</span>
                  <input
                    type="text"
                    required
                    value={doctorPhone}
                    onChange={(e) => setDoctorPhone(e.target.value)}
                    placeholder="8797101274"
                    className="w-full pl-12 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <span className="text-[10px] text-slate-400 block mt-1">
                  Preset to Dr. Punam Singh (8797101274)
                </span>
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Meta Cloud Phone Number ID (Optional)
                </label>
                <input
                  type="text"
                  value={phoneNumberId}
                  onChange={(e) => setPhoneNumberId(e.target.value)}
                  placeholder="e.g. 1092837465019"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Meta Permanent Access Token (Optional)
                </label>
                <input
                  type="password"
                  value={apiToken}
                  onChange={(e) => setApiToken(e.target.value)}
                  placeholder="EAAG..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono outline-none"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={autoSend}
                  onChange={(e) => setAutoSend(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Auto-send alert on patient registration
                </span>
              </label>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-emerald-500 text-white font-semibold shadow-md shadow-emerald-500/20 hover:opacity-90"
              >
                Save Configuration
              </button>
            </form>
          </div>

          {/* Quick Deep Link Card */}
          <div className="p-5 rounded-3xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60">
            <h4 className="text-xs font-bold text-emerald-900 dark:text-emerald-300 flex items-center gap-1.5 mb-2">
              <ExternalLink className="w-4 h-4 text-emerald-600" />
              1-Click Direct WhatsApp Web Fallback
            </h4>
            <p className="text-[11px] text-emerald-800 dark:text-emerald-400 mb-3 leading-relaxed">
              Click below to test sending the exact notification payload directly to Dr. Punam Singh's WhatsApp app.
            </p>
            <a
              href={directWaWebLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md hover:bg-emerald-700 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              Open WhatsApp Chat (+91 8797101274)
            </a>
          </div>

        </div>

        {/* Right Column: Live Notification Inspector & Sent Logs */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Format Specification Card */}
          <div className="p-6 rounded-3xl bg-slate-900 text-slate-100 shadow-xl border border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-widest text-emerald-400 flex items-center gap-2">
                <Terminal className="w-4 h-4" />
                Meta API Payload Specification
              </h3>
              <button
                onClick={() => handleCopyMessage(sampleMessage, 'sample')}
                className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
              >
                <Copy className="w-3.5 h-3.5" />
                {copiedId === 'sample' ? 'Copied!' : 'Copy Text'}
              </button>
            </div>

            <pre className="bg-slate-950 p-4 rounded-2xl text-xs font-mono text-emerald-300 whitespace-pre-wrap overflow-x-auto border border-slate-800/80 leading-relaxed">
              {sampleMessage}
            </pre>
          </div>

          {/* Dispatch Activity Logs */}
          <div className="p-6 rounded-3xl glass-card transition-all">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-sky-500" />
              Recent Meta WhatsApp Dispatch Logs ({logs.length})
            </h3>

            {logs.length === 0 ? (
              <p className="text-xs text-slate-400 italic p-4 text-center">
                No notification logs recorded yet. Register a patient or click "Dispatch Test Notification".
              </p>
            ) : (
              <div className="space-y-3">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          {log.tokenNumber}
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {log.patientName}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-400 font-mono">{log.timestamp}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                          {log.status}
                        </span>
                      </div>
                    </div>

                    <p className="font-mono text-[11px] text-slate-700 dark:text-slate-300 whitespace-pre-wrap bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800">
                      {log.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};
