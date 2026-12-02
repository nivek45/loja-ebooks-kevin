import { spawnSync } from 'node:child_process';
const result = spawnSync(process.execPath, ['scripts/test.mjs'], {
  stdio: 'inherit', env: {...process.env, TEST_POSTGRES:'1'},
});
process.exit(result.status ?? 1);
