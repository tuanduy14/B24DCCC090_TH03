import React, { useEffect } from 'react';
import { Modal, Form, Input, Rate, Space, Typography } from 'antd';
import { MessageOutlined } from '@ant-design/icons';
import type { Review, Employee } from '@/models/lichhen/typings';

const { TextArea } = Input;
const { Text } = Typography;

interface Props {
  visible: boolean;
  review: Review | null;
  employee: Employee | null | undefined;
  onSubmit: (values: { reply: string }) => void;
  onCancel: () => void;
}

const ReplyModal: React.FC<Props> = ({ visible, review, employee, onSubmit, onCancel }) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (visible && review) form.setFieldsValue({ reply: review.employeeReply ?? '' });
  }, [visible, review]);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      onSubmit(values);
      form.resetFields();
    } catch (_) {}
  };

  return (
    <Modal
      title={<Space><MessageOutlined />Phản hồi đánh giá</Space>}
      open={visible} onOk={handleOk} onCancel={onCancel}
      okText="Gửi phản hồi" cancelText="Hủy" destroyOnClose
    >
      {review && (
        <div style={{ background: '#fafafa', padding: 12, borderRadius: 6, marginBottom: 16 }}>
          <Space>
            <Rate disabled value={review.rating} style={{ fontSize: 14 }} />
            <Text type="secondary" style={{ fontSize: 12 }}>– {review.customerName}</Text>
          </Space>
          <div style={{ marginTop: 8 }}>{review.comment}</div>
        </div>
      )}
      <Form form={form} layout="vertical">
        <Form.Item name="reply" label={`Phản hồi từ ${employee?.name ?? 'nhân viên'}`}
          rules={[{ required: true, message: 'Vui lòng nhập nội dung' }]}>
          <TextArea rows={4} placeholder="Nhập nội dung phản hồi..." />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ReplyModal;
