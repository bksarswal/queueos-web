'use client';

import { Button, Form, Input, Modal, Select } from 'antd';
import { createZodAntdRule } from '@/shared/lib/zodAntdRule';
import { createStaffSchema, type CreateStaffInput } from '../staff.schema';

interface StaffFormProps {
  open: boolean;
  loading?: boolean;
  onCancel: () => void;
  onSubmit: (values: CreateStaffInput) => Promise<void> | void;
}

export const StaffForm = ({
  open,
  loading = false,
  onCancel,
  onSubmit,
}: StaffFormProps) => {
  const [form] = Form.useForm<CreateStaffInput>();

  const handleFinish = async (values: CreateStaffInput) => {
    await onSubmit(values);
    form.resetFields();
  };

  return (
    <Modal
      title="Add Staff Member"
      open={open}
      onCancel={onCancel}
      footer={null}
      destroyOnHidden
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        initialValues={{ role: 'staff' }}
        requiredMark={false}
      >
        <Form.Item
          name="name"
          label="Name"
          rules={[createZodAntdRule(createStaffSchema.shape.name)]}
        >
          <Input placeholder="Asha Sharma" />
        </Form.Item>

        <Form.Item
          name="role"
          label="Role"
          rules={[createZodAntdRule(createStaffSchema.shape.role)]}
        >
          <Select
            options={[
              { label: 'Staff', value: 'staff' },
              { label: 'Owner', value: 'owner' },
            ]}
          />
        </Form.Item>

        <div className="flex justify-end gap-2">
          <Button onClick={onCancel}>Cancel</Button>
          <Button type="primary" htmlType="submit" loading={loading}>
            Save
          </Button>
        </div>
      </Form>
    </Modal>
  );
};
