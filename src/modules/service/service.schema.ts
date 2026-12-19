import { z } from 'zod';

const serviceStatusEnum = z.enum(['active', 'inactive']);

export const createServiceSchema = z.object({
  name: z.string().trim().min(2).max(100),
  duration_mins: z.coerce.number().int().min(5).max(480),
  price: z.coerce.number().min(0),
});

export const updateServiceSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    duration_mins: z.coerce.number().int().min(5).max(480).optional(),
    price: z.coerce.number().min(0).optional(),
    status: serviceStatusEnum.optional(),
  })
  .refine(
    (data) =>
      data.name !== undefined ||
      data.duration_mins !== undefined ||
      data.price !== undefined ||
      data.status !== undefined,
    { message: 'At least one field must be provided' },
  );

export type CreateServiceInput = z.infer<typeof createServiceSchema>;
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>;
