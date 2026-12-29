'use client';

import { useEffect } from 'react';
import { Alert, Card, Spin, Tag, Typography } from 'antd';
import type { AxiosError } from 'axios';
import { useCancelToken, useTokenStatus } from '../public-queue.hooks';
import type { TokenProofInput } from '../public-queue.schema';
import { clearTokenProof } from '../public-queue.storage';
import { useStatusBanner } from '../public-queue.transition';
import { CancelButton } from './CancelButton';
import { StatusBanner } from './StatusBanner';

interface TokenStatusCardProps {
  tokenId: string;
  proof: TokenProofInput;
  onProofInvalid?: () => void;
}

export const TokenStatusCard = ({
  tokenId,
  proof,
  onProofInvalid,
}: TokenStatusCardProps) => {
  const statusQuery = useTokenStatus(tokenId, proof);
  const cancelMutation = useCancelToken(tokenId);
  const banner = useStatusBanner(statusQuery.data?.status);

  const axiosErr = statusQuery.error as AxiosError<{ code?: string }> | null;
  const errStatus = axiosErr?.response?.status;
  const errCode = axiosErr?.response?.data?.code;

  useEffect(() => {
    if (errStatus === 404) {
      clearTokenProof(tokenId);
      onProofInvalid?.();
    }
  }, [errStatus, tokenId, onProofInvalid]);

  if (statusQuery.isLoading) {
    return <Spin />;
  }

  if (errStatus === 429 && errCode === 'RATE_LIMIT_EXCEEDED') {
    return (
      <Alert
        type="error"
        message="Too many attempts, try again in a few minutes"
        showIcon
      />
    );
  }

  if (errStatus === 404) {
    return (
      <Alert
        type="error"
        message="Token or phone does not match"
        showIcon
      />
    );
  }

  if (!statusQuery.data) {
    return null;
  }

  const {
    token_number,
    status,
    service_name,
    estimated_wait_mins,
    customers_ahead,
  } = statusQuery.data;

  return (
    <>
      <StatusBanner message={banner.message} onDismiss={banner.dismiss} />
      <Card title={`Token ${token_number}`}>
      <div className="flex flex-col gap-2">
        <div>
          Status: <Tag>{status}</Tag>
        </div>
        <Typography.Text>Service: {service_name}</Typography.Text>
        <Typography.Text>Customers ahead: {customers_ahead}</Typography.Text>
        <Typography.Text>
          Estimated wait:{' '}
          {estimated_wait_mins !== null
            ? `${estimated_wait_mins} mins`
            : 'Unavailable'}
        </Typography.Text>
      </div>

      <CancelButton
        status={status}
        loading={cancelMutation.isPending}
        onCancel={() => cancelMutation.mutate(proof)}
      />
    </Card>
    </>
  );
};
