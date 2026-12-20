import { StaffTable } from './components/StaffTable';

export const StaffRouter = () => {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-gray-900">Staff Management</h1>
      <StaffTable items={[]} currentUserRole="owner" currentUserId="" />
    </div>
  );
};
