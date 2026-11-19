import { getLocalDb } from './connection';
import { generateId } from './id';

export interface LocalCaseRow {
  id: string;
  phone_id: string;
  name: string;
  image: string;
  is_deleted: number;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  sync_status: 'synced' | 'pending_create' | 'pending_update' | 'pending_delete';
}

export const caseRepo = {
  /**
   * Retrieves all cases for a specific phone.
   */
  getByPhone(phoneId: string, includeDeleted = false): LocalCaseRow[] {
    const db = getLocalDb();
    const query = includeDeleted
      ? 'SELECT * FROM cases WHERE phone_id = ? ORDER BY created_at DESC'
      : 'SELECT * FROM cases WHERE phone_id = ? AND is_deleted = 0 ORDER BY created_at DESC';
    return db.prepare(query).all(phoneId) as LocalCaseRow[];
  },

  /**
   * Finds a case by ID.
   */
  getById(id: string): LocalCaseRow | undefined {
    const db = getLocalDb();
    return db.prepare('SELECT * FROM cases WHERE id = ?').get(id) as LocalCaseRow | undefined;
  },

  /**
   * Creates a new case locally with 'pending_create' sync status.
   */
  create(data: { phoneId: string; name: string; image?: string; id?: string }): LocalCaseRow {
    const db = getLocalDb();
    const now = new Date().toISOString();
    const id = data.id || generateId();

    const stmt = db.prepare(`
      INSERT INTO cases (id, phone_id, name, image, is_deleted, created_at, updated_at, sync_status)
      VALUES (?, ?, ?, ?, 0, ?, ?, 'pending_create')
    `);

    stmt.run(id, data.phoneId, data.name.trim(), (data.image || '').trim(), now, now);

    return this.getById(id)!;
  },

  /**
   * Updates an existing case and sets sync_status appropriately.
   */
  update(id: string, data: Partial<{ name: string; image: string }>): LocalCaseRow | undefined {
    const db = getLocalDb();
    const existing = this.getById(id);
    if (!existing) return undefined;

    const now = new Date().toISOString();
    const name = data.name !== undefined ? data.name.trim() : existing.name;
    const image = data.image !== undefined ? data.image.trim() : existing.image;

    const newSyncStatus = existing.sync_status === 'pending_create' ? 'pending_create' : 'pending_update';

    db.prepare(`
      UPDATE cases
      SET name = ?, image = ?, updated_at = ?, sync_status = ?
      WHERE id = ?
    `).run(name, image, now, newSyncStatus, id);

    return this.getById(id);
  },

  /**
   * Soft deletes a case locally.
   */
  delete(id: string): boolean {
    const db = getLocalDb();
    const existing = this.getById(id);
    if (!existing) return false;

    const now = new Date().toISOString();

    if (existing.sync_status === 'pending_create') {
      db.prepare('DELETE FROM cases WHERE id = ?').run(id);
      return true;
    }

    db.prepare(`
      UPDATE cases
      SET is_deleted = 1, deleted_at = ?, updated_at = ?, sync_status = 'pending_delete'
      WHERE id = ?
    `).run(now, now, id);

    return true;
  },

  /**
   * Upserts a case pulled from cloud without triggering pending sync status.
   */
  upsertFromCloud(c: {
    _id: string;
    phoneId: string;
    name: string;
    image?: string;
    isDeleted?: boolean;
    deletedAt?: string | null;
    createdAt?: string;
    updatedAt?: string;
  }): void {
    const db = getLocalDb();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO cases (id, phone_id, name, image, is_deleted, deleted_at, created_at, updated_at, sync_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'synced')
      ON CONFLICT(id) DO UPDATE SET
        phone_id = excluded.phone_id,
        name = excluded.name,
        image = excluded.image,
        is_deleted = excluded.is_deleted,
        deleted_at = excluded.deleted_at,
        updated_at = excluded.updated_at,
        sync_status = 'synced'
      WHERE excluded.updated_at >= cases.updated_at OR cases.sync_status = 'synced'
    `).run(
      c._id,
      c.phoneId,
      c.name,
      c.image || '',
      c.isDeleted ? 1 : 0,
      c.deletedAt || null,
      c.createdAt || now,
      c.updatedAt || now
    );
  },
};
