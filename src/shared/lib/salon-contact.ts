const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

export interface SalonContact {
  phone: string;
  telHref: string;
  waHref: string;
}

/**
 * Reads and validates the salon contact phone number.
 * Note: NEXT_PUBLIC_ values are inlined at build time, so NEXT_PUBLIC_SALON_CONTACT_PHONE
 * must be set in the build environment.
 */
export const getSalonContact = (
  rawPhone: string | undefined = process.env.NEXT_PUBLIC_SALON_CONTACT_PHONE,
): SalonContact | null => {
  const trimmed = rawPhone?.trim() ?? '';
  if (!INDIAN_MOBILE_REGEX.test(trimmed)) {
    return null;
  }

  return {
    phone: trimmed,
    telHref: `tel:+91${trimmed}`,
    waHref: `https://wa.me/91${trimmed}`,
  };
};
