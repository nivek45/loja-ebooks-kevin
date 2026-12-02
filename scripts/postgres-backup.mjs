import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import postgres from 'postgres';
const [operation, input] = process.argv.slice(2);
const source = process.env.DATABASE_URL;
const target = process.env.RESTORE_DATABASE_URL;
if (!['backup', 'restore'].includes(operation)) throw new Error('Use backup ou restore ARQUIVO.');
if (operation === 'restore') {
  if (!target || !input || process.env.RESTORE_CONFIRM !== 'isolated-empty-database' || target === source)
    throw new Error('Restaure apenas em banco isolado vazio. Configure RESTORE_DATABASE_URL e RESTORE_CONFIRM=isolated-empty-database.');
  const sql = postgres(target, { ssl: 'verify-full', prepare: false, max: 1 });
  try {
    const rows = await sql`SELECT 1 FROM pg_namespace WHERE nspname='store'`;
    if (rows.length) throw new Error('O destino já contém o schema store. Restauração recusada.');
  } finally { await sql.end(); }
}
if (operation === 'backup' && !source) throw new Error('Configure DATABASE_URL de operador.');
mkdirSync('backups', {recursive:true});
const output = resolve('backups', new Date().toISOString().replace(/[:.]/g,'-')+'.dump');
const connection = new URL(operation === 'backup' ? source : target);
const result = spawnSync(operation === 'backup' ? 'pg_dump' : 'pg_restore', operation === 'backup'
  ? ['--format=custom','--schema=store','--no-owner','--no-acl','--file',output]
  : ['--dbname='+new URL(target).pathname.slice(1),'--no-owner','--no-acl','--single-transaction',resolve(input)], {
    // Credentials remain in the child environment, never shell arguments/logs.
    env: {...process.env, PGDATABASE: connection.pathname.slice(1), PGHOST: connection.hostname, PGPORT: connection.port || '5432', PGUSER: decodeURIComponent(connection.username), PGPASSWORD: decodeURIComponent(connection.password), PGSSLMODE:'verify-full'},
    stdio: 'pipe',
  });
if (result.error || result.status !== 0) {
  console.error('Operação não concluída. Verifique pg_dump/pg_restore, certificados e conexão de operador.');
  process.exitCode=1;
} else console.log(operation === 'backup' ? 'Backup local criado: '+output : 'Dados restaurados. Valide permissões, contagens e arquivos separadamente.');
