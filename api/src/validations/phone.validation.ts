import { z } from "zod";

// MongoDB ObjectId regex validator (24 hex characters)
const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createPhoneSchema = z.object({
  _id: z.string().regex(objectIdRegex, "Invalid Phone ID format").optional(),
  name: z.string().trim().min(1, "Phone name is required"),
  brand: z.string().trim().optional().default(""),
  image: z.string().trim().optional().default(""),
  isDeleted: z.boolean().optional(),
  updatedAt: z.string().datetime().or(z.date()).optional(),
});

export const updatePhoneSchema = z.object({
  name: z.string().trim().min(1, "Phone name is required").optional(),
  brand: z.string().trim().optional(),
  image: z.string().trim().optional(),
  isDeleted: z.boolean().optional(),
  deletedAt: z.string().datetime().or(z.date()).nullable().optional(),
  updatedAt: z.string().datetime().or(z.date()).optional(),
});

export const phoneIdParamSchema = z.object({
  id: z.string().regex(objectIdRegex, "Invalid Phone ID format"),
});

export type CreatePhoneInput = z.infer<typeof createPhoneSchema>;
export type UpdatePhoneInput = z.infer<typeof updatePhoneSchema>;
export type PhoneIdParam = z.infer<typeof phoneIdParamSchema>;
