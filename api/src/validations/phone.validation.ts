import { z } from "zod";

// MongoDB ObjectId regex validator (24 hex characters)
const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createPhoneSchema = z.object({
  name: z.string().trim().min(1, "Phone name is required"),
  brand: z.string().trim().optional(),
  image: z.string().trim().optional(),
});

export const updatePhoneSchema = createPhoneSchema.partial();

export const phoneIdParamSchema = z.object({
  id: z.string().regex(objectIdRegex, "Invalid Phone ID format"),
});

export type CreatePhoneInput = z.infer<typeof createPhoneSchema>;
export type UpdatePhoneInput = z.infer<typeof updatePhoneSchema>;
export type PhoneIdParam = z.infer<typeof phoneIdParamSchema>;
