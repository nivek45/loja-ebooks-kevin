import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { database, placeholders } from '../work/test-runtime/server/database.mjs';
import { handle } from '../work/test-runtime/server/router.mjs';
const migration = readFileSync('supabase/migrations/001_store.sql', 'utf8');
test('PostgreSQL adapter binds injection strings and rolls back the whole batch', async () => {
  const pg = new PGlite();
  try {
    await pg.exec(migration); await pg.exec('SET search_path=store');
    const db = database(async (q,v) => (await pg.query(q,v)).rows,
      fn => pg.transaction(tx => fn(async (q,v) => (await tx.query(q,v)).rows)));
    assert.equal(placeholders("SELECT '?' as literal, ? as value"), "SELECT '?' as literal, $1 as value");
    const payload = "'; DROP TABLE products; --";
    await db.prepare('INSERT INTO admins VALUES (?,?,?)').bind(payload, Date.now(), 'operator').run();
    assert.equal((await db.prepare('SELECT user_id FROM admins WHERE user_id=?').bind(payload).first()).user_id, payload);
    await assert.rejects(db.batch([
      db.prepare('INSERT INTO admins VALUES (?,?,?)').bind('temporary', Date.now(), 'operator'),
      db.prepare('INSERT INTO admins VALUES (?,?,?)').bind(payload, Date.now(), 'operator'),
    ]));
    assert.equal(await db.prepare('SELECT * FROM admins WHERE user_id=?').bind('temporary').first(), null);
  } finally { await pg.close(); }
});
test('PostgreSQL application role cannot change admin permissions or erase audits', async () => {
  const pg = new PGlite();
  try {
    await pg.exec(migration);
    await pg.exec(readFileSync('supabase/runtime-role.sql','utf8').replace('SUBSTITUA_POR_SENHA_ALEATORIA_FORTE', 'local-test-only-not-a-real-password-123456'));
    await pg.exec('SET ROLE store_app');
    await pg.exec("INSERT INTO store.audit VALUES ('test','actor','test','target','{}',1)");
    await assert.rejects(pg.exec("INSERT INTO store.admins VALUES ('attacker',1,'self')"));
    await assert.rejects(pg.exec('DELETE FROM store.audit'));
    await assert.rejects(pg.exec('CREATE TABLE store.unwanted(id text)'));
    await pg.exec('RESET ROLE; CREATE ROLE anonymous; SET ROLE anonymous');
    await assert.rejects(pg.exec('SELECT * FROM store.orders'));
  } finally { await pg.close(); }
});
test('local PostgreSQL snapshot restores data and relational constraints', async () => {
  const source = new PGlite(); let restored;
  try {
    await source.exec(migration);
    await source.exec("INSERT INTO store.admins VALUES ('operator',1,'bootstrap')");
    const archive = await source.dumpDataDir();
    restored = new PGlite({ loadDataDir: archive });
    assert.equal((await restored.query('SELECT count(*)::int n FROM store.admins')).rows[0].n, 1);
    await assert.rejects(restored.exec("INSERT INTO store.order_items VALUES ('missing','missing','test',100,'missing')"));
  } finally { await source.close(); if (restored) await restored.close(); }
});
test('unconfigured Vercel catalog stays demonstrative and accounts stay unavailable', async () => {
  const e = { DATABASE_CONFIGURED: false, DB: {}, FILES: {}, APP_ORIGIN: 'https://example.test', SALES_ENABLED: 'false' };
  const response = await handle(new Request(e.APP_ORIGIN+'/api/products'), e);
  assert.equal(response.status,200);
  const products = (await response.json()).products;
  assert.equal(products.length,6);
  assert.equal(products[0].title,'Dom Casmurro');
  assert.ok(products.every(p=>p.demo && p.image.startsWith('/capas/')));
  const config = await (await handle(new Request(e.APP_ORIGIN+'/api/config'),e)).json();
  assert.equal(config.authReady,false); assert.equal(config.salesEnabled,false);
});
