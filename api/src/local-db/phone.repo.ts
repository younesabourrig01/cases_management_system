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
  cases_count?: number;
}

export const phoneRepo = {
  /**
   * Retrieves all non-deleted phones with their associated case counts.
   */
  getAll(includeDeleted = false): LocalPhoneRow[] {
    const db = getLocalDb();
    const query = includeDeleted
      ? `SELECT p.*, (SELECT COUNT(*) FROM cases c WHERE c.phone_id = p.id AND c.is_deleted = 0) as cases_count 
         FROM phones p ORDER BY p.created_at DESC`
      : `SELECT p.*, (SELECT COUNT(*) FROM cases c WHERE c.phone_id = p.id AND c.is_deleted = 0) as cases_count 
         FROM phones p WHERE p.is_deleted = 0 ORDER BY p.created_at DESC`;
    return db.prepare(query).all() as LocalPhoneRow[];
  },

  /**
   * Finds a phone by ID with its case count.
   */
  getById(id: string): LocalPhoneRow | undefined {
    const db = getLocalDb();
    const query = `
      SELECT p.*, (SELECT COUNT(*) FROM cases c WHERE c.phone_id = p.id AND c.is_deleted = 0) as cases_count 
      FROM phones p WHERE p.id = ? AND p.is_deleted = 0
    `;
    return db.prepare(query).get(id) as LocalPhoneRow | undefined;
  },

  /**
   * Creates a new phone locally.
   */
  create(data: { name: string; brand?: string; image?: string; id?: string }): LocalPhoneRow {
    const db = getLocalDb();
    const now = new Date().toISOString();
    const id = data.id || generateId();

    const stmt = db.prepare(`
      INSERT INTO phones (id, name, brand, image, is_deleted, created_at, updated_at, sync_status)
      VALUES (?, ?, ?, ?, 0, ?, ?, 'synced')
    `);

    stmt.run(id, data.name.trim(), (data.brand || '').trim(), (data.image || '').trim(), now, now);

    return this.getById(id)!;
  },

  /**
   * Updates an existing phone.
   */
  update(id: string, data: Partial<{ name: string; brand: string; image: string }>): LocalPhoneRow | undefined {
    const db = getLocalDb();
    const existing = this.getById(id);
    if (!existing) return undefined;

    const now = new Date().toISOString();
    const name = data.name !== undefined ? data.name.trim() : existing.name;
    const brand = data.brand !== undefined ? data.brand.trim() : existing.brand;
    const image = data.image !== undefined ? data.image.trim() : existing.image;

    db.prepare(`
      UPDATE phones
      SET name = ?, brand = ?, image = ?, updated_at = ?
      WHERE id = ?
    `).run(name, brand, image, now, id);

    return this.getById(id);
  },

  /**
   * Soft deletes a phone locally and cascades to its cases.
   */
  delete(id: string): boolean {
    const db = getLocalDb();
    const existing = this.getById(id);
    if (!existing) return false;

    const now = new Date().toISOString();

    db.transaction(() => {
      // Soft-delete the phone
      db.prepare(`
        UPDATE phones
        SET is_deleted = 1, deleted_at = ?, updated_at = ?
        WHERE id = ?
      `).run(now, now, id);

      // Cascade soft-delete its cases
      db.prepare(`
        UPDATE cases
        SET is_deleted = 1, deleted_at = ?, updated_at = ?
        WHERE phone_id = ?
      `).run(now, now, id);
    })();

    return true;
  },
};
