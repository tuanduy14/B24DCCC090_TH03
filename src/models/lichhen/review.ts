import type { Effect, Reducer } from 'umi';
import { generateId } from '@/utils/lichhen';
import type { Review, ReviewModelState } from './typings';

const initialReviews: Review[] = [
  {
    id: 'rev_001',
    appointmentId: 'apt_001',
    employeeId: 'emp_001',
    serviceId: 'svc_001',
    customerName: 'Phạm Văn Hùng',
    rating: 5,
    comment: 'Nhân viên rất chuyên nghiệp, cắt đúng yêu cầu. Không gian sạch sẽ.',
    employeeReply: 'Cảm ơn anh đã tin tưởng! Hẹn gặp lại anh.',
    createdAt: '2024-01-15T12:00:00.000Z',
  },
  {
    id: 'rev_002',
    appointmentId: 'apt_002',
    employeeId: 'emp_002',
    serviceId: 'svc_003',
    customerName: 'Hoàng Thị Mai',
    rating: 4,
    comment: 'Dịch vụ tốt, da mặt mềm mịn hơn sau khi chăm sóc.',
    employeeReply: '',
    createdAt: '2024-01-16T14:00:00.000Z',
  },
];

export interface ReviewModelType {
  namespace: 'review';
  state: ReviewModelState;
  effects: {
    create: Effect;
    reply: Effect;
    remove: Effect;
  };
  reducers: {
    save: Reducer<ReviewModelState>;
    addReview: Reducer<ReviewModelState>;
    replyReview: Reducer<ReviewModelState>;
    deleteReview: Reducer<ReviewModelState>;
    setCurrentItem: Reducer<ReviewModelState>;
  };
}

const ReviewModel: ReviewModelType = {
  namespace: 'review',

  state: {
    list: initialReviews,
    loading: false,
    currentItem: null,
  },

  effects: {
    *create({ payload }, { put }) {
      yield put({ type: 'addReview', payload });
    },
    *reply({ payload }, { put }) {
      yield put({ type: 'replyReview', payload });
    },
    *remove({ payload }, { put }) {
      yield put({ type: 'deleteReview', payload });
    },
  },

  reducers: {
    save(state, { payload }) {
      return { ...state, ...payload };
    },
    addReview(state, { payload }) {
      const newItem: Review = {
        ...payload,
        id: generateId(),
        employeeReply: '',
        createdAt: new Date().toISOString(),
      };
      return { ...state, list: [...state.list, newItem] };
    },
    replyReview(state, { payload: { id, reply } }) {
      return {
        ...state,
        list: state.list.map((r) => (r.id === id ? { ...r, employeeReply: reply } : r)),
      };
    },
    deleteReview(state, { payload: id }) {
      return { ...state, list: state.list.filter((r) => r.id !== id) };
    },
    setCurrentItem(state, { payload }) {
      return { ...state, currentItem: payload };
    },
  },
};

export default ReviewModel;

