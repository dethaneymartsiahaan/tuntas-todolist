import { z } from 'zod';
import { isValidIsoDate } from '../utils/date.js';

const isoDateString = z
  .string()
  .refine(isValidIsoDate, { message: 'Tanggal harus berformat YYYY-MM-DD yang valid' });

const titleSchema = z
  .string({ required_error: 'Judul wajib diisi', invalid_type_error: 'Judul wajib berupa teks' })
  .trim()
  .min(1, 'Judul wajib diisi')
  .max(120, 'Judul maksimal 120 karakter');

const notesSchema = z
  .string({ invalid_type_error: 'Catatan wajib berupa teks' })
  .max(500, 'Catatan maksimal 500 karakter');

const prioritySchema = z.enum(['low', 'medium', 'high'], {
  errorMap: () => ({ message: 'Prioritas harus salah satu dari: low, medium, high' }),
});

const categorySchema = z
  .string({ invalid_type_error: 'Kategori wajib berupa teks' })
  .trim()
  .min(1, 'Kategori tidak boleh kosong')
  .max(30, 'Kategori maksimal 30 karakter');

const subtaskSchema = z
  .object({
    id: z.string().trim().min(1, 'ID subtugas wajib diisi'),
    title: z
      .string({ required_error: 'Judul subtugas wajib diisi' })
      .trim()
      .min(1, 'Judul subtugas wajib diisi')
      .max(120, 'Judul subtugas maksimal 120 karakter'),
    done: z.boolean({ invalid_type_error: 'Status subtugas harus boolean' }).default(false),
  })
  .strict();

export const taskIdParamsSchema = z
  .object({
    id: z.string().uuid('ID task tidak valid'),
  })
  .strict();

export const createTaskSchema = z
  .object({
    title: titleSchema,
    notes: notesSchema.optional().default(''),
    done: z.boolean({ invalid_type_error: 'Status selesai harus boolean' }).optional().default(false),
    priority: prioritySchema.optional().default('medium'),
    category: categorySchema.nullable().optional().default(null),
    dueDate: isoDateString.nullable().optional().default(null),
    subtasks: z.array(subtaskSchema).max(20, 'Subtugas maksimal 20 item').optional().default([]),
    order: z.number({ invalid_type_error: 'Urutan harus berupa angka' }).optional(),
    pomodoros: z
      .number({ invalid_type_error: 'Pomodoro harus berupa angka' })
      .int('Pomodoro harus bilangan bulat')
      .min(0, 'Pomodoro tidak boleh negatif')
      .optional()
      .default(0),
    isFocus: z.boolean({ invalid_type_error: 'isFocus harus boolean' }).optional().default(false),
  })
  .strict();

export const updateTaskSchema = z
  .object({
    title: titleSchema.optional(),
    notes: notesSchema.optional(),
    done: z.boolean({ invalid_type_error: 'Status selesai harus boolean' }).optional(),
    priority: prioritySchema.optional(),
    category: categorySchema.nullable().optional(),
    dueDate: isoDateString.nullable().optional(),
    subtasks: z.array(subtaskSchema).max(20, 'Subtugas maksimal 20 item').optional(),
    order: z.number({ invalid_type_error: 'Urutan harus berupa angka' }).optional(),
    pomodoros: z
      .number({ invalid_type_error: 'Pomodoro harus berupa angka' })
      .int('Pomodoro harus bilangan bulat')
      .min(0, 'Pomodoro tidak boleh negatif')
      .optional(),
    isFocus: z.boolean({ invalid_type_error: 'isFocus harus boolean' }).optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Minimal satu field harus diubah',
  });

export const listTasksQuerySchema = z
  .object({
    status: z.enum(['all', 'active', 'done']).optional().default('all'),
    priority: prioritySchema.optional(),
    category: z.string().trim().min(1).max(30).optional(),
    q: z.string().trim().min(1).max(120).optional(),
    sort: z.enum(['createdAt', 'dueDate', 'priority', 'order']).optional().default('createdAt'),
    dir: z.enum(['asc', 'desc']).optional().default('desc'),
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(50),
    date: isoDateString.optional(),
  })
  .strict();

export const statsTodayQuerySchema = z
  .object({
    date: isoDateString,
  })
  .strict();
