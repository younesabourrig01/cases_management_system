/**
 * Synchronization Service (Disabled for 100% offline SQLite mode).
 * Reserved for future cloud DB integration.
 */

export interface SyncStatusInfo {
  isSynced: boolean;
  pendingCount: number;
  lastSyncedAt: string | null;
  statusMessage: string;
}

export const syncService = {
  getSyncStatus(): SyncStatusInfo {
    return {
      isSynced: true,
      pendingCount: 0,
      lastSyncedAt: null,
      statusMessage: 'Offline SQLite mode active (cloud sync disabled)',
    };
  },

  async synchronize(): Promise<{ success: boolean; message: string }> {
    return {
      success: true,
      message: 'Cloud sync is disabled. App is running in 100% local SQLite mode.',
    };
  },
};
