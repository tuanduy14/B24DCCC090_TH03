import React, { useEffect, useState } from 'react';
import { Modal, Form, Select, Rate, Input, Tag, Space } from 'antd';
import type { Appointment, Employee, Service } from '@/models/lichhen/typings';
import { formatDateTime } from '@/utils/lichhen';

const { Option } = Select;
const { TextArea } = Input;

interface Props {
  visible: boolean;
  appointments: Appointment[];
  employees: Employee[];
  services: Service[];
  onSubmit: (values: any) => void;
  onCancel: () => void;
}

const ReviewFormModal: React.FC<Props> = ({
  visible, appointments, employees, services, onSubmit, onCancel,
}) => {
  const [form] = Form.useForm();
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);

  useEffect(() => {
    if (visible) { form.resetFields(); setSelectedApt(null); }
  }, [visible]);

  const handleAptChange = (aptId: string) => {
    const apt = appointments.find((a) => a.id === aptId) ?? null;
    setSelectedApt(apt);
    if (apt) {
      form.setFieldsValue({
        employeeId: apt.employeeId,
        serviceId: apt.serviceId,
        customerName: apt.customerName,
      });
    }
  };

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      onSubmit({ ...values, appointmentId: selectedApt?.id });
      form.resetFields();
    } catch (_) {}
  };

  const getEmp = (id: string) => employees.find((e) => e.id === id);
  const getSvc = (id: string) => services.find((s) => s.id === id);

  return (
    <Modal title="Thêm đánh giá dịch vụ" open={visible} onOk={handleOk} onCancel={onCancel}
      okText="Gửi đánh giá" cancelText="Hủy" destroyOnClose>
      <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
        <Form.Item name="appointmentId" label="Lịch hẹn đã hoàn thành"
          rules={[{ required: true }]}>
          <Select placeholder="Chọn lịch hẹn" onChange={handleAptChange}>
            {appointments.map((apt) => (
              <Option key={apt.id} value={apt.id}>
                <Space>
                  <span>{apt.customerName}</span>
                  <Tag color="blue">{getEmp(apt.employeeId)?.name}</Tag>
                  <Tag color="green">{getSvc(apt.serviceId)?.name}</Tag>
                  <Tag>{formatDateTime(apt.startTime, 'DD/MM/YYYY')}</Tag>
                </Space>
              </Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item name="rating" label="Đánh giá" rules={[{ required: true }]}>
          <Rate />
        </Form.Item>
        <Form.Item name="comment" label="Nhận xét" rules={[{ required: true }]}>
          <TextArea rows={4} placeholder="Chia sẻ trải nghiệm..." />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ReviewFormModal;