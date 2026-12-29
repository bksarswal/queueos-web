import { describe, it, expect } from 'vitest';
import { getStatusBannerMessage } from '../public-queue.transition';

describe('getStatusBannerMessage', () => {
  it('returns null for undefined prev, undefined next, and same status', () => {
    expect(getStatusBannerMessage(undefined, 'called')).toBeNull();
    expect(getStatusBannerMessage('waiting', undefined)).toBeNull();
    expect(getStatusBannerMessage('called', 'called')).toBeNull();
  });

  it('returns the called, in_service, completed, and no_show messages on transitions', () => {
    expect(getStatusBannerMessage('waiting', 'called')).toBe(
      'Your turn is coming up. Please head to the counter.',
    );
    expect(getStatusBannerMessage('called', 'in_service')).toBe(
      'Your service has started.',
    );
    expect(getStatusBannerMessage('in_service', 'completed')).toBe(
      'Thank you for visiting. Your service is complete.',
    );
    expect(getStatusBannerMessage('called', 'no_show')).toBe(
      'Your turn was missed. Please see the counter.',
    );
  });

  it('returns null for cancelled and waiting', () => {
    expect(getStatusBannerMessage('waiting', 'cancelled')).toBeNull();
    expect(getStatusBannerMessage('called', 'waiting')).toBeNull();
  });
});
