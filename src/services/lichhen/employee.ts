import { request } from 'umi';
import type { Employee } from '@/models/lichhen/typings';

/** Lấy danh sách nhân viên */
export async function queryEmployees(): Promise<Employee[]> {
  return request('/api/lichhen/employees', { method: 'GET' });
}

/** Thêm nhân viên mới */
export async function addEmployee(data: Omit<Employee, 'id' | 'createdAt'>): Promise<Employee> {
  return request('/api/lichhen/employees', { method: 'POST', data });
}

/** Cập nhật nhân viên */
export async function updateEmployee(id: string, data: Partial<Employee>): Promise<Employee> {
  return request(`/api/lichhen/employees/${id}`, { method: 'PUT', data });
}

/** Xóa nhân viên */
export async function removeEmployee(id: string): Promise<void> {
  return request(`/api/lichhen/employees/${id}`, { method: 'DELETE' });
}


================================================================
FILE: src/services/lichhen/service.ts
================================================================
// ============================================================
// SERVICE: lichhen/service  →  src/services/lichhen/service.ts
// ============================================================

import { request } from 'umi';
import type { Service } from '@/models/lichhen/typings';

export async function queryServices(): Promise<Service[]> {
  return request('/api/lichhen/services', { method: 'GET' });
}

export async function addService(data: Omit<Service, 'id' | 'createdAt'>): Promise<Service> {
  return request('/api/lichhen/services', { method: 'POST', data });
}

export async function updateService(id: string, data: Partial<Service>): Promise<Service> {
  return request(`/api/lichhen/services/${id}`, { method: 'PUT', data });
}

export async function removeService(id: string): Promise<void> {
  return request(`/api/lichhen/services/${id}`, { method: 'DELETE' });
}
