export enum AppointmentStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export const APPOINTMENT_STATUS_LABEL: Record<AppointmentStatus, string> = {
  [AppointmentStatus.PENDING]: 'Chờ duyệt',
  [AppointmentStatus.CONFIRMED]: 'Đã xác nhận',
  [AppointmentStatus.COMPLETED]: 'Hoàn thành',
  [AppointmentStatus.CANCELLED]: 'Đã hủy',
};

export const APPOINTMENT_STATUS_COLOR: Record<AppointmentStatus, string> = {
  [AppointmentStatus.PENDING]: 'gold',
  [AppointmentStatus.CONFIRMED]: 'blue',
  [AppointmentStatus.COMPLETED]: 'green',
  [AppointmentStatus.CANCELLED]: 'red',
};

export const DAYS_OF_WEEK = [
  { value: 1, label: 'Thứ 2' },
  { value: 2, label: 'Thứ 3' },
  { value: 3, label: 'Thứ 4' },
  { value: 4, label: 'Thứ 5' },
  { value: 5, label: 'Thứ 6' },
  { value: 6, label: 'Thứ 7' },
  { value: 0, label: 'Chủ nhật' },
];

// Các khung giờ từ 8:00 → 17:30, bước 30 phút
export const TIME_SLOTS: string[] = Array.from({ length: 20 }, (_, i) => {
  const hour = Math.floor(i / 2) + 8;
  const minute = i % 2 === 0 ? '00' : '30';
  return `${String(hour).padStart(2, '0')}:${minute}`;
});

export const SERVICE_CATEGORIES = [
  { value: 'haircut', label: 'Cắt tóc', icon: '✂️' },
  { value: 'facial', label: 'Chăm sóc da', icon: '💆' },
  { value: 'massage', label: 'Massage', icon: '💪' },
  { value: 'spa', label: 'Spa', icon: '🌿' },
  { value: 'nail', label: 'Nail', icon: '💅' },
  { value: 'other', label: 'Khác', icon: '⭐' },
];

export const SERVICE_CATEGORY_COLOR: Record<string, string> = {
  haircut: 'blue',
  facial: 'pink',
  massage: 'green',
  spa: 'cyan',
  nail: 'purple',
  other: 'orange',
};
