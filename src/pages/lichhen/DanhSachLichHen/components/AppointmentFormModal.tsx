import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, Select, Alert, Space, Tag, Typography } from 'antd';
import { ClockCircleOutlined, UserOutlined } from '@ant-design/icons';
import moment from 'moment';
import MyDatePicker from '@/components/MyDatePicker';
import { TIME_SLOTS } from '@/constants/lichhen';
import { formatCurrency, getDayLabel, getAvailableSlots } from '@/utils/lichhen';
import type { Employee, Service, Appointment } from '@/models/lichhen/typings';

const { Option } = Select;
const { Text } = Typography;

interface Props {
  visible: boolean;
  editItem: Appointment | null;
  employees: Employee[];
  services: Service[];
  appointments: Appointment[];
  conflictError: string | null;
  onSubmit: (values: any) => void;
  onCancel: () => void;
}

const AppointmentFormModal: React.FC<Props> = ({
  visible, editItem, employees, services, appointments,
  conflictError, onSubmit, onCancel,
}) => {
  const [form] = Form.useForm();
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [selectedDate, setSelectedDate] = useState<moment.Moment | null>(null);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);

  useEffect(() => {
    if (visible) {
      if (editItem) {
        const svc = services.find((s) => s.id === editItem.serviceId) ?? null;
        const emp = employees.find((e) => e.id === editItem.employeeId) ?? null;
        const startM = moment(editItem.startTime);
        setSelectedService(svc);
        setSelectedEmployee(emp);
        setSelectedDate(startM);
        form.setFieldsValue({ ...editItem, date: startM, time: startM.format('HH:mm') });
      } else {
        form.resetFields();
        setSelectedService(null);
        setSelectedEmployee(null);
        setSelectedDate(null);
        setAvailableSlots([]);
      }
    }
  }, [visible, editItem]);

  useEffect(() => {
    if (selectedEmployee && selectedDate && selectedService) {
      const slots = getAvailableSlots({
        employee: selectedEmployee,
        date: selectedDate,
        durationMinutes: selectedService.duration,
        existingAppointments: appointments,
        excludeAppointmentId: editItem?.id,
      });
      setAvailableSlots(slots);
    }
  }, [selectedEmployee, selectedDate, selectedService]);

  const handleOk = async () => {
    try {
      const vals = await form.validateFields();
      const dateStr = vals.date.format('YYYY-MM-DD');
      const startTime = moment(`${dateStr} ${vals.time}`, 'YYYY-MM-DD HH:mm').toISOString();
      onSubmit({ ...vals, startTime, serviceDuration: selectedService?.duration, date: undefined, time: undefined });
    } catch (_) {}
  };

  return (
    <Modal
      title={editItem ? 'Chỉnh sửa lịch hẹn' : 'Đặt lịch hẹn mới'}
      open={visible}
      onOk={handleOk}
      onCancel={onCancel}
      okText={editItem ? 'Cập nhật' : 'Đặt lịch'}
      cancelText="Hủy"
      width={560}
      destroyOnClose
    >
      {conflictError && (
        <Alert message={conflictError} type="error" showIcon style={{ marginBottom: 16 }} />
      )}
      <Form form={form} layout="vertical" style={{ marginTop: 12 }}>
        <Form.Item name="customerName" label="Tên khách hàng"
          rules={[{ required: true, message: 'Bắt buộc' }]}>
          <Input prefix={<UserOutlined />} placeholder="Họ và tên" />
        </Form.Item>
        <Space style={{ width: '100%' }} size={12}>
          <Form.Item name="customerPhone" label="Số điện thoại" style={{ flex: 1 }}
            rules={[{ required: true }]}>
            <Input placeholder="0xxxxxxxxx" />
          </Form.Item>
          <Form.Item name="customerEmail" label="Email" style={{ flex: 1 }}>
            <Input placeholder="Email (không bắt buộc)" />
          </Form.Item>
        </Space>
        <Form.Item name="serviceId" label="Dịch vụ"
          rules={[{ required: true, message: 'Vui lòng chọn dịch vụ' }]}>
          <Select placeholder="Chọn dịch vụ" showSearch optionFilterProp="children"
            onChange={(id: string) => {
              setSelectedService(services.find((s) => s.id === id) ?? null);
              form.setFieldValue('time', undefined);
            }}>
            {services.filter((s) => s.status === 'active').map((svc) => (
              <Option key={svc.id} value={svc.id}>
                <Space>
                  {svc.name}
                  <Tag color="green">{formatCurrency(svc.price)}</Tag>
                  <Tag color="blue">{svc.duration} phút</Tag>
                </Space>
              </Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item name="employeeId" label="Nhân viên phục vụ"
          rules={[{ required: true, message: 'Vui lòng chọn nhân viên' }]}>
          <Select placeholder="Chọn nhân viên" showSearch optionFilterProp="children"
            onChange={(id: string) => {
              setSelectedEmployee(employees.find((e) => e.id === id) ?? null);
              form.setFieldValue('time', undefined);
            }}>
            {employees.filter((e) => e.status === 'active').map((emp) => (
              <Option key={emp.id} value={emp.id}>
                <div>
                  <div>{emp.name}</div>
                  <div style={{ fontSize: 11, color: '#888' }}>
                    <ClockCircleOutlined />{' '}
                    {(emp.workSchedule ?? []).map((s) => getDayLabel(s.dayOfWeek)).join(', ')}
                  </div>
                </div>
              </Option>
            ))}
          </Select>
        </Form.Item>
        <Space style={{ width: '100%' }} size={12}>
          <Form.Item name="date" label="Ngày hẹn" style={{ flex: 1 }}
            rules={[{ required: true, message: 'Chọn ngày' }]}>
            <MyDatePicker
              disabledDate={(c: any) => c && c < moment().startOf('day')}
              onChange={(d: any) => { setSelectedDate(d); form.setFieldValue('time', undefined); }}
              style={{ width: '100%' }}
            />
          </Form.Item>
          <Form.Item name="time" label="Giờ hẹn" style={{ flex: 1 }}
            rules={[{ required: true, message: 'Chọn giờ' }]}>
            <Select placeholder="Chọn giờ">
              {(availableSlots.length > 0 ? availableSlots : TIME_SLOTS).map((slot) => (
                <Option key={slot} value={slot}>{slot}</Option>
              ))}
            </Select>
          </Form.Item>
        </Space>
        {selectedEmployee && selectedDate && availableSlots.length === 0 && (
          <Alert message="Nhân viên nghỉ hoặc đã kín lịch ngày này" type="warning" showIcon style={{ marginBottom: 12 }} />
        )}
        <Form.Item name="note" label="Ghi chú">
          <Input.TextArea rows={2} placeholder="Yêu cầu đặc biệt..." />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default AppointmentFormModal;