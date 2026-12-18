import { SignupForm } from '@/modules/auth';

export default function SignupPage() {
  return (
    <>
      <h2 className="mb-6 text-center text-lg font-medium text-gray-700">
        Set up your Hair Salon
      </h2>
      <SignupForm />
    </>
  );
}
