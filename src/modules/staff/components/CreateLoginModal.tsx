'use client';

import { useState } from 'react';
import { Alert, Button, Form, Input, Modal } from 'antd';
import { createZodAntdRule } from '@/shared/lib/zodAntdRule';
import {
  createStaffLoginSchema,
  type CreateStaffLoginInput,
} from '../staff.schema';

interface CreateLoginModalProps {
  open: boolean;
  staffName: string;
  loading?: boolean;
  onCancel: () => void;
  onSubmit: (values: CreateStaffLoginInput) => Promise<{ tempPassword: string }>;
}

export const CreateLoginModal = ({
  open,
  staffName,
  loading = false,
  onCancel,
  onSubmit,
}: CreateLoginModalProps) => {
  const [form] = Form.useForm<CreateStaffLoginInput>();
  const [tempPassword, setTempPassword] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleFinish = async (values: CreateStaffLoginInput) => {
    const result = await onSubmit(values);
    setTempPassword(result.tempPassword);
  };

  const handleClose = () => {
    setTempPassword(null);
    setCopied(false);
    form.resetFields();
    onCancel();
  };

  const handleCopy = async () => {
    if (!tempPassword) return;
    await navigator.clipboard?.writeText(tempPassword);
    setCopied(true);
  };

  return (
    <Modal
      title={`Create Login for ${staffName}`}
      open={open}
      onCancel={handleClose}
      footer={null}
      destroyOnHidden
    >
      {tempPassword ? (
        <div className="space-y-4">
          <Alert
            type="warning"
            title="Copy this temporary password now. It will not be shown again."
            showIcon
          />
          <Input
            value={tempPassword}
            readOnly
            aria-label="Temporary password"
          />
          <div className="flex justify-end gap-2">
            <Button onClick={handleCopy}>
              {copied ? 'Copied!' : 'Copy'}
            </Button>
            <Button type="primary" onClick={handleClose}>
              Done
            </Button>
          </div>
        </div>
      ) : (
        <Form
          form={form}
          layout="vertical"
          onFinish={handleFinish}
          requiredMark={false}
        >
          <Form.Item
            name="email"
            label="Staff Email"
            rules={[createZodAntdRule(createStaffLoginSchema.shape.email)]}
          >
            <Input type="email" placeholder="asha@salon.com" />
          </Form.Item>

          <div className="flex justify-end gap-2">
            <Button onClick={handleClose}>Cancel</Button>
            <Button type="primary" htmlType="submit" loading={loading}>
              Create Login
            </Button>
          </div>
        </Form>
      )}
    </Modal>
  );
};
