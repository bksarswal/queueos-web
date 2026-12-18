import { SignupForm } from '@/modules/auth';

const SignupPage = () => {
  return (
    <>
      <h2 className="mb-6 text-center text-lg font-medium text-gray-700">
        Set up your Hair Salon
      </h2>
      <SignupForm />
    </>
  );
};

export default SignupPage;
