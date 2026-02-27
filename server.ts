import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import multer from "multer";

const db = new Database("mindguard.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    name TEXT,
    wallet_balance REAL DEFAULT 1000.0
  );

  CREATE TABLE IF NOT EXISTS contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    name TEXT,
    mobile TEXT,
    email TEXT,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    hospital_name TEXT,
    hospital_address TEXT,
    doctor_type TEXT,
    doctor_name TEXT,
    problem_description TEXT,
    appointment_type TEXT, -- 'Online' or 'Offline'
    severity TEXT, -- 'Normal' or 'Severe'
    status TEXT DEFAULT 'Pending',
    date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS prescriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    medicine_name TEXT,
    dosage TEXT,
    timing TEXT, -- e.g., 'Morning', 'Evening'
    duration_days INTEGER DEFAULT 7,
    prescribed_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    filename TEXT,
    category TEXT, -- 'Sugar', 'Thyroid', 'BP', 'Blood', 'Other'
    upload_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS checkins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    date TEXT,
    visited INTEGER DEFAULT 1,
    UNIQUE(user_id, date),
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    filename TEXT,
    upload_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );
`);

const app = express();
app.use(express.json());

// Simple Auth Middleware (for hackathon demo purposes, we'll use a simple header)
const getUserId = (req: express.Request) => {
  return req.headers["x-user-id"] ? parseInt(req.headers["x-user-id"] as string) : null;
};

// --- API Routes ---

// Auth
app.post("/api/auth/signup", (req, res) => {
  const { email, password, name } = req.body;
  try {
    const info = db.prepare("INSERT INTO users (email, password, name) VALUES (?, ?, ?)").run(email, password, name);
    res.json({ id: info.lastInsertRowid, name, email });
  } catch (e) {
    res.status(400).json({ error: "User already exists or invalid data" });
  }
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare("SELECT * FROM users WHERE email = ? AND password = ?").get(email, password) as any;
  if (user) {
    res.json({ id: user.id, name: user.name, email: user.email });
  } else {
    res.status(401).json({ error: "Invalid credentials" });
  }
});

// Appointments
app.get("/api/appointments", (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  const appointments = db.prepare("SELECT * FROM appointments WHERE user_id = ? ORDER BY date DESC").all(userId);
  res.json(appointments);
});

app.post("/api/appointments", (req, res) => {
  const userId = getUserId(req);
  const { hospital_name, hospital_address, doctor_type, doctor_name, problem_description, appointment_type, severity } = req.body;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  const info = db.prepare("INSERT INTO appointments (user_id, hospital_name, hospital_address, doctor_type, doctor_name, problem_description, appointment_type, severity) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").run(userId, hospital_name, hospital_address, doctor_type, doctor_name, problem_description, appointment_type, severity);
  res.json({ id: info.lastInsertRowid, hospital_name, status: "Pending" });
});

// Prescriptions
app.get("/api/prescriptions", (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  const data = db.prepare("SELECT * FROM prescriptions WHERE user_id = ? ORDER BY prescribed_date DESC").all(userId);
  res.json(data);
});

// Documents
const upload = multer({ dest: "uploads/" });

// Scans
app.post("/api/scans", upload.single("file"), (req: any, res) => {
  const userId = getUserId(req);
  const { scan_type } = req.body;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  db.prepare("INSERT INTO scans (user_id, filename, scan_type) VALUES (?, ?, ?)").run(userId, req.file.originalname, scan_type);
  res.json({ success: true });
});

app.get("/api/scans", (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  const data = db.prepare("SELECT * FROM scans WHERE user_id = ?").all(userId);
  res.json(data);
});

// Check-ins
app.get("/api/checkins", (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  const checkins = db.prepare("SELECT date FROM checkins WHERE user_id = ?").all(userId);
  res.json(checkins.map((c: any) => c.date));
});

app.post("/api/checkins", (req, res) => {
  const userId = getUserId(req);
  const { date } = req.body; // YYYY-MM-DD
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  try {
    db.prepare("INSERT OR IGNORE INTO checkins (user_id, date) VALUES (?, ?)").run(userId, date);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: "Failed to check in" });
  }
});

// Health Documents
app.post("/api/documents", upload.single("file"), (req: any, res) => {
  const userId = getUserId(req);
  const { category } = req.body;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  
  db.prepare("INSERT INTO documents (user_id, filename, category) VALUES (?, ?, ?)").run(userId, req.file.originalname, category || 'Other');
  res.json({ success: true, filename: req.file.originalname });
});

app.get("/api/documents", (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  const docs = db.prepare("SELECT * FROM documents WHERE user_id = ? ORDER BY upload_date DESC").all(userId);
  res.json(docs);
});

// Wallet
app.get("/api/wallet", (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  const user = db.prepare("SELECT wallet_balance FROM users WHERE id = ?").get(userId);
  res.json({ balance: user.wallet_balance });
});

app.post("/api/wallet/pay", (req, res) => {
  const userId = getUserId(req);
  const { amount } = req.body;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  
  const user = db.prepare("SELECT wallet_balance FROM users WHERE id = ?").get(userId);
  if (user.wallet_balance < amount) {
    return res.status(400).json({ error: "Insufficient balance" });
  }
  
  db.prepare("UPDATE users SET wallet_balance = wallet_balance - ? WHERE id = ?").run(amount, userId);
  res.json({ success: true, newBalance: user.wallet_balance - amount });
});

// Contacts
app.get("/api/contacts", (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  const contacts = db.prepare("SELECT * FROM contacts WHERE user_id = ?").all(userId);
  res.json(contacts);
});

app.post("/api/contacts", (req, res) => {
  const userId = getUserId(req);
  const { name, mobile, email } = req.body;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  db.prepare("INSERT INTO contacts (user_id, name, mobile, email) VALUES (?, ?, ?, ?)").run(userId, name, mobile, email);
  res.json({ success: true });
});

// Emergency Notification (Simulated)
app.post("/api/emergency/notify", (req, res) => {
  const userId = getUserId(req);
  const { mood, explanation } = req.body;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  
  const contacts = db.prepare("SELECT * FROM contacts WHERE user_id = ?").all(userId);
  const user = db.prepare("SELECT name FROM users WHERE id = ?").get(userId);
  
  console.log(`[EMERGENCY] User ${user.name} is in critical state: ${mood}`);
  console.log(`[EMERGENCY] Sending alerts to ${contacts.length} contacts...`);
  
  contacts.forEach(c => {
    console.log(`[EMERGENCY] Sent SMS to ${c.mobile}: "URGENT: ${user.name} needs help. Mood detected: ${mood}. ${explanation}"`);
    console.log(`[EMERGENCY] Sent Email to ${c.email}: "Subject: Emergency Alert for ${user.name}"`);
  });
  
  res.json({ success: true, notifiedCount: contacts.length });
});

// --- Vite Integration ---

async function startServer() {
  const PORT = 3000;

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
