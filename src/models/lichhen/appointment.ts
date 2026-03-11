import type { Effect, Reducer } from 'umi';
import moment from 'moment';
import { generateId, checkTimeConflict, calculateEndTime } from '@/utils/lichhen';
import type { Appointment, AppointmentModelState } from './typings';
import { AppointmentStatus } from '@/constants/lichhen';

const initialAppointments: Appointment[] = [
  {
    id: 'apt_001',
    customerName: 'Phạm Văn Hùng',
    customerPhone: '0934567890',
    customerEmail: 'hung.pham@gmail.com',
    employeeId: 'emp_001',
    serviceId: 'svc_001',
    startTime: moment().subtract(2, 'days').hour(10).minute(0).second(0).toISOString(),
    endTime: moment().subtract(2, 'days').hour(10).minute(30).second(0).toISOString(),
    status: AppointmentStatus.COMPLETED,
    note: 'Cắt ngắn theo kiểu undercut',
    createdAt: moment().subtract(3, 'days').toISOString(),
  },
  {
    id: 'apt_002',
    customerName: 'Hoàng Thị Mai',
    customerPhone: '0945678901',
    customerEmail: 'mai.hoang@gmail.com',
    employeeId: 'emp_002',
    serviceId: 'svc_003',
    startTime: moment().subtract(1, 'days').hour(14).minute(0).second(0).toISOString(),
    endTime: moment().subtract(1, 'days').hour(15).minute(0).second(0).toISOString(),
    status: AppointmentStatus.COMPLETED,
    note: '',
    createdAt: moment().subtract(2, 'days').toISOString(),
  },
  {
    id: 'apt_003',
    customerName: 'Đỗ Quang Minh',
    customerPhone: '0956789012',
    customerEmail: 'minh.do@gmail.com',
    employeeId: 'emp_003',
    serviceId: 'svc_004',
    startTime: moment().hour(9).minute(0).second(0).toISOString(),
    endTime: moment().hour(10).minute(0).second(0).toISOString(),
    status: AppointmentStatus.CONFIRMED,
    note: 'Đau vai gáy nhiều',
    createdAt: moment().subtract(1, 'days').toISOString(),
  },
  {
    id: 'apt_004',
    customerName: 'Vũ Thị Lan',
    customerPhone: '0967890123',
    customerEmail: 'lan.vu@gmail.com',
    employeeId: 'emp_002',
    serviceId: 'svc_006',
    startTime: moment().add(1, 'days').hour(10).minute(0).second(0).toISOString(),
    endTime: moment().add(1, 'days').hour(13).minute(0).second(0).toISOString(),
    status: AppointmentStatus.PENDING,
    note: 'Lần đầu trải nghiệm spa',
    createdAt: moment().toISOString(),
  },
  {
    id: 'apt_005',
    customerName: 'Trần Văn Bình',
    customerPhone: '0978901234',
    customerEmail: 'binh.tran@gmail.com',
    employeeId: 'emp_001',
    serviceId: 'svc_002',
    startTime: moment().add(2, 'days').hour(14).minute(0).second(0).toISOString(),
    endTime: moment().add(2, 'days').hour(15).minute(30).second(0).toISOString(),
    status: AppointmentStatus.PENDING,
    note: 'Nhuộm màu nâu trầm',
    createdAt: moment().toISOString(),
  },
];

export interface AppointmentModelType {
  namespace: 'appointment';
  state: AppointmentModelState;
  effects: {
    create: Effect;
    update: Effect;
    changeStatus: Effect;
    remove: Effect;
  };
  reducers: {
    save: Reducer<AppointmentModelState>;
    addAppointment: Reducer<AppointmentModelState>;
    updateAppointment: Reducer<AppointmentModelState>;
    updateStatus: Reducer<AppointmentModelState>;
    deleteAppointment: Reducer<AppointmentModelState>;
    setCurrentItem: Reducer<AppointmentModelState>;
  };
}

const AppointmentModel: AppointmentModelType = {
  namespace: 'appointment',

  state: {
    list: initialAppointments,
    loading: false,
    currentItem: null,
    conflictError: null,
  },

  effects: {
    /** Tạo lịch hẹn mới – kiểm tra xung đột trước khi lưu */
    *create({ payload }, { put, select }) {
      const { list } = yield select((s: any) => s.appointment);
      const empApts: Appointment[] = list.filter(
        (a: Appointment) => a.employeeId === payload.employeeId,
      );
      const endTime = calculateEndTime(payload.startTime, payload.serviceDuration);

      if (checkTimeConflict(payload.startTime, endTime, empApts)) {
        yield put({
          type: 'save',
          payload: { conflictError: 'Nhân viên đã có lịch hẹn trong khung giờ này!' },
        });
        return;
      }
      yield put({ type: 'addAppointment', payload: { ...payload, endTime } });
    },

    /** Cập nhật lịch hẹn – kiểm tra xung đột nếu thay đổi giờ */
    *update({ payload }, { put, select }) {
      const { list } = yield select((s: any) => s.appointment);
      if (payload.startTime && payload.serviceDuration) {
        const empApts: Appointment[] = list.filter(
          (a: Appointment) =>
            a.employeeId === payload.employeeId && a.id !== payload.id,
        );
        const endTime = calculateEndTime(payload.startTime, payload.serviceDuration);

        if (checkTimeConflict(payload.startTime, endTime, empApts)) {
          yield put({
            type: 'save',
            payload: { conflictError: 'Nhân viên đã có lịch hẹn trong khung giờ này!' },
          });
          return;
        }
        yield put({ type: 'updateAppointment', payload: { ...payload, endTime } });
        return;
      }
      yield put({ type: 'updateAppointment', payload });
    },

    *changeStatus({ payload }, { put }) {
      yield put({ type: 'updateStatus', payload });
    },

    *remove({ payload }, { put }) {
      yield put({ type: 'deleteAppointment', payload });
    },
  },

  reducers: {
    save(state, { payload }) {
      return { ...state, ...payload };
    },
    addAppointment(state, { payload }) {
      const newItem: Appointment = {
        ...payload,
        id: generateId(),
        status: AppointmentStatus.PENDING,
        createdAt: new Date().toISOString(),
      };
      return { ...state, list: [...state.list, newItem], conflictError: null };
    },
    updateAppointment(state, { payload }) {
      return {
        ...state,
        conflictError: null,
        list: state.list.map((a) => (a.id === payload.id ? { ...a, ...payload } : a)),
      };
    },
    updateStatus(state, { payload: { id, status } }) {
      return {
        ...state,
        list: state.list.map((a) => (a.id === id ? { ...a, status } : a)),
      };
    },
    deleteAppointment(state, { payload: id }) {
      return { ...state, list: state.list.filter((a) => a.id !== id) };
    },
    setCurrentItem(state, { payload }) {
      return { ...state, currentItem: payload };
    },
  },
};

export default AppointmentModel;