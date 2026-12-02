import postgres from 'postgres';
import { readFileSync } from 'node:fs';
if (!process.env.DATABASE_URL) throw new Error('Configure DATABASE_URL no arquivo local privado.');
const sql = postgres(process.env.DATABASE_URL, { ssl: 'verify-full', prepare: false, max: 1 });
try {
  // One initial migration; refuses to overwrite an existing schema.
  await sql.unsafe(readFileSync('supabase/migrations/001_store.sql', 'utf8'));
  console.log('Estrutura inicial criada.');
} catch {
  console.error('Migração não concluída. Confira a conexão e se o schema store já existe.');
  process.exitCode = 1;
} finally { await sql.end(); }
