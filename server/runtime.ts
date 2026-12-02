import postgres from 'postgres';
import { createClient } from '@supabase/supabase-js';
import { database, type Executor } from './database';
import { HttpError, type Env } from './base';
let cached: Env | undefined;
export function runtimeEnv(): Env {
  if (cached) return cached;
  const config = process.env;
  const unavailable = (): never => { throw new HttpError(503, 'O banco de dados ainda está em configuração.'); };
  const sql = config.DATABASE_URL ? postgres(config.DATABASE_URL, {
    prepare: false, max: 1, idle_timeout: 20, connect_timeout: 10,
    ssl: 'verify-full',
    types: { bigint: { to: 20, from: [20], serialize: String, parse: Number } },
  }) : null;
  // SET LOCAL is scoped to the transaction: safe with Supabase's transaction pooler.
  const transaction = sql ? async (callback: (execute: Executor) => Promise<unknown[]>) =>
    await sql.begin(async tx => {
      await tx`SET LOCAL search_path = store`;
      await tx`SET LOCAL statement_timeout = '15s'`;
      return callback(async (query, args) => [...await tx.unsafe(query, args)]);
    }) as unknown[] : unavailable;
  const execute: Executor = async (query, args) => (await transaction(async exec => [await exec(query, args)]))[0] as any[];
  const DB = database(execute, transaction);
  const storage = config.SUPABASE_URL && config.SUPABASE_SERVICE_ROLE_KEY
    ? createClient(config.SUPABASE_URL, config.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    }).storage.from(config.SUPABASE_STORAGE_BUCKET || 'ebooks-private') : null;
  const requireStorage = () => {
    if (!storage) throw new HttpError(503, 'Armazenamento privado ainda não configurado.');
    return storage;
  };
  const FILES: Env['FILES'] = {
    async put(key, bytes, options) {
      const { error } = await requireStorage().upload(key, bytes, {
        contentType: options.httpMetadata.contentType, upsert: false,
      });
      if (error) throw new Error('Storage write failed');
    },
    async get(key) {
      const { data, error } = await requireStorage().download(key);
      if (error) throw new Error('Storage read failed');
      return data ? { body: data.stream(), size: data.size } : null;
    },
    async delete(key) {
      const { error } = await requireStorage().remove([key]);
      if (error) throw new Error('Storage delete failed');
    },
  };
  cached = { ...config, DB, FILES, DATABASE_CONFIGURED: !!config.DATABASE_URL,
    MAX_UPLOAD_BYTES: 4 * 1024 * 1024 };
  return cached;
}
