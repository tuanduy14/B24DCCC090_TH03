import { request } from 'umi';
import type { Appointment } from '@/models/lichhen/typings';
import type { AppointmentStatus } from '@/constants/lichhen';

export async function queryAppointments(): Promise<Appointment[]> {
  return request('/api/lichhen/appointments', { method: 'GET' });
}

export async function addAppointment(
  data: Omit<Appointment, 'id' | 'createdAt' | 'status'>,
): Promise<Appointment> {
  return request('/api/lichhen/appointments', { method: 'POST', data });
}

export async function updateAppointment(
  id: string,
  data: Partial<Appointment>,
): Promise<Appointment> {
  return request(`/api/lichhen/appointments/${id}`, { method: 'PUT', data });
}

export async function changeAppointmentStatus(
  id: string,
  status: AppointmentStatus,
): Promise<void> {
  return request(`/api/lichhen/appointments/${id}/status`, {
    method: 'PATCH',
    data: { status },
  });
}

export async function removeAppointment(id: string): Promise<void> {
  return request(`/api/lichhen/appointments/${id}`, { method: 'DELETE' });
}