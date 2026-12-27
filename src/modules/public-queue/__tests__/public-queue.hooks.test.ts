// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { joinQueueSchema } from '../public-queue.schema';
import {
  clearTokenProof,
  getTokenProof,
  saveTokenProof,
} from '../public-queue.storage';

describe('public-queue schema & storage', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  it('JoinForm schema rejects phone with 9 digits and without DPDP consent', () => {
    const shortPhone = joinQueueSchema.safeParse({
      name: 'Rakesh',
      phone: '987654321',
      service_id: 'svc-1',
      dpdp_consent: true,
    });
    expect(shortPhone.success).toBe(false);

    const noConsent = joinQueueSchema.safeParse({
      name: 'Rakesh',
      phone: '9876543210',
      service_id: 'svc-1',
      dpdp_consent: false,
    });
    expect(noConsent.success).toBe(false);
  });

  it('sessionStorage removes previous token key on new join and clears on terminal status', () => {
    saveTokenProof({ tokenId: 'tok-1', phone: '9876543210', join_code: 'AAA111' });
    expect(getTokenProof('tok-1')?.phone).toBe('9876543210');

    saveTokenProof({ tokenId: 'tok-2', phone: '9876543211', join_code: 'BBB222' });
    expect(getTokenProof('tok-1')).toBeNull();
    expect(getTokenProof('tok-2')?.join_code).toBe('BBB222');

    clearTokenProof('tok-2');
    expect(getTokenProof('tok-2')).toBeNull();
  });
});
