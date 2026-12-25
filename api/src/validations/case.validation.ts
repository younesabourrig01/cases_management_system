import { z } from "zod";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createCaseSchema = z.object({
  _id: z.string().regex(objectIdRegex, "Invalid Case ID format").optional(),
  phoneId: z.string().regex(objectIdRegex, "Invalid Phone ID format"),
  name: z.string().trim().min(1, "Case model name is required"),
  image: z.string().trim().optional().default(""),
  quantity: z.coerce.number().int().min(0, "Quantity cannot be negative").optional().default(0),
  isDeleted: z.boolean().optional(),
  updatedAt: z.string().datetime().or(z.date()).optional(),
});

export const updateCaseSchema = z.object({
  name: z.string().trim().min(1, "Case model name is required").optional(),
  image: z.string().trim().optional(),
  quantity: z.coerce.number().int().min(0, "Quantity cannot be negative").optional(),
  isDeleted: z.boolean().optional(),
  deletedAt: z.string().datetime().or(z.date()).nullable().optional(),
  updatedAt: z.string().datetime().or(z.date()).optional(),
});

export const adjustStockSchema = z.object({
  delta: z.number().int(),
});

export const caseIdParamSchema = z.object({
  id: z.string().regex(objectIdRegex, "Invalid Case ID format"),
});

export const phoneIdParamForCasesSchema = z.object({
  phoneId: z.string().regex(objectIdRegex, "Invalid Phone ID format"),
});

export type CreateCaseInput = z.infer<typeof createCaseSchema>;
export type UpdateCaseInput = z.infer<typeof updateCaseSchema>;
export type CaseIdParam = z.infer<typeof caseIdParamSchema>;
export type PhoneIdParamForCases = z.infer<typeof phoneIdParamForCasesSchema>;
