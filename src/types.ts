export interface User {
  id: number;
  email: string;
  name: string;
  wallet_balance: number;
  has_contacts: boolean;
}

export interface Contact {
  id: number;
  name: string;
  mobile: string;
  email: string;
}

export interface Appointment {
  id: number;
  hospital_name: string;
  hospital_address: string;
  doctor_type?: string;
  doctor_name?: string;
  problem_description?: string;
  appointment_type?: 'Online' | 'Offline';
  severity?: 'Normal' | 'Severe';
  status: string;
  date: string;
}

export interface Prescription {
  id: number;
  medicine_name: string;
  dosage: string;
  timing: string;
  duration_days: number;
  prescribed_date: string;
}

export interface Document {
  id: number;
  filename: string;
  category: string;
  upload_date: string;
}

export interface Hospital {
  name: string;
  address: string;
  placeId?: string;
}

