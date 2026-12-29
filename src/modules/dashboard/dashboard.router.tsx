import type { ReactNode } from 'react';
import Link from 'next/link';

export const DashboardLayoutRouter = ({ children }: { children: ReactNode }) => {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white px-6 py-4 print:hidden">
        <nav className="mx-auto flex max-w-5xl items-center justify-between">
          <span className="text-lg font-bold text-gray-900">QueueOS</span>
          <div className="flex gap-6 text-sm font-medium text-gray-700">
            <Link href="/dashboard/staff" className="hover:text-blue-600">
              Staff
            </Link>
            <Link href="/dashboard/services" className="hover:text-blue-600">
              Services
            </Link>
            <Link href="/dashboard/share" className="hover:text-blue-600">
              Share QR
            </Link>
          </div>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
    </div>
  );
};

import { DashboardHome } from './components/DashboardHome';

export const DashboardHomeRouter = () => {
  return <DashboardHome />;
};
