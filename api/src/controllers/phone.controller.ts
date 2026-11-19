import type { Request, Response, NextFunction } from 'express';

/**
 * Controller skeleton for Phone operations.
 * Will be implemented in the next step.
 */
export const getPhones = async (_req: Request, res: Response, _next: NextFunction): Promise<void> => {
  res.status(501).json({ success: false, message: 'getPhones not implemented yet (Step 2)' });
};

export const getPhoneById = async (_req: Request, res: Response, _next: NextFunction): Promise<void> => {
  res.status(501).json({ success: false, message: 'getPhoneById not implemented yet (Step 2)' });
};

export const createPhone = async (_req: Request, res: Response, _next: NextFunction): Promise<void> => {
  res.status(501).json({ success: false, message: 'createPhone not implemented yet (Step 2)' });
};

export const updatePhone = async (_req: Request, res: Response, _next: NextFunction): Promise<void> => {
  res.status(501).json({ success: false, message: 'updatePhone not implemented yet (Step 2)' });
};

export const deletePhone = async (_req: Request, res: Response, _next: NextFunction): Promise<void> => {
  res.status(501).json({ success: false, message: 'deletePhone not implemented yet (Step 2)' });
};
