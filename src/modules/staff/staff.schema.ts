import { z } from 'zod';

const staffStatusEnum = z.enum(['available', 'busy', 'on_break', 'inactive']);
const staffRoleEnum = z.enum(['owner', 'staff']);

export const createStaffSchema = z.object({
  name: z.string().trim().min(2).max(100),
  role: staffRoleEnum.optional(),
  user_id: z.string().trim().min(1).optional(),
});

export const updateStaffSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    role: staffRoleEnum.optional(),
    status: staffStatusEnum.optional(),
  })
  .refine(
    (data) =>
      data.name !== undefined ||
      data.role !== undefined ||
      data.status !== undefined,
    { message: 'At least one field must be provided' },
  );

export const createStaffLoginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
});

export type CreateStaffInput = z.infer<typeof createStaffSchema>;
export type UpdateStaffInput = z.infer<typeof updateStaffSchema>;
export type CreateStaffLoginInput = z.infer<typeof createStaffLoginSchema>;
