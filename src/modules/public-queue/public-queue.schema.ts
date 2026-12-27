import { z } from 'zod';

const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

export const joinQueueSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  phone: z
    .string()
    .trim()
    .regex(INDIAN_MOBILE_REGEX, 'Enter a valid 10-digit Indian mobile number'),
  service_id: z.string().trim().min(1, 'Please select a service'),
  dpdp_consent: z.literal(true, {
    message: 'You must agree to the DPDP consent to join the queue',
  }),
});

export type JoinQueueInput = z.infer<typeof joinQueueSchema>;

export const tokenProofSchema = z
  .object({
    phone: z
      .string()
      .trim()
      .regex(INDIAN_MOBILE_REGEX, 'Enter a valid 10-digit Indian mobile number')
      .optional(),
    join_code: z.string().trim().min(1).max(10).optional(),
  })
  .refine((data) => Boolean(data.phone || data.join_code), {
    message: 'Enter your phone number or join code',
  });

export type TokenProofInput = z.infer<typeof tokenProofSchema>;
