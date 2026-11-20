import type { Request, Response, NextFunction } from 'express';
import { phoneRepo } from '../local-db';

/**
 * Phone CRUD controllers — 100% offline with SQLite.
 */

export const getPhones = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const brand = typeof req.query.brand === 'string' ? req.query.brand : undefined;
    const page = req.query.page ? parseInt(String(req.query.page), 10) : 1;
    const limit = req.query.limit ? parseInt(String(req.query.limit), 10) : 12;

    const result = phoneRepo.getPhonesPaginated({ search, brand, page, limit });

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

export const getPhoneById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = String(req.params.id);
    const phone = phoneRepo.getById(id);
    if (!phone) {
      res.status(404).json({ success: false, message: 'Phone not found' });
      return;
    }
    res.status(200).json({ success: true, data: phone });
  } catch (error) {
    next(error);
  }
};

export const createPhone = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const phone = phoneRepo.create(req.body);
    res.status(201).json({ success: true, message: 'Phone created successfully', data: phone });
  } catch (error) {
    next(error);
  }
};

export const updatePhone = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = String(req.params.id);
    const phone = phoneRepo.update(id, req.body);
    if (!phone) {
      res.status(404).json({ success: false, message: 'Phone not found' });
      return;
    }
    res.status(200).json({ success: true, message: 'Phone updated successfully', data: phone });
  } catch (error) {
    next(error);
  }
};

export const deletePhone = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = String(req.params.id);
    const deleted = phoneRepo.delete(id);
    if (!deleted) {
      res.status(404).json({ success: false, message: 'Phone not found' });
      return;
    }
    res.status(200).json({ success: true, message: 'Phone deleted successfully' });
  } catch (error) {
    next(error);
  }
};
