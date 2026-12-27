'use client';

import { Card, List, Tag, Typography } from 'antd';
import type { LiveQueueResponse } from '../public-queue.api';

interface LiveQueueCardProps {
  data: LiveQueueResponse;
}

export const LiveQueueCard = ({ data }: LiveQueueCardProps) => {
  return (
    <Card title="Live Queue" className="mb-6">
      <div className="mb-4 flex flex-wrap gap-3">
        <Tag color={data.queue_status === 'open' ? 'green' : 'default'}>
          {data.queue_status === 'open' ? 'Open' : 'Unavailable'}
        </Tag>
        <Typography.Text>
          Customers ahead: <strong>{data.customers_ahead}</strong>
        </Typography.Text>
        <Typography.Text>
          Estimated wait:{' '}
          <strong>
            {data.estimated_wait_mins !== null
              ? `${data.estimated_wait_mins} mins`
              : 'Unavailable'}
          </strong>
        </Typography.Text>
        {data.fastest_available_staff ? (
          <Typography.Text>
            Next available: <strong>{data.fastest_available_staff.name}</strong>
          </Typography.Text>
        ) : null}
        {data.recommended_arrival_time ? (
          <Typography.Text>
            Recommended arrival:{' '}
            <strong>
              {new Date(data.recommended_arrival_time).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </strong>
          </Typography.Text>
        ) : null}
      </div>

      <List
        size="small"
        header={<strong>Services</strong>}
        dataSource={data.services}
        renderItem={(svc) => (
          <List.Item>
            <span>{svc.name}</span>
            <span>
              {svc.duration_mins} mins · ₹{svc.price}
            </span>
          </List.Item>
        )}
      />
    </Card>
  );
};
