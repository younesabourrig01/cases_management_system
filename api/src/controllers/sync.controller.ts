import type { Request, Response, NextFunction } from 'express';
import { Phone, Case } from '../models';
import type { SyncPayload } from '../validations/sync.validation';

/**
 * Two-way synchronization controller:
 * 1. Pushes local changes from SQLite (creates, updates, soft-deletes) to MongoDB.
 * 2. Pulls all changes from MongoDB updated since `lastSyncTimestamp`.
 */
export const syncData = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { phones = [], cases = [], lastSyncTimestamp }: SyncPayload = req.body;
    const currentServerTime = new Date().toISOString();

    const syncedPhoneIds: string[] = [];
    const syncedCaseIds: string[] = [];

    // 1. Process incoming phone changes from local SQLite
    for (const p of phones) {
      await Phone.findByIdAndUpdate(
        p._id,
        {
          name: p.name,
          brand: p.brand || '',
          image: p.image || '',
          isDeleted: p.isDeleted,
          deletedAt: p.isDeleted ? (p.deletedAt || new Date()) : null,
          updatedAt: new Date(p.updatedAt),
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      syncedPhoneIds.push(p._id);
    }

    // 2. Process incoming case changes from local SQLite
    for (const c of cases) {
      await Case.findByIdAndUpdate(
        c._id,
        {
          phoneId: c.phoneId,
          name: c.name,
          image: c.image || '',
          isDeleted: c.isDeleted,
          deletedAt: c.isDeleted ? (c.deletedAt || new Date()) : null,
          updatedAt: new Date(c.updatedAt),
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      syncedCaseIds.push(c._id);
    }

    // 3. Pull updates from MongoDB since last sync timestamp
    const dateFilter = lastSyncTimestamp ? { updatedAt: { $gt: new Date(lastSyncTimestamp) } } : {};

    const pulledPhones = await Phone.find(dateFilter).lean();
    const pulledCases = await Case.find(dateFilter).lean();

    res.status(200).json({
      success: true,
      serverTime: currentServerTime,
      syncedPhoneIds,
      syncedCaseIds,
      pulled: {
        phones: pulledPhones,
        cases: pulledCases,
      },
    });
  } catch (error) {
    next(error);
  }
};
