import React, { useState, useMemo } from 'react';
import { connect } from 'umi';
import {
  Card, Row, Col, Statistic, Select, Space,
  Table, Tag, Typography, DatePicker,
} from 'antd';
import {
  CalendarOutlined, DollarOutlined, TeamOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import moment from 'moment';
import type { ConnectProps } from 'umi';
import ColumnChart from '@/components/Chart/ColumnChart';
import DonutChart from '@/components/Chart/DonutChart';
import type {
  AppointmentModelState, EmployeeModelState,
  ServiceModelState, ReviewModelState,
} from '@/models/lichhen/typings';
import { AppointmentStatus } from '@/constants/lichhen';
import { formatCurrency, calculateAverageRating } from '@/utils/lichhen';

const { Text } = Typography;
const { Option } = Select;

interface Props extends ConnectProps {
  appointment: AppointmentModelState;
  employee: EmployeeModelState;
  service: ServiceModelState;
  review: ReviewModelState;
}

const ThongKe: React.FC<Props> = ({ appointment, employee, service, review }) => {
  const { list: appointments } = appointment;
  const { list: employees } = employee;
  const { list: services } = service;
  const { list: reviews } = review;

  const [viewMode, setViewMode] = useState<'month' | 'year'>('month');
  const [selectedDate, setSelectedDate] = useState(moment());

  const filteredApts = useMemo(() =>
    appointments.filter((a) =>
      viewMode === 'month'
        ? moment(a.startTime).isSame(selectedDate, 'month')
        : moment(a.startTime).isSame(selectedDate, 'year'),
    ), [appointments, viewMode, selectedDate]);

  const completedApts = filteredApts.filter((a) => a.status === AppointmentStatus.COMPLETED);

  const totalRevenue = completedApts.reduce((sum, apt) => {
    const svc = services.find((s) => s.id === apt.serviceId);
    return sum + (svc?.price ?? 0);
  }, 0);

  // ✅ Format đúng theo DataChartType: { xAxis, yAxis, yLabel }
  const chartData = useMemo(() => {
    if (viewMode === 'month') {
      const days = Array.from({ length: selectedDate.daysInMonth() }, (_, i) => i + 1);
      return {
        xAxis: days.map((d) => `${d}/${selectedDate.month() + 1}`),
        yAxis: [
          days.map((d) => filteredApts.filter((a) => moment(a.startTime).date() === d).length),
          days.map((d) => filteredApts.filter((a) => moment(a.startTime).date() === d && a.status === AppointmentStatus.COMPLETED).length),
        ],
        yLabel: ['Lịch hẹn', 'Hoàn thành'],
      };
    }
    const months = Array.from({ length: 12 }, (_, i) => i);
    return {
      xAxis: months.map((i) => `T${i + 1}`),
      yAxis: [
        months.map((i) => appointments.filter((a) => moment(a.startTime).month() === i && moment(a.startTime).year() === selectedDate.year()).length),
        months.map((i) => appointments.filter((a) => moment(a.startTime).month() === i && moment(a.startTime).year() === selectedDate.year() && a.status === AppointmentStatus.COMPLETED).length),
      ],
      yLabel: ['Lịch hẹn', 'Hoàn thành'],
    };
  }, [filteredApts, viewMode, selectedDate, appointments]);

  const revenueByService = useMemo(() =>
    services.map((svc) => {
      const svcApts = completedApts.filter((a) => a.serviceId === svc.id);
      return { name: svc.name, count: svcApts.length, revenue: svcApts.length * svc.price };
    }).sort((a, b) => b.revenue - a.revenue),
  [completedApts, services]);

  const revenueByEmployee = useMemo(() =>
    employees.map((emp) => {
      const empApts = completedApts.filter((a) => a.employeeId === emp.id);
      const revenue = empApts.reduce((sum, apt) => {
        const svc = services.find((s) => s.id === apt.serviceId);
        return sum + (svc?.price ?? 0);
      }, 0);
      const empReviews = reviews.filter((r) => r.employeeId === emp.id);
      return {
        id: emp.id, name: emp.name, specialization: emp.specialization,
        count: empApts.length, revenue,
        rating: calculateAverageRating(empReviews),
        reviewCount: empReviews.length,
      };
    }).sort((a, b) => b.revenue - a.revenue),
  [completedApts, employees, reviews, services]);

  // ✅ Format đúng cho DonutChart: xAxis = labels, yAxis[0] = values
  const statusPieData = useMemo(() => ({
    xAxis: ['Chờ duyệt', 'Xác nhận', 'Hoàn thành', 'Đã hủy'],
    yAxis: [[
      filteredApts.filter((a) => a.status === 'pending').length,
      filteredApts.filter((a) => a.status === 'confirmed').length,
      filteredApts.filter((a) => a.status === 'completed').length,
      filteredApts.filter((a) => a.status === 'cancelled').length,
    ]],
    yLabel: ['Trạng thái'],
  }), [filteredApts]);

  const svcCols = [
    { title: 'Dịch vụ', dataIndex: 'name', key: 'name' },
    { title: 'Lịch hẹn', dataIndex: 'count', key: 'count', align: 'center' as const,
      render: (v: number) => <Tag color="blue">{v}</Tag> },
    { title: 'Doanh thu', dataIndex: 'revenue', key: 'revenue', align: 'right' as const,
      render: (v: number) => <span style={{ color: '#52c41a', fontWeight: 600 }}>{formatCurrency(v)}</span> },
  ];

  const empCols = [
    {
      title: 'Nhân viên', dataIndex: 'name', key: 'name',
      render: (name: string, r: any) => (
        <div><div style={{ fontWeight: 600 }}>{name}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>{r.specialization}</Text></div>
      ),
    },
    { title: 'Lịch', dataIndex: 'count', key: 'count', align: 'center' as const,
      render: (v: number) => <Tag color="blue">{v}</Tag> },
    { title: 'Doanh thu', dataIndex: 'revenue', key: 'revenue', align: 'right' as const,
      render: (v: number) => <span style={{ color: '#52c41a', fontWeight: 600 }}>{formatCurrency(v)}</span> },
    {
      title: 'Rating', dataIndex: 'rating', key: 'rating', align: 'center' as const,
      render: (rating: string, r: any) => (
        <Space><span style={{ color: '#faad14', fontWeight: 600 }}>{rating}⭐</span>
          <Text type="secondary" style={{ fontSize: 11 }}>({r.reviewCount})</Text></Space>
      ),
    },
  ];

  return (
    <div>
      <Space style={{ marginBottom: 16 }}>
        <Select value={viewMode} onChange={(v: 'month' | 'year') => setViewMode(v)} style={{ width: 130 }}>
          <Option value="month">Theo tháng</Option>
          <Option value="year">Theo năm</Option>
        </Select>
        <DatePicker picker={viewMode} value={selectedDate} onChange={(d) => d && setSelectedDate(d)} allowClear={false} />
      </Space>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        {[
          { title: 'Tổng lịch hẹn', value: filteredApts.length, color: '#1890ff', icon: <CalendarOutlined /> },
          { title: 'Hoàn thành', value: completedApts.length, color: '#52c41a', icon: <CheckCircleOutlined />,
            suffix: filteredApts.length ? `(${Math.round((completedApts.length / filteredApts.length) * 100)}%)` : '' },
          { title: 'Doanh thu', value: formatCurrency(totalRevenue), color: '#faad14', icon: <DollarOutlined /> },
          { title: 'Nhân viên đang làm', value: employees.filter((e) => e.status === 'active').length, color: '#722ed1', icon: <TeamOutlined /> },
        ].map((kpi) => (
          <Col span={6} key={kpi.title}>
            <Card>
              <Statistic title={kpi.title} value={kpi.value}
                prefix={React.cloneElement(kpi.icon, { style: { color: kpi.color } })}
                valueStyle={{ color: kpi.color }}
                suffix={'suffix' in kpi ? kpi.suffix : undefined} />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={16}>
          <Card title={`Lịch hẹn theo ${viewMode === 'month' ? 'ngày' : 'tháng'}`}>
            {/* ✅ Dùng ColumnChart thay vì Chart type="bar" */}
            <ColumnChart
              {...chartData}
              height={280}
              type="bar"
              colors={['#1890ff', '#52c41a']}
              formatY={(val) => String(val)}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card title="Phân bố trạng thái">
            {/* ✅ Dùng DonutChart thay vì Chart type="pie" */}
            <DonutChart
              {...statusPieData}
              height={280}
              colors={['#faad14', '#1890ff', '#52c41a', '#ff4d4f']}
              showTotal
              formatY={(val) => String(val)}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Card title="Doanh thu theo dịch vụ">
            <Table columns={svcCols} dataSource={revenueByService} rowKey="name" pagination={false} size="small" />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="Hiệu suất nhân viên">
            <Table columns={empCols} dataSource={revenueByEmployee} rowKey="id" pagination={false} size="small" />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default connect(({ appointment, employee, service, review }: any) => ({
  appointment, employee, service, review,
}))(ThongKe);