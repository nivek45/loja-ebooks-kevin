import { runtimeEnv } from '../server/runtime';
export const getDb = () => runtimeEnv().DB;
