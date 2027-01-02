import type { ReactNode } from 'react';
import { LoginForm } from './components/LoginForm';
import { SignupForm } from './components/SignupForm';
import { ChangePasswordForm } from './components/ChangePasswordForm';

export const AuthLayoutRouter = ({ children }: { children: ReactNode }) => {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
            QueueOS
          </h1>
        </div>
        {children}
      </div>
    </main>
  );
};

export const LoginRouter = () => {
  return (
    <>
      <h2 className="mb-6 text-center text-lg font-medium text-gray-700 dark:text-gray-300">
        Sign in to your salon
      </h2>
      <LoginForm />
    </>
  );
};

export const SignupRouter = () => {
  return (
    <>
      <h2 className="mb-6 text-center text-lg font-medium text-gray-700 dark:text-gray-300">
        Set up your Hair Salon
      </h2>
      <SignupForm />
    </>
  );
};

export const ChangePasswordRouter = () => {
  return (
    <>
      <h2 className="mb-6 text-center text-lg font-medium text-gray-700 dark:text-gray-300">
        Change your password
      </h2>
      <ChangePasswordForm />
    </>
  );
};
