import { AppointmentStatus } from '@/constants/lichhen';

export interface WorkSchedule {
  dayOfWeek: number; // 0=CN, 1=T2 ... 6=T7
  startTime: string; // 'HH:mm'
  endTime: string;   // 'HH:mm'
}

export interface Employee {
  id: string;
  name: string;
  phone: string;
  email: string;
  avatar?: string;
  specialization: string;
  maxClientsPerDay: number;
  workSchedule: WorkSchedule[];
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface Service {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  duration: number; // phút
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface Appointment {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  employeeId: string;
  serviceId: string;
  startTime: string; // ISO string
  endTime: string;   // ISO string
  status: AppointmentStatus;
  note?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  appointmentId: string;
  employeeId: string;
  serviceId: string;
  customerName: string;
  rating: number; // 1-5
  comment: string;
  employeeReply: string;
  createdAt: string;
}

// ---- Model States ----
export interface EmployeeModelState {
  list: Employee[];
  loading: boolean;
  currentItem: Employee | null;
}

export interface ServiceModelState {
  list: Service[];
  loading: boolean;
  currentItem: Service | null;
}

export interface AppointmentModelState {
  list: Appointment[];
  loading: boolean;
  currentItem: Appointment | null;
  conflictError: string | null;
}

export interface ReviewModelState {
  list: Review[];
  loading: boolean;
  currentItem: Review | null;
}