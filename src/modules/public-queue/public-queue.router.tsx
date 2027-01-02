'use client';

import { use, useState, useSyncExternalStore } from 'react';
import { Alert, Button, Card, Form, Input, Spin, Typography } from 'antd';
import type { AxiosError } from 'axios';
import { useLiveQueue } from './public-queue.hooks';
import { tokenProofSchema, type TokenProofInput } from './public-queue.schema';
import {
  clearTokenProof,
  getTokenProof,
  saveTokenProof,
} from './public-queue.storage';
import { LiveQueueCard } from './components/LiveQueueCard';
import { JoinForm } from './components/JoinForm';
import { PrivacyFooter } from './components/PrivacyFooter';
import { TokenStatusCard } from './components/TokenStatusCard';
import { ThemeToggle } from '@/shared/components/ThemeToggle';

interface PublicBranchRouterProps {
  params: Promise<{ branchId: string }>;
}

export const PublicBranchRouter = ({ params }: PublicBranchRouterProps) => {
  const { branchId } = use(params);
  const liveQueueQuery = useLiveQueue(branchId);

  if (liveQueueQuery.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Spin />
      </div>
    );
  }

  const axiosErr = liveQueueQuery.error as AxiosError | null;
  if (axiosErr?.response?.status === 404 || !liveQueueQuery.data) {
    return (
      <div className="mx-auto max-w-lg p-6">
        <Alert
          type="warning"
          message="This salon is not available right now"
          showIcon
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg p-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <Typography.Title level={3} className="!mb-0">
          Join Queue
        </Typography.Title>
        <ThemeToggle />
      </div>
      <LiveQueueCard data={liveQueueQuery.data} />
      <Card title="Your Details">
        <JoinForm branchId={branchId} services={liveQueueQuery.data.services} />
      </Card>
      <PrivacyFooter />
    </div>
  );
};

interface PublicTokenRouterProps {
  params: Promise<{ branchId: string; tokenId: string }>;
}

const emptySubscribe = () => () => {};
const getServerProofSnapshot = (): string | null => null;

export const PublicTokenRouter = ({ params }: PublicTokenRouterProps) => {
  const { tokenId } = use(params);
  const storedRaw = useSyncExternalStore(
    emptySubscribe,
    () => {
      const stored = getTokenProof(tokenId);
      return stored ? JSON.stringify(stored) : null;
    },
    getServerProofSnapshot,
  );
  const [manualProof, setManualProof] = useState<TokenProofInput | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const storedProof: TokenProofInput | null = (() => {
    if (!storedRaw) {
      return null;
    }
    const parsed = JSON.parse(storedRaw) as { phone?: string; join_code?: string };
    if (parsed.phone) {
      return { phone: parsed.phone };
    }
    if (parsed.join_code) {
      return { join_code: parsed.join_code };
    }
    return null;
  })();

  const proof = manualProof ?? storedProof;

  const handleProofSubmit = (values: { phone?: string; join_code?: string }) => {
    setFormError(null);
    const parsed = tokenProofSchema.safeParse({
      phone: values.phone?.trim() || undefined,
      join_code: values.join_code?.trim() || undefined,
    });
    if (!parsed.success) {
      setFormError(
        parsed.error.issues[0]?.message ?? 'Enter your phone number or join code',
      );
      return;
    }
    saveTokenProof({ tokenId, ...parsed.data });
    setManualProof(parsed.data);
  };

  return (
    <div className="mx-auto max-w-lg p-6">
      <Typography.Title level={3}>Your Queue Token</Typography.Title>
      {proof ? (
        <TokenStatusCard
          tokenId={tokenId}
          proof={proof}
          onProofInvalid={() => {
            clearTokenProof(tokenId);
            setManualProof(null);
          }}
        />
      ) : (
        <Card title="Verify Your Token">
          {formError ? (
            <Alert type="error" message={formError} showIcon className="mb-4" />
          ) : null}
          <Form layout="vertical" onFinish={handleProofSubmit}>
            <Form.Item label="Phone Number" name="phone">
              <Input placeholder="10-digit mobile number" maxLength={10} />
            </Form.Item>
            <Form.Item label="Or Join Code" name="join_code">
              <Input placeholder="6-character join code" maxLength={10} />
            </Form.Item>
            <Button type="primary" htmlType="submit" block>
              View Token Status
            </Button>
          </Form>
        </Card>
      )}
    </div>
  );
};
