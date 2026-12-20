'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, Button, Form, Input } from 'antd';
import { createZodAntdRule } from '@/shared/lib/zodAntdRule';
import { changePassword } from '../auth.api';
import {
  changePasswordSchema,
  type ChangePasswordInput,
} from '../auth.schema';

export const ChangePasswordForm = () => {
  const router = useRouter();
  const [form] = Form.useForm<ChangePasswordInput>();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFinish = async (values: ChangePasswordInput) => {
    setErrorMessage(null);
    setLoading(true);
    try {
      await changePassword(values);
      router.push('/dashboard');
    }
    catch (err: unknown)
    {
      const message =
        err instanceof Error ? err.message : 'Unable to change password';
      setErrorMessage(message);
    }
    finally
    {
      setLoading(false);
    }
  };

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleFinish}
      requiredMark={false}
    >
      {errorMessage && (
        <Alert type="error" title={errorMessage} showIcon className="mb-4" />
      )}

      <Form.Item
        name="currentPassword"
        label="Current Password"
        rules={[createZodAntdRule(changePasswordSchema.shape.currentPassword)]}
      >
        <Input.Password
          placeholder="Enter current password"
          autoComplete="current-password"
        />
      </Form.Item>

      <Form.Item
        name="newPassword"
        label="New Password"
        rules={[createZodAntdRule(changePasswordSchema.shape.newPassword)]}
      >
        <Input.Password
          placeholder="At least 8 characters"
          autoComplete="new-password"
        />
      </Form.Item>

      <Button type="primary" htmlType="submit" loading={loading} block>
        Change Password
      </Button>
    </Form>
  );
};
