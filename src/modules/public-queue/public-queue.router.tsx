'use client';

import { use, useState } from 'react';
import { Alert, Button, Card, Form, Input, Spin, Typography } from 'antd';
import type { AxiosError } from 'axios';
import { useLiveQueue } from './public-queue.hooks';
import { tokenProofSchema, type TokenProofInput } from './public-queue.schema';
import { getTokenProof, saveTokenProof } from './public-queue.storage';
import { LiveQueueCard } from './components/LiveQueueCard';
import { JoinForm } from './components/JoinForm';
import { PrivacyFooter } from './components/PrivacyFooter';
import { TokenStatusCard } from './components/TokenStatusCard';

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
      <Typography.Title level={3}>Join Queue</Typography.Title>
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

export const PublicTokenRouter = ({ params }: PublicTokenRouterProps) => {
  const { tokenId } = use(params);
  const [proof, setProof] = useState<TokenProofInput | null>(() => {
    const stored = getTokenProof(tokenId);
    if (!stored) {
      return null;
    }
    if (stored.phone) {
      return { phone: stored.phone };
    }
    if (stored.join_code) {
      return { join_code: stored.join_code };
    }
    return null;
  });
  const [formError, setFormError] = useState<string | null>(null);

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
    setProof(parsed.data);
  };

  return (
    <div className="mx-auto max-w-lg p-6">
      <Typography.Title level={3}>Your Queue Token</Typography.Title>
      {proof ? (
        <TokenStatusCard
          tokenId={tokenId}
          proof={proof}
          onProofInvalid={() => setProof(null)}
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
