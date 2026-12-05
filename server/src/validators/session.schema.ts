import { z } from 'zod';

export const createSessionSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format.'),
  sport: z.string().trim().min(2, 'Sport is required.'),
});
