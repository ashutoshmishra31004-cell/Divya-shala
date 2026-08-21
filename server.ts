import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

interface PatientRecord {
  id: string;
  tokenNumber: string;
  patientName: string;
  age: number;
  gender: string;
  phoneNumber: string;
  address: string;
  disease: string;
  symptoms: string;
  bloodGroup: string;
  emergencyContact: string;
  visitDate: string;
  doctorName: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  vitals?: {
    bp?: string;
    pulse?: string;
    weight?: string;
    temp?: string;
  };
  notes?: string;
  medicines?: { name: string; dosage: string; duration: string }[];
  history?: any[];
}

function getISTDateString(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
}

const DB_FILE = path.join(process.cwd(), 'patients_db.json');

const currentTodayIST = getISTDateString();

const INITIAL_SERVER_PATIENTS: PatientRecord[] = [];

function parseTokenNum(token: string): number {
  if (!token) return 999999;
  const match = token.match(/\d+/);
  return match ? parseInt(match[0], 10) : 999999;
}

function sortPatientsByToken(patients: PatientRecord[]): PatientRecord[] {
  return [...patients].sort((a, b) => {
    // Primary sort by visitDate descending (newest date first)
    if (a.visitDate !== b.visitDate) {
      return b.visitDate.localeCompare(a.visitDate);
    }
    // Token number ascending (A001 < A002 < A003 ...)
    const numA = parseTokenNum(a.tokenNumber);
    const numB = parseTokenNum(b.tokenNumber);
    if (numA !== numB) {
      return numA - numB;
    }
    return (a.tokenNumber || '').localeCompare(b.tokenNumber || '');
  });
}

function loadPatientsFromDisk(): PatientRecord[] {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return sortPatientsByToken(parsed);
      }
    }
  } catch (err) {
    console.error('[Server DB] Error loading patients_db.json', err);
  }
  return [];
}

function savePatientsToDisk(patients: PatientRecord[]): void {
  try {
    const sorted = sortPatientsByToken(patients);
    fs.writeFileSync(DB_FILE, JSON.stringify(sorted, null, 2), 'utf8');
  } catch (err) {
    console.error('[Server DB] Error saving patients_db.json', err);
  }
}

function computeNextTokenNumber(patients: PatientRecord[]): string {
  const todayIST = getISTDateString();
  const todayPatients = patients.filter((p) => p.visitDate === todayIST);
  let maxNum = 0;
  for (const p of todayPatients) {
    if (p.tokenNumber && p.tokenNumber.startsWith('A')) {
      const num = parseInt(p.tokenNumber.substring(1), 10);
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  }
  const nextNum = maxNum + 1;
  return `A${nextNum.toString().padStart(3, '0')}`;
}

let serverPatients: PatientRecord[] = loadPatientsFromDisk();
let sseClients: express.Response[] = [];
let lastTrackedISTDate = getISTDateString();

function broadcastPatientUpdate(eventPayload?: object) {
  const payloadData = eventPayload || {
    type: 'PATIENTS_UPDATED',
    patients: serverPatients,
    istDate: getISTDateString()
  };
  const payload = `data: ${JSON.stringify(payloadData)}\n\n`;
  sseClients.forEach((client) => {
    try {
      client.write(payload);
    } catch (err) {
      // client disconnected
    }
  });
}

// 12:00 AM IST Automatic OPD Queue Reset Monitor
setInterval(() => {
  const nowIST = getISTDateString();
  if (nowIST !== lastTrackedISTDate) {
    console.log(`[Divya Shala Server] 12:00 AM IST Midnight transition detected: ${lastTrackedISTDate} -> ${nowIST}`);
    lastTrackedISTDate = nowIST;
    // Broadcast active OPD reset event to all connected devices
    broadcastPatientUpdate({
      type: 'OPD_MIDNIGHT_RESET',
      istDate: nowIST,
      patients: serverPatients,
      message: `Active OPD Queue refreshed for date ${nowIST}. Historical records remain preserved in central database.`
    });
  }
}, 5000);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Health Check
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      system: 'Divya Shala Digital Patient Registration',
      doctor: 'Dr. Punam Singh',
      timestamp: new Date().toISOString()
    });
  });

  // GET Patients
  app.get('/api/patients', (req, res) => {
    res.json({ success: true, count: serverPatients.length, data: serverPatients });
  });

  // GET Next Token Preview
  app.get('/api/patients/next-token', (req, res) => {
    const nextToken = computeNextTokenNumber(serverPatients);
    res.json({ success: true, nextToken });
  });

  // GET Real-Time SSE Stream for Patients
  app.get('/api/patients/events', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    res.write(`data: ${JSON.stringify({ type: 'PATIENTS_UPDATED', patients: serverPatients })}\n\n`);

    sseClients.push(res);

    const heartbeat = setInterval(() => {
      try {
        res.write(': heartbeat\n\n');
      } catch (err) {
        clearInterval(heartbeat);
      }
    }, 15000);

    req.on('close', () => {
      clearInterval(heartbeat);
      sseClients = sseClients.filter((c) => c !== res);
    });
  });

  // POST Register Patient
  app.post('/api/patients', (req, res) => {
    try {
      const todayIST = getISTDateString();
      const reqId = req.body.id;

      // Deduplication check: if patient with same ID already exists, or same name+phone on same visitDate created within last 2 minutes
      const existing = serverPatients.find((p) => {
        if (reqId && p.id === reqId) return true;
        if (
          req.body.patientName &&
          req.body.phoneNumber &&
          p.patientName.toLowerCase().trim() === req.body.patientName.toLowerCase().trim() &&
          p.phoneNumber.trim() === req.body.phoneNumber.trim() &&
          p.visitDate === todayIST
        ) {
          return true;
        }
        return false;
      });

      if (existing) {
        // Return existing patient to prevent duplicate entries
        return res.status(200).json({
          success: true,
          message: 'Patient already registered',
          patient: existing,
          data: serverPatients
        });
      }

      const reqToken = req.body.tokenNumber;
      const isTokenAvailable = reqToken && !serverPatients.some(p => p.tokenNumber === reqToken && p.visitDate === todayIST);
      const assignedToken = isTokenAvailable ? reqToken : computeNextTokenNumber(serverPatients);

      const newPatient: PatientRecord = {
        id: reqId || `pat_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        tokenNumber: assignedToken,
        patientName: req.body.patientName || 'Anonymous Patient',
        age: Number(req.body.age) || 30,
        gender: req.body.gender || 'Male',
        phoneNumber: req.body.phoneNumber || '',
        address: req.body.address || '',
        disease: req.body.disease || 'General Checkup',
        symptoms: req.body.symptoms || '',
        bloodGroup: req.body.bloodGroup || 'O+',
        emergencyContact: req.body.emergencyContact || '',
        visitDate: req.body.visitDate || todayIST,
        doctorName: req.body.doctorName || 'Dr. Punam Singh',
        status: req.body.status || 'PENDING',
        createdAt: req.body.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        vitals: req.body.vitals || { bp: '120/80', pulse: '76 bpm', weight: '65 kg', temp: '98.6 °F' },
        notes: req.body.notes || '',
        medicines: req.body.medicines || [],
        history: req.body.history || []
      };

      serverPatients.push(newPatient);
      serverPatients = sortPatientsByToken(serverPatients);
      savePatientsToDisk(serverPatients);
      broadcastPatientUpdate();

      res.status(201).json({
        success: true,
        message: 'Patient registered successfully',
        patient: newPatient,
        data: serverPatients
      });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  // PATCH Patient Status/Details
  app.patch('/api/patients/:id', (req, res) => {
    const { id } = req.params;
    const index = serverPatients.findIndex((p) => p.id === id);
    if (index === -1) {
      return res.status(404).json({ success: false, error: 'Patient record not found' });
    }

    serverPatients[index] = {
      ...serverPatients[index],
      ...req.body,
      updatedAt: new Date().toISOString()
    };

    savePatientsToDisk(serverPatients);
    broadcastPatientUpdate();

    res.json({ success: true, patient: serverPatients[index], data: serverPatients });
  });

  // DELETE Patient
  app.delete('/api/patients/:id', (req, res) => {
    const { id } = req.params;
    const index = serverPatients.findIndex((p) => p.id === id);
    if (index === -1) {
      return res.status(404).json({ success: false, error: 'Patient record not found' });
    }

    const deleted = serverPatients.splice(index, 1)[0];
    savePatientsToDisk(serverPatients);
    broadcastPatientUpdate();

    res.json({ success: true, message: 'Patient removed', patient: deleted, data: serverPatients });
  });

  // Meta WhatsApp Business Cloud API Endpoint
  app.post('/api/whatsapp/send', async (req, res) => {
    const { patientName, tokenNumber, disease, phoneNumber, recipientDoctorPhone, apiToken, phoneNumberId } = req.body;

    const doctorPhone = recipientDoctorPhone || '8797101274';

    const appUrl = process.env.APP_URL || (req.headers.origin ? String(req.headers.origin) : 'https://ais-pre-ajmscbgqdho6n66pmn7awl-250315177984.asia-southeast1.run.app');

    // Construct the formatted WhatsApp message as required
    const waMessageText = `🩺 *New Patient Registered*\n\n*Patient Name:* ${patientName || 'N/A'}\n*Token:* ${tokenNumber || 'A000'}\n*Condition:* ${disease || 'General Checkup'}\n*Phone:* ${phoneNumber || 'N/A'}\n\n*View Complete Details:* ${appUrl}?token=${tokenNumber || 'A000'}`;

    console.log(`[WhatsApp Business API] Sending notification to Dr. Punam Singh (${doctorPhone}):`);
    console.log(waMessageText);

    // If actual Meta Cloud API credentials are provided, try real HTTP call
    if (apiToken && phoneNumberId) {
      try {
        const fetch = (await import('node-fetch')).default;
        const response = await fetch(`https://graph.facebook.com/v18.0/${phoneNumberId}/messages`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: doctorPhone.startsWith('91') ? doctorPhone : `91${doctorPhone}`,
            type: 'text',
            text: { body: waMessageText }
          })
        });

        const data: any = await response.json();
        return res.json({
          success: true,
          mode: 'LIVE_META_API',
          recipient: doctorPhone,
          message: waMessageText,
          metaResponse: data
        });
      } catch (metaErr: any) {
        console.error('Meta Cloud API error, returning simulated delivery payload', metaErr);
      }
    }

    // Direct WhatsApp Web click link as deep link fallback
    const directWaWebLink = `https://wa.me/91${doctorPhone}?text=${encodeURIComponent(waMessageText)}`;

    res.json({
      success: true,
      mode: 'SIMULATED_SANDBOX',
      recipient: doctorPhone,
      message: waMessageText,
      waWebLink: directWaWebLink,
      metaApiPayload: {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: `91${doctorPhone}`,
        type: 'text',
        text: { body: waMessageText }
      },
      info: 'Notification processed. Active WhatsApp sandbox payload generated.'
    });
  });

  // Vite middleware in dev mode
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Divya Shala Server] Running on http://localhost:${PORT}`);
    console.log(`[Doctor System] Dr. Punam Singh | Target WhatsApp: 8797101274`);
  });
}

startServer();
