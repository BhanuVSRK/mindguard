import { User, Appointment, Document } from "../types";

const API_BASE = "/api";

const getHeaders = () => {
  const user = localStorage.getItem("user");
  const userId = user ? JSON.parse(user).id : "";
  return {
    "Content-Type": "application/json",
    "x-user-id": userId.toString(),
  };
};

export const api = {
  async signup(data: any) {
    const res = await fetch(`${API_BASE}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Signup failed");
    return res.json();
  },

  async login(data: any) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Login failed");
    return res.json();
  },

  async getAppointments(): Promise<Appointment[]> {
    const res = await fetch(`${API_BASE}/appointments`, { headers: getHeaders() });
    return res.json();
  },

  async bookAppointment(data: any) {
    const res = await fetch(`${API_BASE}/appointments`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async getPrescriptions(): Promise<any[]> {
    const res = await fetch(`${API_BASE}/prescriptions`, { headers: getHeaders() });
    return res.json();
  },

  async getScans(): Promise<any[]> {
    const res = await fetch(`${API_BASE}/scans`, { headers: getHeaders() });
    return res.json();
  },

  async uploadScan(file: File, type: string) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("scan_type", type);
    const user = localStorage.getItem("user");
    const userId = user ? JSON.parse(user).id : "";
    
    const res = await fetch(`${API_BASE}/scans`, {
      method: "POST",
      headers: { "x-user-id": userId.toString() },
      body: formData,
    });
    return res.json();
  },

  async getCheckins(): Promise<string[]> {
    const res = await fetch(`${API_BASE}/checkins`, { headers: getHeaders() });
    return res.json();
  },

  async checkin(date: string) {
    const res = await fetch(`${API_BASE}/checkins`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ date }),
    });
    return res.json();
  },

  async uploadDocument(file: File, category: string) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("category", category);
    const user = localStorage.getItem("user");
    const userId = user ? JSON.parse(user).id : "";
    
    const res = await fetch(`${API_BASE}/documents`, {
      method: "POST",
      headers: { "x-user-id": userId.toString() },
      body: formData,
    });
    return res.json();
  },

  async getDocuments(): Promise<Document[]> {
    const res = await fetch(`${API_BASE}/documents`, { headers: getHeaders() });
    return res.json();
  },

  async getWalletBalance(): Promise<{ balance: number }> {
    const res = await fetch(`${API_BASE}/wallet`, { headers: getHeaders() });
    return res.json();
  },

  async payWithWallet(amount: number) {
    const res = await fetch(`${API_BASE}/wallet/pay`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ amount }),
    });
    return res.json();
  },

  async getContacts(): Promise<any[]> {
    const res = await fetch(`${API_BASE}/contacts`, { headers: getHeaders() });
    return res.json();
  },

  async addContact(data: { name: string; mobile: string; email: string }) {
    const res = await fetch(`${API_BASE}/contacts`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async notifyEmergency(mood: string, explanation: string) {
    const res = await fetch(`${API_BASE}/emergency/notify`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ mood, explanation }),
    });
    return res.json();
  },
};
