import { getLocalDb } from './connection';
import { generateId } from './id';

export interface LocalCaseRow {
  id: string;
  phone_id: string;
  phone_name?: string;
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
   * Retrieves all non-deleted cases, optionally filtered by phoneId.
   */
  getAll(phoneId?: string, includeDeleted = false): LocalCaseRow[] {
    const db = getLocalDb();
    if (phoneId) {
      return this.getByPhone(phoneId, includeDeleted);
    }
    const query = includeDeleted
      ? `SELECT c.*, p.name as phone_name 
         FROM cases c 
         LEFT JOIN phones p ON c.phone_id = p.id 
         ORDER BY c.created_at DESC`
      : `SELECT c.*, p.name as phone_name 
         FROM cases c 
         LEFT JOIN phones p ON c.phone_id = p.id 
         WHERE c.is_deleted = 0 
         ORDER BY c.created_at DESC`;
    return db.prepare(query).all() as LocalCaseRow[];
  },

  /**
   * Retrieves all cases for a specific phone.
   */
  getByPhone(phoneId: string, includeDeleted = false): LocalCaseRow[] {
    const db = getLocalDb();
    const query = includeDeleted
      ? `SELECT c.*, p.name as phone_name 
         FROM cases c 
         LEFT JOIN phones p ON c.phone_id = p.id 
         WHERE c.phone_id = ? 
         ORDER BY c.created_at DESC`
      : `SELECT c.*, p.name as phone_name 
         FROM cases c 
         LEFT JOIN phones p ON c.phone_id = p.id 
         WHERE c.phone_id = ? AND c.is_deleted = 0 
         ORDER BY c.created_at DESC`;
    return db.prepare(query).all(phoneId) as LocalCaseRow[];
  },

  /**
   * Finds a case by ID.
   */
  getById(id: string): LocalCaseRow | undefined {
    const db = getLocalDb();
    const query = `
      SELECT c.*, p.name as phone_name 
      FROM cases c 
      LEFT JOIN phones p ON c.phone_id = p.id 
      WHERE c.id = ? AND c.is_deleted = 0
    `;
    return db.prepare(query).get(id) as LocalCaseRow | undefined;
  },

  /**
   * Creates a new case locally.
   */
  create(data: { phoneId: string; name: string; image?: string; id?: string }): LocalCaseRow {
    const db = getLocalDb();
    const now = new Date().toISOString();
    const id = data.id || generateId();

    const stmt = db.prepare(`
      INSERT INTO cases (id, phone_id, name, image, is_deleted, created_at, updated_at, sync_status)
      VALUES (?, ?, ?, ?, 0, ?, ?, 'synced')
    `);

    stmt.run(id, data.phoneId, data.name.trim(), (data.image || '').trim(), now, now);

    return this.getById(id)!;
  },

  /**
   * Updates an existing case.
   */
  update(id: string, data: Partial<{ name: string; image: string }>): LocalCaseRow | undefined {
    const db = getLocalDb();
    const existing = this.getById(id);
    if (!existing) return undefined;

    const now = new Date().toISOString();
    const name = data.name !== undefined ? data.name.trim() : existing.name;
    const image = data.image !== undefined ? data.image.trim() : existing.image;

    db.prepare(`
      UPDATE cases
      SET name = ?, image = ?, updated_at = ?
      WHERE id = ?
    `).run(name, image, now, id);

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

    db.prepare(`
      UPDATE cases
      SET is_deleted = 1, deleted_at = ?, updated_at = ?
      WHERE id = ?
    `).run(now, now, id);

    return true;
  },
};
