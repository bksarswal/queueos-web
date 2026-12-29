'use client';

import { getSalonContact } from '@/shared/lib/salon-contact';

export const PrivacyFooter = () => {
  const contact = getSalonContact();

  if (!contact) {
    return (
      <footer className="mt-6 text-center text-xs text-gray-500">
        Data deletion requests: contact the salon at the branch.
      </footer>
    );
  }

  return (
    <footer className="mt-6 text-center text-xs text-gray-500">
      Data deletion request? WhatsApp or call the salon:{' '}
      <a
        href={contact.waHref}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-600 underline"
      >
        WhatsApp
      </a>{' '}
      ·{' '}
      <a href={contact.telHref} className="text-blue-600 underline">
        {contact.phone}
      </a>
    </footer>
  );
};
