import moment from 'moment';
import type { Appointment, Employee, WorkSchedule } from '@/models/lichhen/typings';
import { AppointmentStatus } from '@/constants/lichhen';
import { DAYS_OF_WEEK } from '@/constants/lichhen';

/** Format tiền VNĐ */
export const formatCurrency = (amount?: number): string => {
  if (amount === undefined || amount === null) return '-';
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount);
};

/** Format ngày giờ hiển thị */
export const formatDateTime = (
  date?: string,
  format = 'DD/MM/YYYY HH:mm',
): string => {
  if (!date) return '-';
  return moment(date).format(format);
};

/** Lấy nhãn thứ trong tuần */
export const getDayLabel = (dayValue: number): string => {
  const day = DAYS_OF_WEEK.find((d) => d.value === dayValue);
  return day ? day.label : '';
};

/**
 * Kiểm tra xung đột lịch hẹn
 * newStart/newEnd: ISO string
 * existingAppointments: danh sách lịch hiện tại của nhân viên
 */
export const checkTimeConflict = (
  newStart: string,
  newEnd: string,
  existingAppointments: Appointment[],
): boolean => {
  const newS = moment(newStart);
  const newE = moment(newEnd);

  return existingAppointments.some((appt) => {
    if (appt.status === AppointmentStatus.CANCELLED) return false;
    const s = moment(appt.startTime);
    const e = moment(appt.endTime);
    return newS.isBefore(e) && newE.isAfter(s);
  });
};

/** Tính giờ kết thúc dựa trên giờ bắt đầu + thời gian dịch vụ (phút) */
export const calculateEndTime = (
  startTime: string,
  durationMinutes: number,
): string => {
  return moment(startTime).add(durationMinutes, 'minutes').toISOString();
};

/** Lấy lịch làm việc của nhân viên theo ngày cụ thể */
export const getEmployeeWorkingHours = (
  employee: Employee,
  date: moment.Moment | string,
): WorkSchedule | null => {
  if (!employee?.workSchedule) return null;
  const dayOfWeek = moment(date).day();
  return employee.workSchedule.find((s) => s.dayOfWeek === dayOfWeek) ?? null;
};

/** Tạo ID ngẫu nhiên */
export const generateId = (): string => {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/** Tính rating trung bình */
export const calculateAverageRating = (
  reviews: Array<{ rating: number }>,
): string => {
  if (!reviews || reviews.length === 0) return '0';
  const total = reviews.reduce((sum, r) => sum + r.rating, 0);
  return (total / reviews.length).toFixed(1);
};

/**
 * Tính danh sách time slot còn trống cho nhân viên
 * theo ngày, dịch vụ, danh sách lịch hẹn hiện tại
 */
export const getAvailableSlots = (params: {
  employee: Employee;
  date: moment.Moment;
  durationMinutes: number;
  existingAppointments: Appointment[];
  excludeAppointmentId?: string;
}): string[] => {
  const { employee, date, durationMinutes, existingAppointments, excludeAppointmentId } =
    params;

  const workHours = getEmployeeWorkingHours(employee, date);
  if (!workHours) return [];

  const workStart = moment(workHours.startTime, 'HH:mm');
  const workEnd = moment(workHours.endTime, 'HH:mm');

  const empApts = existingAppointments.filter(
    (apt) =>
      apt.employeeId === employee.id &&
      apt.status !== AppointmentStatus.CANCELLED &&
      moment(apt.startTime).isSame(date, 'day') &&
      apt.id !== excludeAppointmentId,
  );

  const { TIME_SLOTS } = require('@/constants/lichhen');

  return TIME_SLOTS.filter((slot: string) => {
    const slotM = moment(slot, 'HH:mm');
    const slotEnd = slotM.clone().add(durationMinutes, 'minutes');

    if (slotM.isBefore(workStart) || slotEnd.isAfter(workEnd)) return false;

    const slotStartFull = date
      .clone()
      .hour(slotM.hour())
      .minute(slotM.minute())
      .second(0)
      .millisecond(0);
    const slotEndFull = slotStartFull.clone().add(durationMinutes, 'minutes');

    return !empApts.some((apt) => {
      const aptS = moment(apt.startTime);
      const aptE = moment(apt.endTime);
      return slotStartFull.isBefore(aptE) && slotEndFull.isAfter(aptS);
    });
  });
};