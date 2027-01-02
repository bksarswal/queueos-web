'use client';

import { Button } from 'antd';
import type { QueueTokenStatus } from '../public-queue.api';

interface CancelButtonProps {
  status: QueueTokenStatus;
  loading?: boolean;
  onCancel: () => void;
}

export const CancelButton = ({
  status,
  loading = false,
  onCancel,
}: CancelButtonProps) => {
  if (status !== 'waiting') {
    return null;
  }

  return (
    <Button
      danger
      loading={loading}
      onClick={onCancel}
      className="mt-4 min-h-[44px]"
    >
      Cancel Token
    </Button>
  );
};
