import { ChangePasswordForm } from '@/modules/auth';

const ChangePasswordPage = () => {
  return (
    <>
      <h2 className="mb-6 text-center text-lg font-medium text-gray-700">
        Change your password
      </h2>
      <ChangePasswordForm />
    </>
  );
};

export default ChangePasswordPage;
