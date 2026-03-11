import React, { useState } from 'react';
import { connect } from 'umi';
import {
  Card, Button, Tag, Space, Popconfirm, Tooltip,
  Select, Alert, Avatar, Dropdown, Menu,Table
} from 'antd';
import {
  PlusOutlined, EditOutlined, DeleteOutlined,
  CalendarOutlined, DownOutlined, UserOutlined,
} from '@ant-design/icons';
import moment from 'moment';
import type { ConnectProps } from 'umi';
import MyDatePicker from '@/components/MyDatePicker';
import type { Employee, Service, Appointment } from '@/models/lichhen/typings';
import type {
  AppointmentModelState, EmployeeModelState, ServiceModelState,
} from '@/models/lichhen/typings';
import {
  AppointmentStatus,
  APPOINTMENT_STATUS_LABEL,
  APPOINTMENT_STATUS_COLOR,
} from '@/constants/lichhen';
import { formatDateTime, formatCurrency } from '@/utils/lichhen';
import AppointmentFormModal from './components/AppointmentFormModal';
import styles from './index.less';

const { Option } = Select;

interface Props extends ConnectProps {
  appointment: AppointmentModelState;
  employee: EmployeeModelState;
  service: ServiceModelState;
}

const DanhSachLichHen: React.FC<Props> = ({ dispatch, appointment, employee, service }) => {
  const { list: appointments, conflictError } = appointment;
  const { list: employees } = employee;
  const { list: services } = service;

  const [formVisible, setFormVisible] = useState(false);
  const [editItem, setEditItem] = useState<Appointment | null>(null);
  const [filterStatus, setFilterStatus] = useState<string | undefined>(undefined);
  const [filterEmployee, setFilterEmployee] = useState<string | undefined>(undefined);
  const [filterDate, setFilterDate] = useState<moment.Moment | null>(null);

  const getEmployee = (id: string) => employees.find((e) => e.id === id);
  const getService = (id: string) => services.find((s) => s.id === id);

  const filtered = appointments.filter((apt) => {
    if (filterStatus && apt.status !== filterStatus) return false;
    if (filterEmployee && apt.employeeId !== filterEmployee) return false;
    if (filterDate && !moment(apt.startTime).isSame(filterDate, 'day')) return false;
    return true;
  });

  const openForm = (item: Appointment | null) => {
    setEditItem(item);
    dispatch!({ type: 'appointment/save', payload: { conflictError: null } });
    setFormVisible(true);
  };

  const handleFormSubmit = (values: any) => {
    if (editItem) {
      dispatch!({ type: 'appointment/update', payload: { ...editItem, ...values } });
    } else {
      dispatch!({ type: 'appointment/create', payload: values });
    }
  };

  const getStatusMenu = (record: Appointment) => (
    <Menu
      onClick={({ key }) =>
        dispatch!({ type: 'appointment/changeStatus', payload: { id: record.id, status: key } })
      }
      items={Object.entries(APPOINTMENT_STATUS_LABEL)
        .filter(([k]) => k !== record.status)
        .map(([k, label]) => ({
          key: k,
          label: <Tag color={APPOINTMENT_STATUS_COLOR[k as AppointmentStatus]}>{label}</Tag>,
        }))}
    />
  );

  const columns = [
    {
      title: 'Khách hàng',
      dataIndex: 'customerName',
      key: 'customerName',
      render: (name: string, record: Appointment) => (
        <div>
          <div style={{ fontWeight: 600 }}>{name}</div>
          <div style={{ fontSize: 12, color: '#888' }}>{record.customerPhone}</div>
        </div>
      ),
    },
    {
      title: 'Dịch vụ',
      dataIndex: 'serviceId',
      key: 'serviceId',
      render: (id: string) => {
        const svc = getService(id);
        return svc ? (
          <div>
            <div>{svc.name}</div>
            <div style={{ fontSize: 12, color: '#52c41a' }}>{formatCurrency(svc.price)}</div>
          </div>
        ) : '-';
      },
    },
    {
      title: 'Nhân viên',
      dataIndex: 'employeeId',
      key: 'employeeId',
      render: (id: string) => {
        const emp = getEmployee(id);
        return emp ? <Space><Avatar size="small" icon={<UserOutlined />} />{emp.name}</Space> : '-';
      },
    },
    {
      title: 'Thời gian',
      dataIndex: 'startTime',
      key: 'startTime',
      render: (startTime: string, record: Appointment) => (
        <div>
          <div style={{ fontWeight: 600 }}>{formatDateTime(startTime, 'DD/MM/YYYY')}</div>
          <div style={{ fontSize: 12, color: '#888' }}>
            {formatDateTime(startTime, 'HH:mm')} – {formatDateTime(record.endTime, 'HH:mm')}
          </div>
        </div>
      ),
      sorter: (a: Appointment, b: Appointment) =>
        moment(a.startTime).unix() - moment(b.startTime).unix(),
      defaultSortOrder: 'descend' as const,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      align: 'center' as const,
      render: (status: AppointmentStatus, record: Appointment) => (
        <Dropdown overlay={getStatusMenu(record)} trigger={['click']}>
          <Tag color={APPOINTMENT_STATUS_COLOR[status]} style={{ cursor: 'pointer' }}>
            {APPOINTMENT_STATUS_LABEL[status]} <DownOutlined />
          </Tag>
        </Dropdown>
      ),
    },
    {
      title: 'Ghi chú',
      dataIndex: 'note',
      key: 'note',
      ellipsis: true,
      render: (note: string) => note || <span style={{ color: '#ccc' }}>—</span>,
    },
    {
      title: 'Thao tác',
      key: 'action',
      align: 'center' as const,
      render: (_: any, record: Appointment) => (
        <Space>
          <Tooltip title="Chỉnh sửa">
            <Button type="primary" icon={<EditOutlined />} size="small"
              disabled={record.status === AppointmentStatus.COMPLETED}
              onClick={() => openForm(record)} />
          </Tooltip>
          <Popconfirm title="Xóa lịch hẹn này?" onConfirm={() =>
            dispatch!({ type: 'appointment/remove', payload: record.id })}
            okText="Xóa" cancelText="Hủy">
            <Button danger icon={<DeleteOutlined />} size="small" />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className={styles.container}>
      {conflictError && (
        <Alert message={conflictError} type="error" showIcon closable style={{ marginBottom: 16 }}
          onClose={() => dispatch!({ type: 'appointment/save', payload: { conflictError: null } })} />
      )}
      <Card
        title={<Space><CalendarOutlined />Quản lý lịch hẹn</Space>}
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => openForm(null)}>
            Đặt lịch hẹn
          </Button>
        }
      >
        <Space style={{ marginBottom: 16 }} wrap>
          <Select placeholder="Lọc trạng thái" allowClear style={{ width: 180 }} onChange={setFilterStatus}>
            {Object.entries(APPOINTMENT_STATUS_LABEL).map(([k, label]) => (
              <Option key={k} value={k}>
                <Tag color={APPOINTMENT_STATUS_COLOR[k as AppointmentStatus]}>{label}</Tag>
              </Option>
            ))}
          </Select>
          <Select placeholder="Lọc nhân viên" allowClear style={{ width: 200 }} onChange={setFilterEmployee}>
            {employees.map((e) => <Option key={e.id} value={e.id}>{e.name}</Option>)}
          </Select>
          <MyDatePicker placeholder="Lọc theo ngày" onChange={setFilterDate} allowClear />
        </Space>
        <Table columns={columns} dataSource={filtered} rowKey="id"
          pagination={{ pageSize: 10 }}
          rowClassName={(record: Appointment) => {
            if (record.status === AppointmentStatus.CANCELLED) return styles.cancelledRow;
            if (record.status === AppointmentStatus.COMPLETED) return styles.completedRow;
            return '';
          }} />
      </Card>

      <AppointmentFormModal
        visible={formVisible}
        editItem={editItem}
        employees={employees}
        services={services}
        appointments={appointments}
        conflictError={conflictError}
        onSubmit={handleFormSubmit}
        onCancel={() => setFormVisible(false)}
      />
    </div>
  );
};

export default connect(({ appointment, employee, service }: any) => ({
  appointment, employee, service,
}))(DanhSachLichHen);