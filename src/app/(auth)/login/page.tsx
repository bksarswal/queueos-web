import { LoginForm } from '@/modules/auth';

const LoginPage = () => {
  return (
    <>
      <h2 className="mb-6 text-center text-lg font-medium text-gray-700">
        Sign in to your salon
      </h2>
      <LoginForm />
    </>
  );
};

export default LoginPage;
