import { z } from 'zod';

export const staffTokenStatusSchema = z.object({
  status: z.enum(['in_service', 'completed', 'no_show']),
});

export type StaffTokenStatusInput = z.infer<typeof staffTokenStatusSchema>;
