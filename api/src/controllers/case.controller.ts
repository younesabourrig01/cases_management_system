import type { Request, Response, NextFunction } from 'express';
import { caseRepo } from '../local-db';

/**
 * Case CRUD controllers — 100% offline with SQLite.
 */

export const getCases = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const phoneId = typeof req.query.phoneId === 'string' ? req.query.phoneId : undefined;
    const lowStockOnly = req.query.lowStock === 'true';
    const page = req.query.page ? parseInt(String(req.query.page), 10) : 1;
    const limit = req.query.limit ? parseInt(String(req.query.limit), 10) : 12;

    const result = caseRepo.getCasesPaginated({ search, phoneId, lowStockOnly, page, limit });

    res.status(200).json({
      success: true,
      data: result.data,
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
      hasMore: result.hasMore,
    });
  } catch (error) {
    next(error);
  }
};

export const getCasesByPhone = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const phoneId = String(req.params.phoneId);
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const page = req.query.page ? parseInt(String(req.query.page), 10) : 1;
    const limit = req.query.limit ? parseInt(String(req.query.limit), 10) : 12;

    const result = caseRepo.getCasesPaginated({ phoneId, search, page, limit });

    res.status(200).json({
      success: true,
      data: result.data,
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
      hasMore: result.hasMore,
    });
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

export const adjustCaseStock = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = String(req.params.id);
    const delta = Number(req.body.delta);
    const updated = caseRepo.adjustStock(id, delta);
    if (!updated) {
      res.status(404).json({ success: false, message: 'Case not found' });
      return;
    }
    res.status(200).json({ success: true, message: 'Stock updated successfully', data: updated });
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
