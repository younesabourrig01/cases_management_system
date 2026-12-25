import { getLocalDb } from './connection';
import { generateId } from './id';

export interface LocalCaseRow {
  id: string;
  phone_id: string;
  phone_name?: string;
  name: string;
  image: string;
  quantity: number;
  is_deleted: number;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  sync_status: 'synced' | 'pending_create' | 'pending_update' | 'pending_delete';
}

export interface CaseQueryParams {
  phoneId?: string;
  search?: string;
  lowStockOnly?: boolean;
  page?: number;
  limit?: number;
  includeDeleted?: boolean;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
}

export const caseRepo = {
  /**
   * Database-level search & pagination for infinite scrolling.
   */
  getCasesPaginated(params: CaseQueryParams): PaginatedResult<LocalCaseRow> {
    const db = getLocalDb();
    const {
      phoneId,
      search = '',
      lowStockOnly = false,
      page = 1,
      limit = 12,
      includeDeleted = false,
    } = params;

    const conditions: string[] = [];
    const args: any[] = [];

    if (!includeDeleted) {
      conditions.push('c.is_deleted = 0');
    }

    if (phoneId && phoneId.trim()) {
      conditions.push('c.phone_id = ?');
      args.push(phoneId.trim());
    }

    if (search && search.trim()) {
      conditions.push('(c.name LIKE ? OR p.name LIKE ?)');
      const term = `%${search.trim()}%`;
      args.push(term, term);
    }

    if (lowStockOnly) {
      conditions.push('c.quantity <= 5');
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Total count across the whole DB matching conditions
    const countSql = `
      SELECT COUNT(*) as total 
      FROM cases c 
      LEFT JOIN phones p ON c.phone_id = p.id 
      ${whereClause}
    `;
    const countRow = db.prepare(countSql).get(...args) as { total: number };
    const total = countRow?.total || 0;

    // Paginated results with limit and offset
    const offset = Math.max(0, (page - 1) * limit);
    const dataSql = `
      SELECT c.*, p.name as phone_name 
      FROM cases c 
      LEFT JOIN phones p ON c.phone_id = p.id 
      ${whereClause} 
      ORDER BY c.created_at DESC 
      LIMIT ? OFFSET ?
    `;

    const data = db.prepare(dataSql).all(...args, limit, offset) as LocalCaseRow[];
    const totalPages = Math.ceil(total / limit) || 1;
    const hasMore = page < totalPages;

    return {
      data,
      total,
      page,
      limit,
      totalPages,
      hasMore,
    };
  },

  getTotalCount(): number {
    const db = getLocalDb();
    const row = db.prepare('SELECT COUNT(*) as total FROM cases WHERE is_deleted = 0').get() as { total: number };
    return row?.total || 0;
  },

  getTotalStock(): number {
    const db = getLocalDb();
    const row = db.prepare('SELECT COALESCE(SUM(quantity), 0) as total FROM cases WHERE is_deleted = 0').get() as {
      total: number;
    };
    return row?.total || 0;
  },

  getLowStockCount(threshold = 5): number {
    const db = getLocalDb();
    const row = db
      .prepare('SELECT COUNT(*) as total FROM cases WHERE is_deleted = 0 AND quantity <= ?')
      .get(threshold) as { total: number };
    return row?.total || 0;
  },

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
  create(data: { phoneId: string; name: string; image?: string; quantity?: number; id?: string }): LocalCaseRow {
    const db = getLocalDb();
    const now = new Date().toISOString();
    const id = data.id || generateId();
    const quantity = Math.max(0, Math.floor(data.quantity ?? 0));

    const stmt = db.prepare(`
      INSERT INTO cases (id, phone_id, name, image, quantity, is_deleted, created_at, updated_at, sync_status)
      VALUES (?, ?, ?, ?, ?, 0, ?, ?, 'synced')
    `);

    stmt.run(id, data.phoneId, data.name.trim(), (data.image || '').trim(), quantity, now, now);

    return this.getById(id)!;
  },

  /**
   * Updates an existing case.
   */
  update(id: string, data: Partial<{ name: string; image: string; quantity: number }>): LocalCaseRow | undefined {
    const db = getLocalDb();
    const existing = this.getById(id);
    if (!existing) return undefined;

    const now = new Date().toISOString();
    const name = data.name !== undefined ? data.name.trim() : existing.name;
    const image = data.image !== undefined ? data.image.trim() : existing.image;
    const quantity =
      data.quantity !== undefined ? Math.max(0, Math.floor(data.quantity)) : existing.quantity;

    db.prepare(`
      UPDATE cases
      SET name = ?, image = ?, quantity = ?, updated_at = ?
      WHERE id = ?
    `).run(name, image, quantity, now, id);

    return this.getById(id);
  },

  /**
   * Atomically adjusts case stock by a positive or negative delta (clamped to >= 0).
   */
  adjustStock(id: string, delta: number): LocalCaseRow | undefined {
    const db = getLocalDb();
    const existing = this.getById(id);
    if (!existing) return undefined;

    const now = new Date().toISOString();

    db.prepare(`
      UPDATE cases
      SET quantity = MAX(0, quantity + ?), updated_at = ?
      WHERE id = ?
    `).run(Math.trunc(delta), now, id);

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
