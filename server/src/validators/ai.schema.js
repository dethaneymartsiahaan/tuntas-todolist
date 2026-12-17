import { z } from 'zod';

export const aiChatSchema = z
  .object({
    message: z.string().trim().min(1, 'Pesan wajib diisi.').max(1000, 'Pesan maksimal 1000 karakter.'),
    history: z
      .array(
        z.object({
          role: z.enum(['user', 'model']),
          text: z.string().trim().min(1).max(1000),
        }),
      )
      .max(10)
      .optional(),
  })
  .strict();
