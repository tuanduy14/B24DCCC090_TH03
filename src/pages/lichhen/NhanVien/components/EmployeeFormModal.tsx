import React, { useEffect } from 'react';
import { Modal, Form, Input, InputNumber, Select } from 'antd';
import type { Employee } from '@/models/lichhen/typings';

const { Option } = Select;

interface Props {
  visible: boolean;
  editItem: Employee | null;
  onSubmit: (values: Partial<Employee>) => void;
  onCancel: () => void;
}

const EmployeeFormModal: React.FC<Props> = ({ visible, editItem, onSubmit, onCancel }) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (visible) {
      editItem ? form.setFieldsValue(editItem) : form.resetFields();
    }
  }, [visible, editItem]);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      onSubmit(values);
      form.resetFields();
    } catch (_) {}
  };

  return (
    <Modal
      title={editItem ? 'Chỉnh sửa nhân viên' : 'Thêm nhân viên mới'}
      open={visible}
      onOk={handleOk}
      onCancel={onCancel}
      okText={editItem ? 'Cập nhật' : 'Thêm mới'}
      cancelText="Hủy"
      width={520}
      destroyOnClose
    >
      <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
        <Form.Item name="name" label="Tên nhân viên"
          rules={[{ required: true, message: 'Vui lòng nhập tên' }]}>
          <Input placeholder="Họ và tên" />
        </Form.Item>
        <Form.Item name="phone" label="Số điện thoại"
          rules={[{ required: true }, { pattern: /^[0-9]{10}$/, message: 'SĐT không hợp lệ' }]}>
          <Input placeholder="0xxxxxxxxx" />
        </Form.Item>
        <Form.Item name="email" label="Email"
          rules={[{ required: true }, { type: 'email', message: 'Email không hợp lệ' }]}>
          <Input placeholder="email@example.com" />
        </Form.Item>
        <Form.Item name="specialization" label="Chuyên môn"
          rules={[{ required: true, message: 'Vui lòng nhập chuyên môn' }]}>
          <Input placeholder="VD: Cắt tóc nam, Massage..." />
        </Form.Item>
        <Form.Item name="maxClientsPerDay" label="Số khách tối đa / ngày"
          rules={[{ required: true }]}>
          <InputNumber min={1} max={20} style={{ width: '100%' }} />
        </Form.Item>
        {editItem && (
          <Form.Item name="status" label="Trạng thái">
            <Select>
              <Option value="active">Đang làm việc</Option>
              <Option value="inactive">Nghỉ việc</Option>
            </Select>
          </Form.Item>
        )}
      </Form>
    </Modal>
  );
};

export default EmployeeFormModal;
