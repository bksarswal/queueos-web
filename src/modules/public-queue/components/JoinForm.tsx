'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, Button, Checkbox, Form, Input, Select } from 'antd';
import type { AxiosError } from 'axios';
import type { PublicServiceItem } from '../public-queue.api';
import { useJoinQueue } from '../public-queue.hooks';
import { joinQueueSchema, type JoinQueueInput } from '../public-queue.schema';

interface JoinFormProps {
  branchId: string;
  services: PublicServiceItem[];
}

export const JoinForm = ({ branchId, services }: JoinFormProps) => {
  const router = useRouter();
  const [form] = Form.useForm<JoinQueueInput>();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isFormValid, setIsFormValid] = useState(false);
  const joinMutation = useJoinQueue(branchId);

  const handleFinish = async (values: JoinQueueInput) => {
    setErrorMessage(null);
    setSuccessMessage(null);
    const parsed = joinQueueSchema.safeParse(values);
    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message ?? 'Invalid input');
      return;
    }

    try {
      const result = await joinMutation.mutateAsync(parsed.data);
      setSuccessMessage("You're in the queue! Redirecting...");
      router.push(`/b/${branchId}/token/${result.tokenId}`);
    }
    catch (err: unknown)
    {
      const axiosErr = err as AxiosError<{ code?: string; message?: string }>;
      const status = axiosErr.response?.status;
      const code = axiosErr.response?.data?.code;
      if (status === 409 && code === 'QUEUE_TOKEN_ALREADY_ACTIVE') {
        setErrorMessage('You already have an active token in this queue.');
        return;
      }
      if (status === 429 && code === 'RATE_LIMIT_EXCEEDED') {
        setErrorMessage('Too many attempts, try again in a few minutes');
        return;
      }
      setErrorMessage(
        axiosErr.response?.data?.message ?? 'Unable to join the queue',
      );
    }
  };

  return (
    <Form
      form={form}
      layout="vertical"
      validateTrigger={['onBlur', 'onChange']}
      onValuesChange={(_, allValues) => {
        setIsFormValid(joinQueueSchema.safeParse(allValues).success);
      }}
      onFinish={handleFinish}
      initialValues={{ dpdp_consent: false }}
    >
      {successMessage ? (
        <Alert
          type="success"
          title={successMessage}
          showIcon
          className="mb-4"
        />
      ) : null}
      {errorMessage ? (
        <Alert
          type="error"
          message={errorMessage}
          showIcon
          className="mb-4"
        />
      ) : null}

      <Form.Item
        label="Name"
        name="name"
        rules={[{ required: true, message: 'Name is required' }]}
      >
        <Input placeholder="Your name" />
      </Form.Item>

      <Form.Item
        label="Phone"
        name="phone"
        rules={[
          { required: true, message: 'Phone is required' },
          {
            pattern: /^[6-9]\d{9}$/,
            message: 'Enter a valid 10-digit Indian mobile number',
          },
        ]}
      >
        <Input placeholder="10-digit mobile number" maxLength={10} />
      </Form.Item>

      <Form.Item
        label="Service"
        name="service_id"
        rules={[{ required: true, message: 'Please select a service' }]}
      >
        <Select
          placeholder="Select a service"
          options={services.map((s) => ({
            value: s._id,
            label: `${s.name} (${s.duration_mins} mins - ₹${s.price})`,
          }))}
        />
      </Form.Item>

      <Form.Item
        name="dpdp_consent"
        valuePropName="checked"
        rules={[
          {
            validator: (_, value) =>
              value === true
                ? Promise.resolve()
                : Promise.reject(
                    new Error(
                      'You must agree to the DPDP consent to join the queue',
                    ),
                  ),
          },
        ]}
      >
        <Checkbox>
          I consent to my name and phone number being used solely to manage my
          salon queue token (DPDP Act).
        </Checkbox>
      </Form.Item>

      <Button
        type="primary"
        htmlType="submit"
        loading={joinMutation.isPending}
        disabled={!isFormValid}
        className="min-h-[44px]"
        block
      >
        Join Queue
      </Button>
    </Form>
  );
};
