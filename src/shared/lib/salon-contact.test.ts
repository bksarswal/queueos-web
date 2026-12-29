import { describe, it, expect } from 'vitest';
import { getSalonContact } from './salon-contact';

describe('getSalonContact', () => {
  it('returns tel and wa.me links with country code 91 for valid 10-digit number', () => {
    expect(getSalonContact('9876543210')).toEqual({
      phone: '9876543210',
      telHref: 'tel:+919876543210',
      waHref: 'https://wa.me/919876543210',
    });
  });

  it('returns null for empty or undefined value without throwing', () => {
    expect(getSalonContact('')).toBeNull();
    expect(getSalonContact(undefined)).toBeNull();
  });

  it('returns null for invalid phone without throwing', () => {
    expect(getSalonContact('12345')).toBeNull();
    expect(getSalonContact('5876543210')).toBeNull();
  });
});
