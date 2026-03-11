import React, { useEffect } from 'react';
import { Modal, Form, Checkbox, TimePicker, Space, Card, Typography } from 'antd';
import { ClockCircleOutlined } from '@ant-design/icons';
import moment from 'moment';
import { DAYS_OF_WEEK } from '@/constants/lichhen';
import type { Employee } from '@/models/lichhen/typings';

const { Text } = Typography;

interface Props {
  visible: boolean;
  employee: Employee | null;
  onSubmit: (values: { workSchedule: Employee['workSchedule'] }) => void;
  onCancel: () => void;
}

const WorkScheduleModal: React.FC<Props> = ({ visible, employee, onSubmit, onCancel }) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (visible && employee) {
      const schedule = employee.workSchedule ?? [];
      const vals: Record<string, any> = {};
      DAYS_OF_WEEK.forEach(({ value }) => {
        const d = schedule.find((s) => s.dayOfWeek === value);
        vals[`day_${value}_enabled`] = !!d;
        vals[`day_${value}_start`] = d ? moment(d.startTime, 'HH:mm') : moment('09:00', 'HH:mm');
        vals[`day_${value}_end`] = d ? moment(d.endTime, 'HH:mm') : moment('17:00', 'HH:mm');
      });
      form.setFieldsValue(vals);
    }
  }, [visible, employee]);

  const handleOk = async () => {
    try {
      const vals = await form.validateFields();
      const workSchedule = DAYS_OF_WEEK.filter(({ value }) => vals[`day_${value}_enabled`]).map(
        ({ value }) => ({
          dayOfWeek: value,
          startTime: vals[`day_${value}_start`].format('HH:mm'),
          endTime: vals[`day_${value}_end`].format('HH:mm'),
        }),
      );
      onSubmit({ workSchedule });
      form.resetFields();
    } catch (_) {}
  };

  return (
    <Modal
      title={<Space><ClockCircleOutlined />Lịch làm việc — {employee?.name}</Space>}
      open={visible}
      onOk={handleOk}
      onCancel={onCancel}
      okText="Lưu lịch"
      cancelText="Hủy"
      width={540}
      destroyOnClose
    >
      <Form form={form} layout="vertical" style={{ marginTop: 12 }}>
        {DAYS_OF_WEEK.map(({ value, label }) => (
          <Card key={value} size="small" style={{ marginBottom: 8, borderRadius: 8 }}
            bodyStyle={{ padding: '8px 16px' }}>
            <Space align="center" style={{ width: '100%', justifyContent: 'space-between' }}>
              <Form.Item name={`day_${value}_enabled`} valuePropName="checked" noStyle>
                <Checkbox>
                  <Text strong style={{ minWidth: 68, display: 'inline-block' }}>{label}</Text>
                </Checkbox>
              </Form.Item>
              <Form.Item noStyle shouldUpdate>
                {({ getFieldValue }) =>
                  getFieldValue(`day_${value}_enabled`) ? (
                    <Space>
                      <Form.Item name={`day_${value}_start`} noStyle>
                        <TimePicker format="HH:mm" minuteStep={30} size="small" />
                      </Form.Item>
                      <Text type="secondary">→</Text>
                      <Form.Item name={`day_${value}_end`} noStyle>
                        <TimePicker format="HH:mm" minuteStep={30} size="small" />
                      </Form.Item>
                    </Space>
                  ) : (
                    <Text type="secondary" style={{ fontSize: 12 }}>Nghỉ</Text>
                  )
                }
              </Form.Item>
            </Space>
          </Card>
        ))}
      </Form>
    </Modal>
  );
};

export default WorkScheduleModal;