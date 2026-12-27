'use client';

import { useState } from 'react';
import { Alert, Button, Card, Space, Spin, Switch, Table, Tag, Typography } from 'antd';
import type { AxiosError } from 'axios';
import { useQueryClient } from '@tanstack/react-query';
import {
  staffQueueQueryKey,
  useCallNextToken,
  useCurrentQueue,
  useToggleOwnBreak,
  useUpdateTokenStatus,
} from '../staff-queue.hooks';
import type { StaffQueueTokenItem } from '../staff-queue.api';

const NO_SHOW_GRACE_MS = 5 * 60 * 1000;

interface QueueConsoleProps {
  branchId: string;
  staffId: string;
  initialOnBreak?: boolean;
}

const mapQueueError = (err: unknown): { message: string; shouldRefetch: boolean } => {
  const axiosErr = err as AxiosError<{ code?: string; message?: string }>;
  const code = axiosErr.response?.data?.code;
  if (code === 'INVALID_QUEUE_TRANSITION') {
    return {
      message: 'This action is no longer valid for the current token or staff state.',
      shouldRefetch: true,
    };
  }
  if (code === 'QUEUE_TOKEN_ALREADY_ACTIVE') {
    return {
      message: 'Customer already has an active token in this queue.',
      shouldRefetch: false,
    };
  }
  if (code === 'FORBIDDEN') {
    return {
      message: 'You do not have permission to perform this action.',
      shouldRefetch: false,
    };
  }
  return {
    message: axiosErr.response?.data?.message ?? 'Queue action failed.',
    shouldRefetch: false,
  };
};

export const QueueConsole = ({
  branchId,
  staffId,
  initialOnBreak = false,
}: QueueConsoleProps) => {
  const queryClient = useQueryClient();
  const [isOnBreak, setIsOnBreak] = useState(initialOnBreak);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const queueQuery = useCurrentQueue(branchId);
  const callNextMutation = useCallNextToken(branchId);
  const statusMutation = useUpdateTokenStatus(branchId);
  const breakMutation = useToggleOwnBreak(branchId, staffId);

  const tokens = queueQuery.data ?? [];
  const hasOwnActiveToken = tokens.some(
    (t) =>
      t.staff_id === staffId &&
      (t.status === 'called' || t.status === 'in_service'),
  );

  const handleError = (err: unknown) => {
    const mapped = mapQueueError(err);
    setErrorMessage(mapped.message);
    if (mapped.shouldRefetch) {
      void queryClient.invalidateQueries({
        queryKey: staffQueueQueryKey(branchId),
      });
    }
  };

  const handleCallNext = async () => {
    setErrorMessage(null);
    try {
      await callNextMutation.mutateAsync();
    }
    catch (err: unknown)
    {
      handleError(err);
    }
  };

  const handleStatusChange = async (
    tokenId: string,
    status: 'in_service' | 'completed' | 'no_show',
  ) => {
    setErrorMessage(null);
    try {
      await statusMutation.mutateAsync({ tokenId, payload: { status } });
    }
    catch (err: unknown)
    {
      handleError(err);
    }
  };

  const handleBreakToggle = async (checked: boolean) => {
    setErrorMessage(null);
    try {
      await breakMutation.mutateAsync(checked ? 'on_break' : 'available');
      setIsOnBreak(checked);
    }
    catch (err: unknown)
    {
      handleError(err);
    }
  };

  const isNoShowEligible = (calledAt: string | null): boolean => {
    if (!calledAt) {
      return false;
    }
    return Date.now() - new Date(calledAt).getTime() >= NO_SHOW_GRACE_MS;
  };

  return (
    <Card
      title="Staff Queue Console"
      extra={
        <Space>
          <Typography.Text>On Break</Typography.Text>
          <Switch
            checked={isOnBreak}
            loading={breakMutation.isPending}
            onChange={handleBreakToggle}
            aria-label="On Break"
          />
          <Button
            type="primary"
            disabled={isOnBreak || hasOwnActiveToken}
            loading={callNextMutation.isPending}
            onClick={handleCallNext}
          >
            Call Next
          </Button>
        </Space>
      }
    >
      {errorMessage ? (
        <Alert type="error" message={errorMessage} showIcon className="mb-4" />
      ) : null}

      {queueQuery.isLoading ? (
        <Spin />
      ) : (
        <Table<StaffQueueTokenItem>
          rowKey={(r) => r.tokenId ?? r.token_number}
          dataSource={tokens}
          pagination={false}
          columns={[
            { title: 'Token', dataIndex: 'token_number', key: 'token_number' },
            { title: 'Service', dataIndex: 'service_name', key: 'service_name' },
            {
              title: 'Status',
              dataIndex: 'status',
              key: 'status',
              render: (status: string) => <Tag>{status}</Tag>,
            },
            {
              title: 'Actions',
              key: 'actions',
              render: (_, record) => {
                const targetId = record.tokenId ?? record.token_number;
                if (record.status === 'called') {
                  return (
                    <Space>
                      <Button
                        size="small"
                        type="primary"
                        onClick={() => handleStatusChange(targetId, 'in_service')}
                      >
                        Start Service
                      </Button>
                      <Button
                        size="small"
                        danger
                        disabled={!isNoShowEligible(record.called_at)}
                        onClick={() => handleStatusChange(targetId, 'no_show')}
                      >
                        No-Show
                      </Button>
                    </Space>
                  );
                }
                if (record.status === 'in_service') {
                  return (
                    <Button
                      size="small"
                      onClick={() => handleStatusChange(targetId, 'completed')}
                    >
                      Complete
                    </Button>
                  );
                }
                return null;
              },
            },
          ]}
        />
      )}
    </Card>
  );
};
