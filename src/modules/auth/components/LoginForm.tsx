'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Alert, Button, Form, Input } from 'antd';
import { createZodAntdRule } from '@/shared/lib/zodAntdRule';
import { login } from '../auth.api';
import { loginSchema, type LoginInput } from '../auth.schema';

export const LoginForm = () => {
  const router = useRouter();
  const [form] = Form.useForm<LoginInput>();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFinish = async (values: LoginInput) => {
    setErrorMessage(null);
    setLoading(true);
    try {
      const res = await login(values);
      if (res.data.user.must_change_password) {
        router.push('/change-password');
        return;
      }
      router.push('/dashboard');
    }
    catch
    {
      setErrorMessage('Invalid email or password');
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
        <Alert
          type="error"
          title={errorMessage}
          showIcon
          className="mb-4"
        />
      )}

      <Form.Item
        name="email"
        label="Email"
        rules={[createZodAntdRule(loginSchema.shape.email)]}
      >
        <Input type="email" placeholder="owner@salon.com" autoComplete="email" />
      </Form.Item>

      <Form.Item
        name="password"
        label="Password"
        rules={[createZodAntdRule(loginSchema.shape.password)]}
      >
        <Input.Password
          placeholder="Enter your password"
          autoComplete="current-password"
        />
      </Form.Item>

      <Button type="primary" htmlType="submit" loading={loading} block>
        Log in
      </Button>

      <p className="mt-4 text-center text-sm text-gray-600 dark:text-gray-400">
        New salon?{' '}
        <Link href="/signup" className="font-medium text-blue-600 hover:underline">
          Create an account
        </Link>
      </p>
    </Form>
  );
};
