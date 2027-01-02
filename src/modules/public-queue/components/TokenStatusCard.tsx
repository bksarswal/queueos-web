'use client';

import { useEffect, useState } from 'react';
import { Alert, Card, Spin, Steps, Tag, Typography } from 'antd';
import type { AxiosError } from 'axios';
import type { QueueTokenStatus } from '../public-queue.api';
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

const STEP_INDEX: Partial<Record<QueueTokenStatus, number>> = {
  waiting: 0,
  called: 1,
  in_service: 2,
  completed: 3,
};

export const TokenStatusCard = ({
  tokenId,
  proof,
  onProofInvalid,
}: TokenStatusCardProps) => {
  const statusQuery = useTokenStatus(tokenId, proof);
  const cancelMutation = useCancelToken(tokenId);
  const banner = useStatusBanner(statusQuery.data?.status);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return;
    }
    const mq = window.matchMedia('(max-width: 639px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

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
        title="Too many attempts, try again in a few minutes"
        showIcon
      />
    );
  }

  if (errStatus === 404) {
    return (
      <Alert
        type="error"
        title="Token or phone does not match"
        showIcon
      />
    );
  }

  if (statusQuery.isError && !statusQuery.data) {
    return (
      <Alert
        type="warning"
        title="Connection lost, retrying"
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

  const currentStep = STEP_INDEX[status];

  return (
    <>
      <StatusBanner message={banner.message} onDismiss={banner.dismiss} />
      {status === 'called' ? (
        <Alert
          type="warning"
          title="It's your turn! Please head to the counter now."
          showIcon
          className="mb-4 motion-safe:animate-pulse"
        />
      ) : null}
      {statusQuery.isError ? (
        <Alert
          type="warning"
          title="Connection lost, retrying"
          showIcon
          className="mb-4"
        />
      ) : null}
      <Card
        title={`Token ${token_number}`}
        extra={
          statusQuery.isFetching ? (
            <Typography.Text type="secondary" className="text-xs">
              Updating...
            </Typography.Text>
          ) : null
        }
      >
        {currentStep !== undefined ? (
          <Steps
            size="small"
            orientation={isMobile ? 'vertical' : 'horizontal'}
            current={currentStep}
            className="mb-4"
            items={[
              { title: 'Waiting' },
              { title: 'Called' },
              { title: 'In service' },
              { title: 'Done' },
            ]}
          />
        ) : (
          <Alert
            type={status === 'cancelled' ? 'info' : 'warning'}
            title={
              status === 'cancelled'
                ? 'This token has been cancelled.'
                : 'Token marked as no-show. Please see the counter.'
            }
            showIcon
            className="mb-4"
          />
        )}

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
