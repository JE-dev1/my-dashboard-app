import { createClient } from '@libsql/client';
import { randomUUID } from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '..', 'data', 'dashboard.db');

const db = createClient({ url: `file:${DB_PATH}` });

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

const existing = await db.execute('SELECT COUNT(*) as count FROM webpages');
const count = existing.rows[0]?.count ?? 0;
if (count > 0) {
  console.log(`이미 ${count}개의 데이터가 있습니다. 시드를 건너뜁니다.`);
  process.exit(0);
}

const seeds = [
  { name: 'Google', url: 'https://www.google.com', category: '업무', memo: null },
  { name: 'GitHub', url: 'https://github.com', category: '업무', memo: '코드 저장소' },
  { name: 'Gmail', url: 'https://mail.google.com', category: '업무', memo: null },
  { name: 'Notion', url: 'https://www.notion.so', category: '업무', memo: '문서 작성' },
  { name: 'YouTube', url: 'https://www.youtube.com', category: '개인', memo: null },
  { name: 'ChatGPT', url: 'https://chatgpt.com', category: '자료조사', memo: 'AI 도구' },
  { name: 'Claude', url: 'https://claude.ai', category: '자료조사', memo: 'AI 도구' },
  { name: 'Stack Overflow', url: 'https://stackoverflow.com', category: '자료조사', memo: '개발 Q&A' },
];

for (let i = 0; i < seeds.length; i++) {
  const item = seeds[i];
  const now = new Date().toISOString();
  await db.execute({
    sql: `INSERT INTO webpages (id, name, url, iconUrl, "order", category, memo, createdAt, updatedAt)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [randomUUID(), item.name, item.url, null, i, item.category, item.memo, now, now],
  });
}

console.log(`✅ ${seeds.length}개의 시드 데이터가 추가되었습니다.`);
