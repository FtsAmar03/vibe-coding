import { z } from 'zod';

export const createMatchSchema = z.object({
  relatedSessionId: z.string().min(1, 'Related closed session is required.'),
  matchDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Match date must be in YYYY-MM-DD format.'),
  sport: z.string().trim().min(2, 'Sport is required.'),
  opponentName: z.string().trim().min(2, 'Opponent name must be at least 2 characters.'),
});

export const matchPerformanceBatchSchema = z.object({
  entries: z
    .array(
      z.object({
        playerId: z.string().min(1, 'Player ID is required.'),
        score: z.coerce.number().min(0, 'Score cannot be negative.'),
        notes: z.string().trim().max(500).optional(),
      })
    )
    .min(1, 'At least one player performance entry is required.'),
});
