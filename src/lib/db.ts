import { createClient } from '@libsql/client';
import { randomUUID } from 'crypto';

function getClient() {
  const url = process.env.DATABASE_URL ?? 'file:./data/dashboard.db';
  const authToken = process.env.DATABASE_AUTH_TOKEN ?? undefined;
  return createClient({ url, authToken });
}

async function initSchema() {
  const db = getClient();
  await db.execute(`
    CREATE TABLE IF NOT EXISTS webpages (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      url TEXT NOT NULL,
      iconUrl TEXT,
      "order" INTEGER NOT NULL DEFAULT 0,
      category TEXT,
      memo TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    )
  `);
}

let initialized = false;
async function ensureInit() {
  if (!initialized) {
    await initSchema();
    initialized = true;
  }
}

export interface WebPageRow {
  id: string;
  name: string;
  url: string;
  iconUrl: string | null;
  order: number;
  category: string | null;
  memo: string | null;
  createdAt: string;
  updatedAt: string;
}

function toRow(row: Record<string, unknown>): WebPageRow {
  return {
    id: row.id as string,
    name: row.name as string,
    url: row.url as string,
    iconUrl: (row.iconUrl as string | null) ?? null,
    order: row.order as number,
    category: (row.category as string | null) ?? null,
    memo: (row.memo as string | null) ?? null,
    createdAt: row.createdAt as string,
    updatedAt: row.updatedAt as string,
  };
}

export const webpageRepo = {
  async findAll(): Promise<WebPageRow[]> {
    await ensureInit();
    const db = getClient();
    const result = await db.execute(
      'SELECT * FROM webpages ORDER BY "order" ASC, createdAt DESC'
    );
    return result.rows.map((r) => toRow(r as Record<string, unknown>));
  },

  async findById(id: string): Promise<WebPageRow | undefined> {
    await ensureInit();
    const db = getClient();
    const result = await db.execute({
      sql: 'SELECT * FROM webpages WHERE id = ?',
      args: [id],
    });
    if (result.rows.length === 0) return undefined;
    return toRow(result.rows[0] as Record<string, unknown>);
  },

  async create(data: {
    name: string;
    url: string;
    iconUrl?: string;
    category?: string;
    memo?: string;
  }): Promise<WebPageRow> {
    await ensureInit();
    const db = getClient();
    const id = randomUUID();
    const now = new Date().toISOString();

    const maxResult = await db.execute(
      'SELECT MAX("order") as maxOrder FROM webpages'
    );
    const maxOrder = (maxResult.rows[0]?.maxOrder as number | null) ?? -1;

    await db.execute({
      sql: `INSERT INTO webpages (id, name, url, iconUrl, "order", category, memo, createdAt, updatedAt)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        id,
        data.name,
        data.url,
        data.iconUrl ?? null,
        maxOrder + 1,
        data.category ?? null,
        data.memo ?? null,
        now,
        now,
      ],
    });

    return (await this.findById(id))!;
  },

  async update(
    id: string,
    data: {
      name?: string;
      url?: string;
      iconUrl?: string | null;
      order?: number;
      category?: string | null;
      memo?: string | null;
    }
  ): Promise<WebPageRow | undefined> {
    await ensureInit();
    const existing = await this.findById(id);
    if (!existing) return undefined;

    const db = getClient();
    const now = new Date().toISOString();

    await db.execute({
      sql: `UPDATE webpages SET
              name = ?, url = ?, iconUrl = ?, "order" = ?,
              category = ?, memo = ?, updatedAt = ?
            WHERE id = ?`,
      args: [
        data.name ?? existing.name,
        data.url ?? existing.url,
        ('iconUrl' in data ? data.iconUrl : existing.iconUrl) ?? null,
        data.order ?? existing.order,
        ('category' in data ? data.category : existing.category) ?? null,
        ('memo' in data ? data.memo : existing.memo) ?? null,
        now,
        id,
      ],
    });

    return await this.findById(id);
  },

  async delete(id: string): Promise<boolean> {
    await ensureInit();
    const db = getClient();
    const result = await db.execute({
      sql: 'DELETE FROM webpages WHERE id = ?',
      args: [id],
    });
    return (result.rowsAffected ?? 0) > 0;
  },
};
