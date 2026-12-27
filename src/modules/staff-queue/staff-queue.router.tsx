'use client';

import { QueueConsole } from './components/QueueConsole';

export const StaffQueueRouter = () => {
  return (
    <div className="space-y-4">
      <QueueConsole branchId="default-branch" staffId="default-staff" />
    </div>
  );
};
