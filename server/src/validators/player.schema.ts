import { z } from 'zod';

export const createPlayerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.'),
  age: z.coerce
    .number()
    .int('Age must be a whole number.')
    .min(5, 'Age must be at least 5.')
    .max(60, 'Age must be at most 60.'),
  sport: z.string().trim().min(2, 'Sport is required.'),
  userId: z.string().optional().nullable(),
});

export const updatePlayerSchema = createPlayerSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided for update.' }
);
