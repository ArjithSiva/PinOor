import { z } from 'zod';

export const categorySchema = z.enum([
  'pothole',
  'drainage',
  'streetlight',
  'garbage',
  'water',
  'power',
  'hazard',
  'footpath'
]);

export const statusSchema = z.enum([
  'open',
  'in_progress',
  'awaiting_confirmation',
  'confirmed',
  'under_appeal',
  'reopened',
  'rejected'
]);

export const officialPortalSchema = z.enum([
  'namma_chennai',
  'gcc_pgr',
  'gcc_whatsapp',
  'cmwssb',
  'tnpdcl',
  'cm_helpline'
]);

export const officialRefSchema = z
  .object({
    portal: officialPortalSchema,
    referenceId: z.string().trim().min(3, 'Reference ID must be at least 3 characters').max(40),
    filedAt: z.string().trim().max(40).optional()
  })
  .strict();

export const deleteTokenSchema = z
  .string()
  .trim()
  .min(32)
  .max(128)
  .regex(/^[A-Za-z0-9_-]+$/);

export const createComplaintSchema = z
  .object({
    clientRequestId: z.string().trim().min(6).max(80).optional(),
    deleteToken: deleteTokenSchema.optional(),
    title: z.string().trim().min(3, 'Title must be at least 3 characters').max(140),
    category: categorySchema,
    description: z.string().trim().max(1200).default(''),
    lat: z.number().finite().min(12.68).max(13.35),
    lng: z.number().finite().min(79.88).max(80.42),
    accuracyMeters: z.number().finite().min(0).max(5000).optional(),
    capturedAt: z.string().trim().max(40).optional(),
    locationUnverified: z.boolean().default(false),
    safetyHazard: z.boolean().optional(),
    deviceId: z.string().trim().min(6).max(80),
    photoUrl: z
      .string()
      .trim()
      .url()
      .refine((u) => u.startsWith('https://'), { message: 'Photo URL must be HTTPS' })
      .optional(),
    photoPublicId: z.string().trim().min(1).max(200).optional(),
    captureMeta: z.string().trim().max(160).optional(),
    officialRef: z.union([officialRefSchema, z.string().trim().max(64)]).optional(),
    isLegacyMigration: z.boolean().optional()
  })
  .strict();

export const complaintIdSchema = z
  .string()
  .trim()
  .min(3)
  .max(64)
  .regex(/^[A-Za-z0-9_-]+$/);

export const deviceIdQuerySchema = z.string().trim().min(6).max(80).optional();

export const deviceActionSchema = z
  .object({
    deviceId: z.string().trim().min(6).max(80)
  })
  .strict();

export const appealSchema = z
  .object({
    deviceId: z.string().trim().min(6).max(80),
    reason: z.string().trim().min(5, 'Please describe why it is not fixed').max(600)
  })
  .strict();

export const flagSchema = z
  .object({
    deviceId: z.string().trim().min(6).max(80),
    reason: z.string().trim().min(4).max(300)
  })
  .strict();

export const loginSchema = z
  .object({
    email: z.string().trim().email().max(160),
    password: z.string().min(1).max(200)
  })
  .strict();

export const moderateComplaintSchema = z
  .object({
    status: statusSchema.optional(),
    hidden: z.boolean().optional(),
    note: z.string().trim().max(500).optional(),
    officialRef: z.string().trim().max(64).optional()
  })
  .strict();

export const listQuerySchema = z.object({
  wardId: z.string().trim().max(40).optional(),
  status: statusSchema.optional(),
  category: categorySchema.optional(),
  includeArchive: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
  archiveOnly: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
  since: z.string().trim().max(40).optional(),
  deviceId: z.string().trim().max(80).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50)
});
