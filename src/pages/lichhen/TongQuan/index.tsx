import React from 'react';
import { connect, history } from 'umi';
import {
  Card, Row, Col, Statistic, Tag, Space, Avatar,
  List, Badge, Button, Empty, Typography,
} from 'antd';
import {
  CalendarOutlined, TeamOutlined, RiseOutlined,
  ClockCircleOutlined, ArrowRightOutlined, UserOutlined, CheckCircleOutlined,
} from '@ant-design/icons';
import moment from 'moment';
import type { ConnectProps } from 'umi';
import type { Employee, Service, Appointment, Review } from '@/models/lichhen/typings';
import type { EmployeeModelState, ServiceModelState, AppointmentModelState, ReviewModelState } from '@/models/lichhen/typings';
import {
  APPOINTMENT_STATUS_LABEL,
  APPOINTMENT_STATUS_COLOR,
  AppointmentStatus,
} from '@/constants/lichhen';
import { formatDateTime, formatCurrency, calculateAverageRating } from '@/utils/lichhen';
import styles from './index.less';

const { Title, Text } = Typography;

interface TongQuanProps extends ConnectProps {
  appointment: AppointmentModelState;
  employee: EmployeeModelState;
  service: ServiceModelState;
  review: ReviewModelState;
}

const TongQuan: React.FC<TongQuanProps> = ({ appointment, employee, service, review }) => {
  const { list: appointments } = appointment;
  const { list: employees } = employee;
  const { list: services } = service;
  const { list: reviews } = review;

  const todayApts = appointments.filter((a) => moment(a.startTime).isSame(moment(), 'day'));
  const pendingApts = appointments.filter((a) => a.status === AppointmentStatus.PENDING);

  const monthCompleted = appointments.filter(
    (a) => a.status === AppointmentStatus.COMPLETED && moment(a.startTime).isSame(moment(), 'month'),
  );
  const monthRevenue = monthCompleted.reduce((sum, apt) => {
    const svc = services.find((s) => s.id === apt.serviceId);
    return sum + (svc?.price ?? 0);
  }, 0);

  const upcomingApts = appointments
    .filter((a) => moment(a.startTime).isAfter(moment()) && a.status !== AppointmentStatus.CANCELLED)
    .sort((a, b) => moment(a.startTime).unix() - moment(b.startTime).unix())
    .slice(0, 5);

  const getEmployee = (id: string) => employees.find((e) => e.id === id);
  const getService = (id: string) => services.find((s) => s.id === id);

  const statusSummary = Object.values(AppointmentStatus).map((status) => ({
    status,
    count: appointments.filter((a) => a.status === status).length,
  }));

  return (
    <div className={styles.container}>
      <Title level={4} style={{ marginBottom: 24 }}>
        📊 Tổng quan — {moment().format('DD/MM/YYYY')}
      </Title>

      {/* KPIs */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        {[
          {
            title: 'Lịch hẹn hôm nay', value: todayApts.length,
            icon: <CalendarOutlined />, color: '#1890ff',
            sub: `${todayApts.filter((a) => a.status === AppointmentStatus.CONFIRMED).length} đã xác nhận`,
            path: '/lichhen/danh-sach',
          },
          {
            title: 'Chờ duyệt', value: pendingApts.length,
            icon: <ClockCircleOutlined />, color: '#faad14',
            sub: 'Cần xử lý ngay', path: '/lichhen/danh-sach',
          },
          {
            title: 'Nhân viên đang làm', value: employees.filter((e) => e.status === 'active').length,
            icon: <TeamOutlined />, color: '#52c41a',
            sub: `/ ${employees.length} tổng`, path: '/lichhen/nhan-vien',
          },
          {
            title: 'Doanh thu tháng', value: formatCurrency(monthRevenue),
            icon: <RiseOutlined />, color: '#722ed1',
            sub: `${monthCompleted.length} lịch hoàn thành`, path: '/lichhen/thong-ke',
          },
        ].map((kpi) => (
          <Col span={6} key={kpi.title}>
            <Card hoverable onClick={() => history.push(kpi.path)}>
              <Statistic
                title={kpi.title}
                value={kpi.value}
                prefix={React.cloneElement(kpi.icon, { style: { color: kpi.color } })}
                valueStyle={{ color: kpi.color, fontSize: 28 }}
              />
              <Text type="secondary" style={{ fontSize: 12 }}>{kpi.sub}</Text>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        {/* Status summary */}
        <Col span={7}>
          <Card title="Phân bố trạng thái" style={{ height: '100%' }}>
            <Space direction="vertical" style={{ width: '100%' }}>
              {statusSummary.map(({ status, count }) => (
                <Space key={status} style={{ width: '100%', justifyContent: 'space-between' }}>
                  <Tag color={APPOINTMENT_STATUS_COLOR[status]}>
                    {APPOINTMENT_STATUS_LABEL[status]}
                  </Tag>
                  <Badge count={count} showZero style={{ backgroundColor: '#1890ff' }} />
                </Space>
              ))}
            </Space>
          </Card>
        </Col>

        {/* Upcoming */}
        <Col span={17}>
          <Card
            title="Lịch hẹn sắp tới"
            extra={
              <Button type="link" size="small" onClick={() => history.push('/lichhen/danh-sach')}>
                Xem tất cả <ArrowRightOutlined />
              </Button>
            }
          >
            {upcomingApts.length === 0 ? (
              <Empty description="Không có lịch hẹn sắp tới" />
            ) : (
              <List
                dataSource={upcomingApts}
                renderItem={(apt) => {
                  const emp = getEmployee(apt.employeeId);
                  const svc = getService(apt.serviceId);
                  return (
                    <List.Item>
                      <List.Item.Meta
                        avatar={<Avatar icon={<UserOutlined />} />}
                        title={
                          <Space>
                            <span style={{ fontWeight: 600 }}>{apt.customerName}</span>
                            <Tag color={APPOINTMENT_STATUS_COLOR[apt.status]}>
                              {APPOINTMENT_STATUS_LABEL[apt.status]}
                            </Tag>
                          </Space>
                        }
                        description={
                          <Space>
                            <Tag color="blue">{emp?.name}</Tag>
                            <Tag color="green">{svc?.name}</Tag>
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              <CalendarOutlined /> {formatDateTime(apt.startTime)}
                            </Text>
                          </Space>
                        }
                      />
                    </List.Item>
                  );
                }}
              />
            )}
          </Card>
        </Col>
      </Row>

      {/* Employee performance */}
      <Card
        title={<Space><CheckCircleOutlined /> Hiệu suất nhân viên</Space>}
        extra={
          <Button type="link" size="small" onClick={() => history.push('/lichhen/nhan-vien')}>
            Quản lý <ArrowRightOutlined />
          </Button>
        }
      >
        <Row gutter={16}>
          {employees.map((emp) => {
            const empApts = appointments.filter((a) => a.employeeId === emp.id);
            const done = empApts.filter((a) => a.status === AppointmentStatus.COMPLETED).length;
            const empReviews = reviews.filter((r) => r.employeeId === emp.id);
            const avg = calculateAverageRating(empReviews);
            return (
              <Col key={emp.id} span={8} style={{ marginBottom: 12 }}>
                <Card size="small" style={{ textAlign: 'center', borderRadius: 10 }}>
                  <Avatar size={48} icon={<UserOutlined />} style={{ backgroundColor: '#1890ff', marginBottom: 6 }} />
                  <div style={{ fontWeight: 600 }}>{emp.name}</div>
                  <Text type="secondary" style={{ fontSize: 11 }}>{emp.specialization}</Text>
                  <Row gutter={8} style={{ marginTop: 8 }}>
                    <Col span={12}>
                      <Statistic title="Lịch xong" value={done} valueStyle={{ fontSize: 18, color: '#1890ff' }} />
                    </Col>
                    <Col span={12}>
                      <Statistic title="⭐ Rating" value={avg} precision={1} valueStyle={{ fontSize: 18, color: '#faad14' }} />
                    </Col>
                  </Row>
                </Card>
              </Col>
            );
          })}
        </Row>
      </Card>
    </div>
  );
};

export default connect(({ appointment, employee, service, review }: any) => ({
  appointment, employee, service, review,
}))(TongQuan);
