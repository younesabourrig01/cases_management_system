import { z } from "zod";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const syncPhoneItemSchema = z.object({
  _id: z.string().regex(objectIdRegex, "Invalid Phone ID format"),
  name: z.string().trim().min(1, "Phone name is required"),
  brand: z.string().trim().optional().default(""),
  image: z.string().trim().optional().default(""),
  isDeleted: z.boolean().default(false),
  deletedAt: z.string().datetime().or(z.date()).nullable().optional(),
  updatedAt: z.string().datetime().or(z.date()),
});

export const syncCaseItemSchema = z.object({
  _id: z.string().regex(objectIdRegex, "Invalid Case ID format"),
  phoneId: z.string().regex(objectIdRegex, "Invalid Phone ID format"),
  name: z.string().trim().min(1, "Case model name is required"),
  image: z.string().trim().optional().default(""),
  isDeleted: z.boolean().default(false),
  deletedAt: z.string().datetime().or(z.date()).nullable().optional(),
  updatedAt: z.string().datetime().or(z.date()),
});

export const syncPayloadSchema = z.object({
  lastSyncTimestamp: z.string().datetime().optional().nullable(),
  phones: z.array(syncPhoneItemSchema).default([]),
  cases: z.array(syncCaseItemSchema).default([]),
});

export const syncPullQuerySchema = z.object({
  since: z.string().datetime().optional(),
});

export type SyncPhoneItem = z.infer<typeof syncPhoneItemSchema>;
export type SyncCaseItem = z.infer<typeof syncCaseItemSchema>;
export type SyncPayload = z.infer<typeof syncPayloadSchema>;
export type SyncPullQuery = z.infer<typeof syncPullQuerySchema>;
