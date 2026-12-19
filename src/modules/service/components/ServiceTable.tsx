'use client';

import { Button, Select, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { ServiceItem, ServiceStatus } from '../service.types';

interface ServiceTableProps {
  items: ServiceItem[];
  loading?: boolean;
  onAddClick?: () => void;
  onUpdateStatus?: (serviceId: string, status: ServiceStatus) => void;
}

export const ServiceTable = ({
  items,
  loading = false,
  onAddClick,
  onUpdateStatus,
}: ServiceTableProps) => {
  const columns: ColumnsType<ServiceItem> = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Duration (mins)',
      dataIndex: 'duration_mins',
      key: 'duration_mins',
    },
    {
      title: 'Price',
      dataIndex: 'price',
      key: 'price',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: ServiceStatus, record) => (
        <Select
          aria-label={`Status for ${record.name}`}
          value={status}
          size="small"
          onChange={(nextStatus: ServiceStatus) =>
            onUpdateStatus?.(record._id, nextStatus)
          }
          options={[
            { label: 'Active', value: 'active' },
            { label: 'Inactive', value: 'inactive' },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button type="primary" onClick={onAddClick}>
          Add Service
        </Button>
      </div>
      <Table
        rowKey="_id"
        columns={columns}
        dataSource={items}
        loading={loading}
        pagination={false}
      />
    </div>
  );
};
