'use client';

import { Button, Form, Input, InputNumber, Modal } from 'antd';
import { createZodAntdRule } from '@/shared/lib/zodAntdRule';
import {
  createServiceSchema,
  type CreateServiceInput,
} from '../service.schema';

interface ServiceFormProps {
  open: boolean;
  loading?: boolean;
  onCancel: () => void;
  onSubmit: (values: CreateServiceInput) => Promise<void> | void;
}

export const ServiceForm = ({
  open,
  loading = false,
  onCancel,
  onSubmit,
}: ServiceFormProps) => {
  const [form] = Form.useForm<CreateServiceInput>();

  const handleFinish = async (values: CreateServiceInput) => {
    await onSubmit(values);
    form.resetFields();
  };

  return (
    <Modal
      title="Add Service"
      open={open}
      onCancel={onCancel}
      footer={null}
      destroyOnHidden
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        requiredMark={false}
      >
        <Form.Item
          name="name"
          label="Service Name"
          rules={[createZodAntdRule(createServiceSchema.shape.name)]}
        >
          <Input placeholder="Haircut" />
        </Form.Item>

        <Form.Item
          name="duration_mins"
          label="Duration (mins)"
          rules={[createZodAntdRule(createServiceSchema.shape.duration_mins)]}
        >
          <InputNumber min={1} max={600} className="w-full" />
        </Form.Item>

        <Form.Item
          name="price"
          label="Price"
          rules={[createZodAntdRule(createServiceSchema.shape.price)]}
        >
          <InputNumber min={0} className="w-full" />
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
