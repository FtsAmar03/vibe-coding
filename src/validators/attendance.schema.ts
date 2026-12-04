import { z } from 'zod';

export const attendanceBatchSchema = z.object({
  sessionId: z.string().min(1, 'Session ID is required.'),
  records: z
    .array(
      z.object({
        playerId: z.string().min(1, 'Player ID is required.'),
        status: z.enum(['Present', 'Absent'], {
          errorMap: () => ({ message: 'Status must be Present or Absent.' }),
        }),
      })
    )
    .min(1, 'At least one attendance record is required.'),
});
