import { z } from "zod";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createCaseSchema = z.object({
  phoneId: z.string().regex(objectIdRegex, "Invalid Phone ID format"),
  name: z
    .string()
    .trim()
    .min(1, "Case model name is required (e.g. Transparent grab, Black grab)"),
  image: z.string().trim().optional(),
});

export const updateCaseSchema = z.object({
  name: z.string().trim().min(1, "Case model name is required").optional(),
  image: z.string().trim().optional(),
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
