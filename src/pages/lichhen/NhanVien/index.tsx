import React, { useState } from 'react';
import { connect } from 'umi';
import {
  Card, Button, Tag, Space, Avatar, Tooltip,
  Popconfirm, Rate, Badge, Row, Col, Statistic,Table
} from 'antd';
import {
  PlusOutlined, EditOutlined, DeleteOutlined,
  UserOutlined, CalendarOutlined, TeamOutlined,
} from '@ant-design/icons';
import type { ConnectProps } from 'umi';
import type { Employee } from '@/models/lichhen/typings';
import type { EmployeeModelState, ReviewModelState } from '@/models/lichhen/typings';
import { getDayLabel, calculateAverageRating } from '@/utils/lichhen';
import EmployeeFormModal from './components/EmployeeFormModal';
import WorkScheduleModal from './components/WorkScheduleModal';
import styles from './index.less';

interface Props extends ConnectProps {
  employee: EmployeeModelState;
  review: ReviewModelState;
}

const NhanVien: React.FC<Props> = ({ dispatch, employee, review }) => {
  const { list: employees } = employee;
  const { list: reviews } = review;
  const [formVisible, setFormVisible] = useState(false);
  const [scheduleVisible, setScheduleVisible] = useState(false);
  const [editItem, setEditItem] = useState<Employee | null>(null);
  const [scheduleItem, setScheduleItem] = useState<Employee | null>(null);

  const getRating = (id: string) =>
    calculateAverageRating(reviews.filter((r) => r.employeeId === id));
  const getReviewCount = (id: string) =>
    reviews.filter((r) => r.employeeId === id).length;

  const handleFormSubmit = (values: Partial<Employee>) => {
    if (editItem) {
      dispatch!({ type: 'employee/update', payload: { ...editItem, ...values } });
    } else {
      dispatch!({ type: 'employee/create', payload: values });
    }
    setFormVisible(false);
  };

  const handleScheduleSubmit = (values: { workSchedule: Employee['workSchedule'] }) => {
    dispatch!({ type: 'employee/update', payload: { ...scheduleItem, ...values } });
    setScheduleVisible(false);
  };

  const columns = [
    {
      title: 'Nhân viên',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: Employee) => (
        <Space>
          <Avatar size={40} icon={<UserOutlined />} style={{ backgroundColor: '#1890ff' }} />
          <div>
            <div style={{ fontWeight: 600 }}>{name}</div>
            <div style={{ fontSize: 12, color: '#888' }}>{record.phone}</div>
          </div>
        </Space>
      ),
    },
    {
      title: 'Chuyên môn',
      dataIndex: 'specialization',
      key: 'specialization',
    },
    {
      title: 'Lịch làm việc',
      dataIndex: 'workSchedule',
      key: 'workSchedule',
      render: (schedule: Employee['workSchedule']) => (
        <Space wrap>
          {(schedule ?? []).map((s) => (
            <Tag key={s.dayOfWeek} color="blue" style={{ fontSize: 11 }}>
              {getDayLabel(s.dayOfWeek)}: {s.startTime}–{s.endTime}
            </Tag>
          ))}
        </Space>
      ),
    },
    {
      title: 'Tối đa / ngày',
      dataIndex: 'maxClientsPerDay',
      key: 'maxClientsPerDay',
      align: 'center' as const,
      render: (val: number) => <Badge count={val} color="geekblue" showZero />,
    },
    {
      title: 'Đánh giá',
      key: 'rating',
      align: 'center' as const,
      render: (_: any, record: Employee) => (
        <Space direction="vertical" size={0} style={{ alignItems: 'center' }}>
          <Rate disabled value={parseFloat(getRating(record.id))} allowHalf style={{ fontSize: 13 }} />
          <span style={{ fontSize: 11, color: '#888' }}>
            {getRating(record.id)}/5 ({getReviewCount(record.id)} đánh giá)
          </span>
        </Space>
      ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      align: 'center' as const,
      render: (status: string) => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status === 'active' ? 'Đang làm' : 'Nghỉ việc'}
        </Tag>
      ),
    },
    {
      title: 'Thao tác',
      key: 'action',
      align: 'center' as const,
      render: (_: any, record: Employee) => (
        <Space>
          <Tooltip title="Cài lịch làm việc">
            <Button icon={<CalendarOutlined />} size="small"
              onClick={() => { setScheduleItem(record); setScheduleVisible(true); }} />
          </Tooltip>
          <Tooltip title="Chỉnh sửa">
            <Button type="primary" icon={<EditOutlined />} size="small"
              onClick={() => { setEditItem(record); setFormVisible(true); }} />
          </Tooltip>
          <Popconfirm title="Xác nhận xóa nhân viên?"
            onConfirm={() => dispatch!({ type: 'employee/remove', payload: record.id })}
            okText="Xóa" cancelText="Hủy">
            <Button danger icon={<DeleteOutlined />} size="small" />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className={styles.container}>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card size="small">
            <Statistic title="Tổng nhân viên" value={employees.length} prefix={<TeamOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <Statistic title="Đang làm việc" value={employees.filter((e) => e.status === 'active').length}
              valueStyle={{ color: '#52c41a' }} />
          </Card>
        </Col>
      </Row>

      <Card
        title={<Space><TeamOutlined />Danh sách nhân viên</Space>}
        extra={
          <Button type="primary" icon={<PlusOutlined />}
            onClick={() => { setEditItem(null); setFormVisible(true); }}>
            Thêm nhân viên
          </Button>
        }
      >
        <Table columns={columns} dataSource={employees} rowKey="id" pagination={{ pageSize: 10 }} />
      </Card>

      <EmployeeFormModal
        visible={formVisible}
        editItem={editItem}
        onSubmit={handleFormSubmit}
        onCancel={() => setFormVisible(false)}
      />
      <WorkScheduleModal
        visible={scheduleVisible}
        employee={scheduleItem}
        onSubmit={handleScheduleSubmit}
        onCancel={() => setScheduleVisible(false)}
      />
    </div>
  );
};

export default connect(({ employee, review }: any) => ({ employee, review }))(NhanVien);
