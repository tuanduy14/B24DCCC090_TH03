import type { Effect, Reducer } from 'umi';
import { generateId } from '@/utils/lichhen';
import type { Employee, EmployeeModelState } from './typings';

const initialEmployees: Employee[] = [
  {
    id: 'emp_001',
    name: 'Nguyễn Văn An',
    phone: '0901234567',
    email: 'an.nguyen@spa.com',
    specialization: 'Cắt tóc nam',
    maxClientsPerDay: 8,
    workSchedule: [
      { dayOfWeek: 1, startTime: '09:00', endTime: '17:00' },
      { dayOfWeek: 2, startTime: '09:00', endTime: '17:00' },
      { dayOfWeek: 3, startTime: '09:00', endTime: '17:00' },
      { dayOfWeek: 4, startTime: '09:00', endTime: '17:00' },
      { dayOfWeek: 5, startTime: '09:00', endTime: '17:00' },
    ],
    status: 'active',
    createdAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'emp_002',
    name: 'Trần Thị Bích',
    phone: '0912345678',
    email: 'bich.tran@spa.com',
    specialization: 'Chăm sóc da mặt',
    maxClientsPerDay: 6,
    workSchedule: [
      { dayOfWeek: 2, startTime: '10:00', endTime: '18:00' },
      { dayOfWeek: 3, startTime: '10:00', endTime: '18:00' },
      { dayOfWeek: 4, startTime: '10:00', endTime: '18:00' },
      { dayOfWeek: 5, startTime: '10:00', endTime: '18:00' },
      { dayOfWeek: 6, startTime: '09:00', endTime: '17:00' },
    ],
    status: 'active',
    createdAt: '2024-01-02T00:00:00.000Z',
  },
  {
    id: 'emp_003',
    name: 'Lê Minh Tuấn',
    phone: '0923456789',
    email: 'tuan.le@spa.com',
    specialization: 'Massage trị liệu',
    maxClientsPerDay: 5,
    workSchedule: [
      { dayOfWeek: 1, startTime: '08:00', endTime: '16:00' },
      { dayOfWeek: 3, startTime: '08:00', endTime: '16:00' },
      { dayOfWeek: 5, startTime: '08:00', endTime: '16:00' },
      { dayOfWeek: 6, startTime: '09:00', endTime: '17:00' },
      { dayOfWeek: 0, startTime: '09:00', endTime: '15:00' },
    ],
    status: 'active',
    createdAt: '2024-01-03T00:00:00.000Z',
  },
];

export interface EmployeeModelType {
  namespace: 'employee';
  state: EmployeeModelState;
  effects: {
    fetchList: Effect;
    create: Effect;
    update: Effect;
    remove: Effect;
  };
  reducers: {
    save: Reducer<EmployeeModelState>;
    addEmployee: Reducer<EmployeeModelState>;
    updateEmployee: Reducer<EmployeeModelState>;
    deleteEmployee: Reducer<EmployeeModelState>;
    setCurrentItem: Reducer<EmployeeModelState>;
  };
}

const EmployeeModel: EmployeeModelType = {
  namespace: 'employee',

  state: {
    list: initialEmployees,
    loading: false,
    currentItem: null,
  },

  effects: {
    *fetchList(_, { put }) {
      yield put({ type: 'save', payload: { loading: false } });
    },
    *create({ payload }, { put }) {
      yield put({ type: 'addEmployee', payload });
    },
    *update({ payload }, { put }) {
      yield put({ type: 'updateEmployee', payload });
    },
    *remove({ payload }, { put }) {
      yield put({ type: 'deleteEmployee', payload });
    },
  },

  reducers: {
    save(state, { payload }) {
      return { ...state, ...payload };
    },
    addEmployee(state, { payload }) {
      const newItem: Employee = {
        ...payload,
        id: generateId(),
        createdAt: new Date().toISOString(),
        status: 'active',
        workSchedule: payload.workSchedule ?? [],
      };
      return { ...state, list: [...state.list, newItem] };
    },
    updateEmployee(state, { payload }) {
      return {
        ...state,
        list: state.list.map((emp) =>
          emp.id === payload.id ? { ...emp, ...payload } : emp,
        ),
      };
    },
    deleteEmployee(state, { payload: id }) {
      return { ...state, list: state.list.filter((emp) => emp.id !== id) };
    },
    setCurrentItem(state, { payload }) {
      return { ...state, currentItem: payload };
    },
  },
};

export default EmployeeModel;
