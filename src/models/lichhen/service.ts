import type { Effect, Reducer } from 'umi';
import { generateId } from '@/utils/lichhen';
import type { Service, ServiceModelState } from './typings';

const initialServices: Service[] = [
  {
    id: 'svc_001',
    name: 'Cắt tóc nam cơ bản',
    category: 'haircut',
    description: 'Cắt tóc nam theo yêu cầu, bao gồm gội đầu',
    price: 80000,
    duration: 30,
    status: 'active',
    createdAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'svc_002',
    name: 'Cắt tóc nam + Nhuộm',
    category: 'haircut',
    description: 'Cắt tóc và nhuộm màu theo yêu cầu',
    price: 350000,
    duration: 90,
    status: 'active',
    createdAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'svc_003',
    name: 'Chăm sóc da mặt cơ bản',
    category: 'facial',
    description: 'Làm sạch, tẩy tế bào chết và dưỡng ẩm da mặt',
    price: 250000,
    duration: 60,
    status: 'active',
    createdAt: '2024-01-02T00:00:00.000Z',
  },
  {
    id: 'svc_004',
    name: 'Massage thư giãn toàn thân',
    category: 'massage',
    description: 'Massage toàn thân giúp thư giãn, giảm stress',
    price: 400000,
    duration: 60,
    status: 'active',
    createdAt: '2024-01-03T00:00:00.000Z',
  },
  {
    id: 'svc_005',
    name: 'Massage trị liệu',
    category: 'massage',
    description: 'Massage chuyên sâu điều trị đau nhức cơ xương khớp',
    price: 550000,
    duration: 90,
    status: 'active',
    createdAt: '2024-01-03T00:00:00.000Z',
  },
  {
    id: 'svc_006',
    name: 'Spa trọn gói',
    category: 'spa',
    description: 'Chăm sóc da mặt + Massage toàn thân + Tắm thảo dược',
    price: 900000,
    duration: 180,
    status: 'active',
    createdAt: '2024-01-04T00:00:00.000Z',
  },
];

export interface ServiceModelType {
  namespace: 'service';
  state: ServiceModelState;
  effects: {
    fetchList: Effect;
    create: Effect;
    update: Effect;
    remove: Effect;
  };
  reducers: {
    save: Reducer<ServiceModelState>;
    addService: Reducer<ServiceModelState>;
    updateService: Reducer<ServiceModelState>;
    deleteService: Reducer<ServiceModelState>;
    setCurrentItem: Reducer<ServiceModelState>;
  };
}

const ServiceModel: ServiceModelType = {
  namespace: 'service',

  state: {
    list: initialServices,
    loading: false,
    currentItem: null,
  },

  effects: {
    *fetchList(_, { put }) {
      yield put({ type: 'save', payload: { loading: false } });
    },
    *create({ payload }, { put }) {
      yield put({ type: 'addService', payload });
    },
    *update({ payload }, { put }) {
      yield put({ type: 'updateService', payload });
    },
    *remove({ payload }, { put }) {
      yield put({ type: 'deleteService', payload });
    },
  },

  reducers: {
    save(state, { payload }) {
      return { ...state, ...payload };
    },
    addService(state, { payload }) {
      const newItem: Service = {
        ...payload,
        id: generateId(),
        createdAt: new Date().toISOString(),
        status: 'active',
      };
      return { ...state, list: [...state.list, newItem] };
    },
    updateService(state, { payload }) {
      return {
        ...state,
        list: state.list.map((svc) =>
          svc.id === payload.id ? { ...svc, ...payload } : svc,
        ),
      };
    },
    deleteService(state, { payload: id }) {
      return { ...state, list: state.list.filter((svc) => svc.id !== id) };
    },
    setCurrentItem(state, { payload }) {
      return { ...state, currentItem: payload };
    },
  },
};

export default ServiceModel;