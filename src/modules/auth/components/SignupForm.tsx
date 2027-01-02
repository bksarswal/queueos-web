'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Alert, Button, Form, Input } from 'antd';
import { createZodAntdRule } from '@/shared/lib/zodAntdRule';
import { signup } from '../auth.api';
import { signupSchema, type SignupInput } from '../auth.schema';

export const SignupForm = () => {
  const router = useRouter();
  const [form] = Form.useForm<SignupInput>();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFinish = async (values: SignupInput) => {
    setErrorMessage(null);
    setLoading(true);
    try {
      await signup(values);
      router.push('/dashboard');
    }
    catch (err: unknown)
    {
      const message =
        err instanceof Error ? err.message : 'Unable to create account';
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
        <Alert
          type="error"
          title={errorMessage}
          showIcon
          className="mb-4"
        />
      )}

      <Form.Item
        name="businessName"
        label="Salon / Business Name"
        rules={[createZodAntdRule(signupSchema.shape.businessName)]}
      >
        <Input placeholder="Glow Hair Salon" />
      </Form.Item>

      <Form.Item
        name="branchName"
        label="Branch Name"
        rules={[createZodAntdRule(signupSchema.shape.branchName)]}
      >
        <Input placeholder="Main Branch" />
      </Form.Item>

      <Form.Item
        name="branchAddress"
        label="Branch Address (Optional)"
        rules={[createZodAntdRule(signupSchema.shape.branchAddress)]}
      >
        <Input placeholder="123 MG Road" />
      </Form.Item>

      <Form.Item
        name="ownerName"
        label="Your Name"
        rules={[createZodAntdRule(signupSchema.shape.ownerName)]}
      >
        <Input placeholder="Ravi Kumar" />
      </Form.Item>

      <Form.Item
        name="email"
        label="Email"
        rules={[createZodAntdRule(signupSchema.shape.email)]}
      >
        <Input type="email" placeholder="owner@salon.com" autoComplete="email" />
      </Form.Item>

      <Form.Item
        name="password"
        label="Password"
        rules={[createZodAntdRule(signupSchema.shape.password)]}
      >
        <Input.Password
          placeholder="At least 8 characters"
          autoComplete="new-password"
        />
      </Form.Item>

      <Button type="primary" htmlType="submit" loading={loading} block>
        Create Salon Account
      </Button>

      <p className="mt-4 text-center text-sm text-gray-600 dark:text-gray-400">
        Already have an account?{' '}
        <Link href="/login" className="font-medium text-blue-600 hover:underline">
          Log in
        </Link>
      </p>
    </Form>
  );
};
