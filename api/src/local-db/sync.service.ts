import { getLocalDb } from './connection';
import { phoneRepo, type LocalPhoneRow } from './phone.repo';
import { caseRepo, type LocalCaseRow } from './case.repo';

export interface SyncStatusInfo {
  isSynced: boolean;
  pendingCount: number;
  lastSyncedAt: string | null;
  statusMessage: string;
}

export const syncService = {
  /**
   * Retrieves the current sync checkpoint timestamp.
   */
  getLastSyncTimestamp(): string | null {
    const db = getLocalDb();
    const row = db.prepare('SELECT value FROM sync_meta WHERE key = ?').get('last_sync_timestamp') as
      | { value: string }
      | undefined;
    return row ? row.value : null;
  },

  /**
   * Saves the sync checkpoint timestamp.
   */
  setLastSyncTimestamp(timestamp: string): void {
    const db = getLocalDb();
    db.prepare(`
      INSERT INTO sync_meta (key, value)
      VALUES ('last_sync_timestamp', ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value
    `).run(timestamp);
  },

  /**
   * Gets pending changes count and status for the UI message.
   */
  getSyncStatus(): SyncStatusInfo {
    const db = getLocalDb();
    const phoneCountRow = db
      .prepare("SELECT COUNT(*) as count FROM phones WHERE sync_status != 'synced'")
      .get() as { count: number };
    const caseCountRow = db
      .prepare("SELECT COUNT(*) as count FROM cases WHERE sync_status != 'synced'")
      .get() as { count: number };

    const pendingCount = (phoneCountRow?.count || 0) + (caseCountRow?.count || 0);
    const lastSyncedAt = this.getLastSyncTimestamp();

    let statusMessage = 'All data synced with cloud';
    if (pendingCount > 0) {
      statusMessage = `${pendingCount} change${pendingCount > 1 ? 's' : ''} saved locally (not synced yet)`;
    }

    return {
      isSynced: pendingCount === 0,
      pendingCount,
      lastSyncedAt,
      statusMessage,
    };
  },

  /**
   * Performs the full 2-way synchronization with the remote cloud API.
   * Can be triggered on startup, on 'online' event, or periodically.
   */
  async synchronize(remoteApiBaseUrl: string): Promise<{
    success: boolean;
    pushedPhones: number;
    pushedCases: number;
    pulledPhones: number;
    pulledCases: number;
    message: string;
  }> {
    const db = getLocalDb();

    // 1. Gather pending local records
    const pendingPhones = db
      .prepare("SELECT * FROM phones WHERE sync_status != 'synced'")
      .all() as LocalPhoneRow[];
    const pendingCases = db
      .prepare("SELECT * FROM cases WHERE sync_status != 'synced'")
      .all() as LocalCaseRow[];

    const lastSyncTimestamp = this.getLastSyncTimestamp();

    // Prepare payload
    const payload = {
      lastSyncTimestamp,
      phones: pendingPhones.map((p) => ({
        _id: p.id,
        name: p.name,
        brand: p.brand,
        image: p.image,
        isDeleted: p.is_deleted === 1,
        deletedAt: p.deleted_at,
        updatedAt: p.updated_at,
      })),
      cases: pendingCases.map((c) => ({
        _id: c.id,
        phoneId: c.phone_id,
        name: c.name,
        image: c.image,
        isDeleted: c.is_deleted === 1,
        deletedAt: c.deleted_at,
        updatedAt: c.updated_at,
      })),
    };

    // 2. Call remote sync endpoint
    const response = await fetch(`${remoteApiBaseUrl.replace(/\/+$/, '')}/api/sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Sync failed (${response.status}): ${errText}`);
    }

    const data = await response.json();

    // 3. Update SQLite: Mark pushed items as synced or clean up soft-deleted
    db.transaction(() => {
      // Mark or clean up pushed phones
      for (const phoneId of data.syncedPhoneIds || []) {
        const row = phoneRepo.getById(phoneId);
        if (row?.sync_status === 'pending_delete') {
          // Permanently remove from SQLite once cloud knows it's deleted
          db.prepare('DELETE FROM phones WHERE id = ?').run(phoneId);
        } else {
          db.prepare("UPDATE phones SET sync_status = 'synced' WHERE id = ?").run(phoneId);
        }
      }

      // Mark or clean up pushed cases
      for (const caseId of data.syncedCaseIds || []) {
        const row = caseRepo.getById(caseId);
        if (row?.sync_status === 'pending_delete') {
          db.prepare('DELETE FROM cases WHERE id = ?').run(caseId);
        } else {
          db.prepare("UPDATE cases SET sync_status = 'synced' WHERE id = ?").run(caseId);
        }
      }

      // Upsert pulled items from cloud
      for (const cloudPhone of data.pulled?.phones || []) {
        phoneRepo.upsertFromCloud(cloudPhone);
      }

      for (const cloudCase of data.pulled?.cases || []) {
        caseRepo.upsertFromCloud(cloudCase);
      }

      // Save new checkpoint
      if (data.serverTime) {
        this.setLastSyncTimestamp(data.serverTime);
      }
    })();

    const pulledPhonesCount = data.pulled?.phones?.length || 0;
    const pulledCasesCount = data.pulled?.cases?.length || 0;

    return {
      success: true,
      pushedPhones: pendingPhones.length,
      pushedCases: pendingCases.length,
      pulledPhones: pulledPhonesCount,
      pulledCases: pulledCasesCount,
      message: 'Sync completed successfully',
    };
  },
};
