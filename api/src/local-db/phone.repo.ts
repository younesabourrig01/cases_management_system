import { getLocalDb } from './connection';
import { generateId } from './id';

export interface LocalPhoneRow {
  id: string;
  name: string;
  brand: string;
  image: string;
  is_deleted: number;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  sync_status: 'synced' | 'pending_create' | 'pending_update' | 'pending_delete';
}

export const phoneRepo = {
  /**
   * Retrieves all non-deleted phones (with optional deleted filter).
   */
  getAll(includeDeleted = false): LocalPhoneRow[] {
    const db = getLocalDb();
    const query = includeDeleted
      ? 'SELECT * FROM phones ORDER BY created_at DESC'
      : 'SELECT * FROM phones WHERE is_deleted = 0 ORDER BY created_at DESC';
    return db.prepare(query).all() as LocalPhoneRow[];
  },

  /**
   * Finds a phone by ID.
   */
  getById(id: string): LocalPhoneRow | undefined {
    const db = getLocalDb();
    return db.prepare('SELECT * FROM phones WHERE id = ?').get(id) as LocalPhoneRow | undefined;
  },

  /**
   * Creates a new phone locally with 'pending_create' sync status.
   */
  create(data: { name: string; brand?: string; image?: string; id?: string }): LocalPhoneRow {
    const db = getLocalDb();
    const now = new Date().toISOString();
    const id = data.id || generateId();

    const stmt = db.prepare(`
      INSERT INTO phones (id, name, brand, image, is_deleted, created_at, updated_at, sync_status)
      VALUES (?, ?, ?, ?, 0, ?, ?, 'pending_create')
    `);

    stmt.run(id, data.name.trim(), (data.brand || '').trim(), (data.image || '').trim(), now, now);

    return this.getById(id)!;
  },

  /**
   * Updates an existing phone and marks as 'pending_update' if already synced.
   */
  update(id: string, data: Partial<{ name: string; brand: string; image: string }>): LocalPhoneRow | undefined {
    const db = getLocalDb();
    const existing = this.getById(id);
    if (!existing) return undefined;

    const now = new Date().toISOString();
    const name = data.name !== undefined ? data.name.trim() : existing.name;
    const brand = data.brand !== undefined ? data.brand.trim() : existing.brand;
    const image = data.image !== undefined ? data.image.trim() : existing.image;

    // If it was already pending_create, keep pending_create; otherwise mark pending_update
    const newSyncStatus = existing.sync_status === 'pending_create' ? 'pending_create' : 'pending_update';

    db.prepare(`
      UPDATE phones
      SET name = ?, brand = ?, image = ?, updated_at = ?, sync_status = ?
      WHERE id = ?
    `).run(name, brand, image, now, newSyncStatus, id);

    return this.getById(id);
  },

  /**
   * Soft deletes a phone locally.
   */
  delete(id: string): boolean {
    const db = getLocalDb();
    const existing = this.getById(id);
    if (!existing) return false;

    const now = new Date().toISOString();

    // If it was created offline and never pushed, we can hard delete
    if (existing.sync_status === 'pending_create') {
      db.prepare('DELETE FROM phones WHERE id = ?').run(id);
      return true;
    }

    // Otherwise soft delete and mark pending_delete for sync
    db.prepare(`
      UPDATE phones
      SET is_deleted = 1, deleted_at = ?, updated_at = ?, sync_status = 'pending_delete'
      WHERE id = ?
    `).run(now, now, id);

    return true;
  },

  /**
   * Upserts a phone pulled from cloud without triggering pending sync status.
   */
  upsertFromCloud(phone: {
    _id: string;
    name: string;
    brand?: string;
    image?: string;
    isDeleted?: boolean;
    deletedAt?: string | null;
    createdAt?: string;
    updatedAt?: string;
  }): void {
    const db = getLocalDb();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO phones (id, name, brand, image, is_deleted, deleted_at, created_at, updated_at, sync_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'synced')
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        brand = excluded.brand,
        image = excluded.image,
        is_deleted = excluded.is_deleted,
        deleted_at = excluded.deleted_at,
        updated_at = excluded.updated_at,
        sync_status = 'synced'
      WHERE excluded.updated_at >= phones.updated_at OR phones.sync_status = 'synced'
    `).run(
      phone._id,
      phone.name,
      phone.brand || '',
      phone.image || '',
      phone.isDeleted ? 1 : 0,
      phone.deletedAt || null,
      phone.createdAt || now,
      phone.updatedAt || now
    );
  },
};
