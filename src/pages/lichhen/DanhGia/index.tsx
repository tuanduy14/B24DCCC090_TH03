import React, { useState } from 'react';
import { connect } from 'umi';
import {
  Card, Rate, Space, Avatar, Tag, Button,
  Typography, Empty, Select, Row, Col,
  Statistic, Progress, Popconfirm, Tooltip,
} from 'antd';
import { StarOutlined, UserOutlined, MessageOutlined, DeleteOutlined } from '@ant-design/icons';
import type { ConnectProps } from 'umi';
import type { Review, Employee, Service, Appointment } from '@/models/lichhen/typings';
import type {
  ReviewModelState, EmployeeModelState, ServiceModelState, AppointmentModelState,
} from '@/models/lichhen/typings';
import { AppointmentStatus } from '@/constants/lichhen';
import { calculateAverageRating, formatDateTime } from '@/utils/lichhen';
import ReplyModal from './components/ReplyModal';
import ReviewFormModal from './components/ReviewFormModal';
import styles from './index.less';

const { Text, Paragraph } = Typography;
const { Option } = Select;

interface Props extends ConnectProps {
  review: ReviewModelState;
  employee: EmployeeModelState;
  service: ServiceModelState;
  appointment: AppointmentModelState;
}

const DanhGia: React.FC<Props> = ({ dispatch, review, employee, service, appointment }) => {
  const { list: reviews } = review;
  const { list: employees } = employee;
  const { list: services } = service;
  const { list: appointments } = appointment;

  const [filterEmployee, setFilterEmployee] = useState<string | undefined>(undefined);
  const [replyVisible, setReplyVisible] = useState(false);
  const [replyItem, setReplyItem] = useState<Review | null>(null);
  const [formVisible, setFormVisible] = useState(false);

  const completedApts = appointments.filter((a) => a.status === AppointmentStatus.COMPLETED);
  const reviewedIds = new Set(reviews.map((r) => r.appointmentId));
  const pendingReviewApts = completedApts.filter((a) => !reviewedIds.has(a.id));

  const filteredReviews = filterEmployee
    ? reviews.filter((r) => r.employeeId === filterEmployee)
    : reviews;

  const getEmployee = (id: string) => employees.find((e) => e.id === id);
  const getService = (id: string) => services.find((s) => s.id === id);

  const ratingDist = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }));

  const overallAvg = calculateAverageRating(filteredReviews);

  return (
    <div className={styles.container}>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={8}>
          <Card>
            <Space direction="vertical" style={{ width: '100%', alignItems: 'center' }}>
              <Statistic title="Đánh giá trung bình" value={overallAvg} suffix="/ 5"
                precision={1} prefix={<StarOutlined style={{ color: '#faad14' }} />}
                valueStyle={{ color: '#faad14', fontSize: 36 }} />
              <Rate disabled value={parseFloat(overallAvg)} allowHalf />
              <Text type="secondary">{filteredReviews.length} đánh giá</Text>
            </Space>
          </Card>
        </Col>
        <Col span={16}>
          <Card title="Phân bố sao">
            {ratingDist.map(({ star, count }) => (
              <Space key={star} style={{ width: '100%', marginBottom: 4 }}>
                <Rate disabled defaultValue={star} count={5} style={{ fontSize: 12 }} />
                <Progress
                  percent={reviews.length ? Math.round((count / reviews.length) * 100) : 0}
                  size="small" style={{ flex: 1, minWidth: 200 }}
                  format={() => `${count}`}
                />
              </Space>
            ))}
          </Card>
        </Col>
      </Row>

      <Card title="Đánh giá theo nhân viên" style={{ marginBottom: 16 }}>
        <Row gutter={16}>
          {employees.map((emp) => {
            const empRevs = reviews.filter((r) => r.employeeId === emp.id);
            const avg = calculateAverageRating(empRevs);
            return (
              <Col key={emp.id} span={8} style={{ marginBottom: 12 }}>
                <Card size="small" style={{ borderRadius: 8 }}>
                  <Space>
                    <Avatar icon={<UserOutlined />} style={{ backgroundColor: '#1890ff' }} />
                    <div>
                      <div style={{ fontWeight: 600 }}>{emp.name}</div>
                      <Space>
                        <Rate disabled value={parseFloat(avg)} allowHalf style={{ fontSize: 12 }} />
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {avg} ({empRevs.length})
                        </Text>
                      </Space>
                    </div>
                  </Space>
                </Card>
              </Col>
            );
          })}
        </Row>
      </Card>

      <Card
        title={<Space><StarOutlined />Tất cả đánh giá</Space>}
        extra={
          <Space>
            <Select placeholder="Lọc nhân viên" allowClear style={{ width: 180 }} onChange={setFilterEmployee}>
              {employees.map((e) => <Option key={e.id} value={e.id}>{e.name}</Option>)}
            </Select>
            {pendingReviewApts.length > 0 && (
              <Button type="primary" icon={<StarOutlined />} onClick={() => setFormVisible(true)}>
                Thêm đánh giá ({pendingReviewApts.length})
              </Button>
            )}
          </Space>
        }
      >
        {filteredReviews.length === 0 ? (
          <Empty description="Chưa có đánh giá nào" />
        ) : (
          filteredReviews.map((rev) => {
            const emp = getEmployee(rev.employeeId);
            const svc = getService(rev.serviceId);
            return (
              <Card key={rev.id} size="small" style={{ marginBottom: 12, borderRadius: 8 }}>
                <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                  <Space>
                    <Avatar icon={<UserOutlined />} />
                    <div>
                      <div style={{ fontWeight: 600 }}>{rev.customerName}</div>
                      <Space>
                        <Tag color="blue">{emp?.name}</Tag>
                        <Tag color="green">{svc?.name}</Tag>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {formatDateTime(rev.createdAt)}
                        </Text>
                      </Space>
                    </div>
                  </Space>
                  <Space>
                    <Rate disabled value={rev.rating} style={{ fontSize: 13 }} />
                    <Tooltip title="Phản hồi">
                      <Button icon={<MessageOutlined />} size="small"
                        onClick={() => { setReplyItem(rev); setReplyVisible(true); }} />
                    </Tooltip>
                    <Popconfirm title="Xóa đánh giá?"
                      onConfirm={() => dispatch!({ type: 'review/remove', payload: rev.id })}
                      okText="Xóa" cancelText="Hủy">
                      <Button danger icon={<DeleteOutlined />} size="small" />
                    </Popconfirm>
                  </Space>
                </Space>
                <Paragraph style={{ marginTop: 8, marginBottom: rev.employeeReply ? 8 : 0 }}>
                  {rev.comment}
                </Paragraph>
                {rev.employeeReply && (
                  <div style={{
                    background: '#f0f8ff', borderLeft: '3px solid #1890ff',
                    padding: '8px 12px', borderRadius: '0 6px 6px 0',
                  }}>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      <MessageOutlined /> Phản hồi từ {emp?.name}:
                    </Text>
                    <Paragraph style={{ marginBottom: 0, marginTop: 4 }}>
                      {rev.employeeReply}
                    </Paragraph>
                  </div>
                )}
              </Card>
            );
          })
        )}
      </Card>

      <ReplyModal
        visible={replyVisible}
        review={replyItem}
        employee={replyItem ? getEmployee(replyItem.employeeId) : null}
        onSubmit={({ reply }) => {
          dispatch!({ type: 'review/reply', payload: { id: replyItem!.id, reply } });
          setReplyVisible(false);
        }}
        onCancel={() => setReplyVisible(false)}
      />
      <ReviewFormModal
        visible={formVisible}
        appointments={pendingReviewApts}
        employees={employees}
        services={services}
        onSubmit={(values) => {
          dispatch!({ type: 'review/create', payload: values });
          setFormVisible(false);
        }}
        onCancel={() => setFormVisible(false)}
      />
    </div>
  );
};

export default connect(({ review, employee, service, appointment }: any) => ({
  review, employee, service, appointment,
}))(DanhGia);