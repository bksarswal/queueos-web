'use client';

import { useEffect, useRef, useState } from 'react';
import type { QueueTokenStatus } from './public-queue.api';

export const getStatusBannerMessage = (
  prevStatus: QueueTokenStatus | undefined,
  nextStatus: QueueTokenStatus | undefined,
): string | null => {
  if (!prevStatus || !nextStatus || prevStatus === nextStatus) {
    return null;
  }

  switch (nextStatus) {
    case 'called':
      return 'Your turn is coming up. Please head to the counter.';
    case 'in_service':
      return 'Your service has started.';
    case 'completed':
      return 'Thank you for visiting. Your service is complete.';
    case 'no_show':
      return 'Your turn was missed. Please see the counter.';
    case 'cancelled':
    case 'waiting':
      return null;
  }
};

/**
 * Tracks status transitions across 5s polls and returns a dismissible banner message.
 * Known limit: if a status changes twice within one 5s poll interval, the intermediate
 * status is not observed and no banner is shown for it; only the final observed
 * transition shows a banner.
 */
export const useStatusBanner = (
  status: QueueTokenStatus | undefined,
): { message: string | null; dismiss: () => void } => {
  const prevStatusRef = useRef<QueueTokenStatus | undefined>(undefined);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!status) {
      return;
    }

    const nextMessage = getStatusBannerMessage(prevStatusRef.current, status);
    prevStatusRef.current = status;

    if (nextMessage !== null) {
      setMessage(nextMessage);
    }
  }, [status]);

  return {
    message,
    dismiss: () => setMessage(null),
  };
};
