
export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  onboardingComplete: boolean;
  // Optional onboarding fields
  dateOfBirth?: string;
  gender?: 'Male' | 'Female' | 'Non-binary' | 'Prefer not to say';
  height?: string; // in cm
  weight?: string; // in kg
  allergies?: string;
  medications?: string;
  conditions?: string;
  primaryGoal?: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  location: string;
  availability: string[];
  bio: string;
  avatarUrl: string;
  calendlyUrl: string;
}

export interface Document {
  id: string;
  fileName: string;
  fileType: 'PDF' | 'JPG' | 'PNG';
  uploadDate: string;
  extractedText: string;
  tags: string[];
  fileUrl: string;
}

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'doctor';
  timestamp: number;
}

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  time: string;
}

export interface Appointment {
  id: string;
  doctorName: string;
  specialty: string;
  date: string;
  time: string;
}

export interface StepData {
  date: string;
  steps: number;
}