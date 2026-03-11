import React, { useEffect } from 'react';
import { Modal, Form, Input, InputNumber, Select } from 'antd';
import { SERVICE_CATEGORIES } from '@/constants/lichhen';
import type { Service } from '@/models/lichhen/typings';

const { Option } = Select;
const { TextArea } = Input;

interface Props {
  visible: boolean;
  editItem: Service | null;
  onSubmit: (values: Partial<Service>) => void;
  onCancel: () => void;
}

const ServiceFormModal: React.FC<Props> = ({ visible, editItem, onSubmit, onCancel }) => {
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
      title={editItem ? 'Chỉnh sửa dịch vụ' : 'Thêm dịch vụ mới'}
      open={visible}
      onOk={handleOk}
      onCancel={onCancel}
      okText={editItem ? 'Cập nhật' : 'Thêm mới'}
      cancelText="Hủy"
      width={520}
      destroyOnClose
    >
      <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
        <Form.Item name="name" label="Tên dịch vụ"
          rules={[{ required: true, message: 'Vui lòng nhập tên dịch vụ' }]}>
          <Input placeholder="Tên dịch vụ" />
        </Form.Item>
        <Form.Item name="category" label="Danh mục"
          rules={[{ required: true, message: 'Vui lòng chọn danh mục' }]}>
          <Select placeholder="Chọn danh mục">
            {SERVICE_CATEGORIES.map((c) => (
              <Option key={c.value} value={c.value}>{c.icon} {c.label}</Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item name="description" label="Mô tả">
          <TextArea rows={3} placeholder="Mô tả chi tiết..." />
        </Form.Item>
        <Form.Item name="price" label="Giá dịch vụ (VNĐ)"
          rules={[{ required: true, message: 'Vui lòng nhập giá' }]}>
          <InputNumber
            min={0} step={10000} style={{ width: '100%' }}
            formatter={(v) => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            parser={(v) => v!.replace(/,/g, '') as any}
          />
        </Form.Item>
        <Form.Item name="duration" label="Thời gian thực hiện (phút)"
          rules={[{ required: true }]}>
          <InputNumber min={15} max={480} step={15} style={{ width: '100%' }} />
        </Form.Item>
        {editItem && (
          <Form.Item name="status" label="Trạng thái">
            <Select>
              <Option value="active">Đang cung cấp</Option>
              <Option value="inactive">Tạm ngưng</Option>
            </Select>
          </Form.Item>
        )}
      </Form>
    </Modal>
  );
};

export default ServiceFormModal;