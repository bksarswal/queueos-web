'use client';

import { Alert } from 'antd';

interface StatusBannerProps {
  message: string | null;
  onDismiss: () => void;
}

export const StatusBanner = ({ message, onDismiss }: StatusBannerProps) => {
  if (!message) {
    return null;
  }

  return (
    <Alert
      type="info"
      message={message}
      closable
      onClose={onDismiss}
      showIcon
      className="mb-4"
    />
  );
};
