import type { Request, Response, NextFunction } from 'express';
import { caseRepo } from '../local-db';

/**
 * Case CRUD controllers — 100% offline with SQLite.
 */

export const getCases = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const phoneId = typeof req.query.phoneId === 'string' ? req.query.phoneId : undefined;
    const cases = caseRepo.getAll(phoneId);
    res.status(200).json({ success: true, count: cases.length, data: cases });
  } catch (error) {
    next(error);
  }
};

export const getCasesByPhone = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const phoneId = String(req.params.phoneId);
    const cases = caseRepo.getByPhone(phoneId);
    res.status(200).json({ success: true, count: cases.length, data: cases });
  } catch (error) {
    next(error);
  }
};

export const getCaseById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = String(req.params.id);
    const caseItem = caseRepo.getById(id);
    if (!caseItem) {
      res.status(404).json({ success: false, message: 'Case not found' });
      return;
    }
    res.status(200).json({ success: true, data: caseItem });
  } catch (error) {
    next(error);
  }
};

export const createCase = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const newCase = caseRepo.create(req.body);
    res.status(201).json({ success: true, message: 'Case created successfully', data: newCase });
  } catch (error) {
    next(error);
  }
};

export const updateCase = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = String(req.params.id);
    const updated = caseRepo.update(id, req.body);
    if (!updated) {
      res.status(404).json({ success: false, message: 'Case not found' });
      return;
    }
    res.status(200).json({ success: true, message: 'Case updated successfully', data: updated });
  } catch (error) {
    next(error);
  }
};

export const deleteCase = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = String(req.params.id);
    const deleted = caseRepo.delete(id);
    if (!deleted) {
      res.status(404).json({ success: false, message: 'Case not found' });
      return;
    }
    res.status(200).json({ success: true, message: 'Case deleted successfully' });
  } catch (error) {
    next(error);
  }
};
