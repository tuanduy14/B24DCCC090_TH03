
import React, { useState } from 'react';
import { connect } from 'umi';
import { Card, Button, Tag, Space, Popconfirm, Tooltip, Row, Col, Statistic,Table } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, AppstoreOutlined } from '@ant-design/icons';
import type { ConnectProps } from 'umi';
import type { Service } from '@/models/lichhen/typings';
import type { ServiceModelState } from '@/models/lichhen/typings';
import { SERVICE_CATEGORIES, SERVICE_CATEGORY_COLOR } from '@/constants/lichhen';
import { formatCurrency } from '@/utils/lichhen';
import ServiceFormModal from './components/ServiceFormModal';
import styles from './index.less';

interface Props extends ConnectProps {
  service: ServiceModelState;
}

const DichVu: React.FC<Props> = ({ dispatch, service }) => {
  const { list: services } = service;
  const [formVisible, setFormVisible] = useState(false);
  const [editItem, setEditItem] = useState<Service | null>(null);
  const [filterCategory, setFilterCategory] = useState<string | null>(null);

  const filtered = filterCategory ? services.filter((s) => s.category === filterCategory) : services;

  const getCategoryLabel = (cat: string) => {
    const c = SERVICE_CATEGORIES.find((x) => x.value === cat);
    return c ? `${c.icon} ${c.label}` : cat;
  };

  const handleFormSubmit = (values: Partial<Service>) => {
    if (editItem) {
      dispatch!({ type: 'service/update', payload: { ...editItem, ...values } });
    } else {
      dispatch!({ type: 'service/create', payload: values });
    }
    setFormVisible(false);
  };

  const columns = [
    {
      title: 'Tên dịch vụ',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: Service) => (
        <div>
          <div style={{ fontWeight: 600 }}>{name}</div>
          <div style={{ fontSize: 12, color: '#888' }}>{record.description}</div>
        </div>
      ),
    },
    {
      title: 'Danh mục',
      dataIndex: 'category',
      key: 'category',
      render: (cat: string) => (
        <Tag color={SERVICE_CATEGORY_COLOR[cat] ?? 'default'}>{getCategoryLabel(cat)}</Tag>
      ),
    },
    {
      title: 'Giá',
      dataIndex: 'price',
      key: 'price',
      align: 'right' as const,
      render: (price: number) => (
        <span style={{ fontWeight: 600, color: '#52c41a' }}>{formatCurrency(price)}</span>
      ),
      sorter: (a: Service, b: Service) => a.price - b.price,
    },
    {
      title: 'Thời gian',
      dataIndex: 'duration',
      key: 'duration',
      align: 'center' as const,
      render: (d: number) => <Tag color="geekblue">{d} phút</Tag>,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      align: 'center' as const,
      render: (status: string) => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status === 'active' ? 'Đang cung cấp' : 'Tạm ngưng'}
        </Tag>
      ),
    },
    {
      title: 'Thao tác',
      key: 'action',
      align: 'center' as const,
      render: (_: any, record: Service) => (
        <Space>
          <Tooltip title="Chỉnh sửa">
            <Button type="primary" icon={<EditOutlined />} size="small"
              onClick={() => { setEditItem(record); setFormVisible(true); }} />
          </Tooltip>
          <Popconfirm title="Xác nhận xóa?" onConfirm={() => dispatch!({ type: 'service/remove', payload: record.id })}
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
        {SERVICE_CATEGORIES.map((cat) => {
          const count = services.filter((s) => s.category === cat.value).length;
          return (
            <Col key={cat.value} span={4}>
              <Card size="small" hoverable
                onClick={() => setFilterCategory(filterCategory === cat.value ? null : cat.value)}
                style={{
                  cursor: 'pointer', borderRadius: 8,
                  border: filterCategory === cat.value ? '2px solid #1890ff' : undefined,
                }}>
                <Statistic title={`${cat.icon} ${cat.label}`} value={count}
                  suffix="dịch vụ" valueStyle={{ fontSize: 18 }} />
              </Card>
            </Col>
          );
        })}
      </Row>

      <Card
        title={
          <Space>
            <AppstoreOutlined />Danh sách dịch vụ
            {filterCategory && (
              <Tag closable onClose={() => setFilterCategory(null)} color="blue">
                {getCategoryLabel(filterCategory)}
              </Tag>
            )}
          </Space>
        }
        extra={
          <Button type="primary" icon={<PlusOutlined />}
            onClick={() => { setEditItem(null); setFormVisible(true); }}>
            Thêm dịch vụ
          </Button>
        }
      >
        <Table columns={columns} dataSource={filtered} rowKey="id" pagination={{ pageSize: 10 }} />
      </Card>

      <ServiceFormModal
        visible={formVisible}
        editItem={editItem}
        onSubmit={handleFormSubmit}
        onCancel={() => setFormVisible(false)}
      />
    </div>
  );
};

export default connect(({ service }: any) => ({ service }))(DichVu);

