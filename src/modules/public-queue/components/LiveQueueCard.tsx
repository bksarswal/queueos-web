'use client';

import { useEffect, useRef, useState } from 'react';
import { Card, List, Tag, Typography } from 'antd';
import type { LiveQueueResponse } from '../public-queue.api';

interface LiveQueueCardProps {
  data: LiveQueueResponse;
}

export const LiveQueueCard = ({ data }: LiveQueueCardProps) => {
  const prevAheadRef = useRef(data.customers_ahead);
  const prevWaitRef = useRef(data.estimated_wait_mins);
  const [highlightAhead, setHighlightAhead] = useState(false);
  const [highlightWait, setHighlightWait] = useState(false);

  useEffect(() => {
    if (prevAheadRef.current !== data.customers_ahead) {
      prevAheadRef.current = data.customers_ahead;
      const t1 = setTimeout(() => setHighlightAhead(true), 0);
      const t2 = setTimeout(() => setHighlightAhead(false), 600);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
    return undefined;
  }, [data.customers_ahead]);

  useEffect(() => {
    if (prevWaitRef.current !== data.estimated_wait_mins) {
      prevWaitRef.current = data.estimated_wait_mins;
      const t1 = setTimeout(() => setHighlightWait(true), 0);
      const t2 = setTimeout(() => setHighlightWait(false), 600);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
    return undefined;
  }, [data.estimated_wait_mins]);

  return (
    <Card title="Live Queue" className="mb-6">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-3">
        <div>
          <Tag color={data.queue_status === 'open' ? 'green' : 'default'}>
            {data.queue_status === 'open' ? 'Open' : 'Unavailable'}
          </Tag>
        </div>
        <Typography.Text>
          Customers ahead:{' '}
          <strong
            className={`rounded px-1 transition-all duration-300 ${
              highlightAhead ? 'bg-blue-100 text-blue-800' : ''
            }`}
          >
            {data.customers_ahead}
          </strong>
        </Typography.Text>
        <Typography.Text>
          Estimated wait:{' '}
          <strong
            className={`rounded px-1 transition-all duration-300 ${
              highlightWait ? 'bg-blue-100 text-blue-800' : ''
            }`}
          >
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
