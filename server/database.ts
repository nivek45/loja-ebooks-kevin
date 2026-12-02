export interface Statement {
  bind(...values: any[]): Statement;
  first<T = Record<string, any>>(): Promise<T | null>;
  all<T = Record<string, any>>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
}
export interface Database {
  prepare(sql: string): Statement;
  batch(statements: Statement[]): Promise<unknown[]>;
}
export type Executor = (sql: string, values: any[]) => Promise<any[]>;
export type Transaction = (callback: (execute: Executor) => Promise<unknown[]>) => Promise<unknown[]>;
// Only application-authored SQL reaches here. User values remain separate.
export function placeholders(sql: string) {
  let index = 0;
  return sql.replace(/'(?:''|[^'])*'|"(?:""|[^"])*"|\?/g, token => token === '?' ? '$' + (++index) : token);
}
export function database(execute: Executor, transaction: Transaction): Database {
  class Query implements Statement {
    constructor(readonly sql: string, readonly values: any[] = []) {}
    bind(...values: any[]) { return new Query(this.sql, values); }
    async first<T>() { return ((await execute(this.sql, this.values))[0] ?? null) as T | null; }
    async all<T>() { return { results: await execute(this.sql, this.values) as T[] }; }
    async run() { return execute(this.sql, this.values); }
  }
  return {
    prepare: sql => new Query(placeholders(sql)),
    batch: statements => transaction(async exec => {
      const results = [];
      for (const query of statements) {
        if (!(query instanceof Query)) throw new Error('Invalid database statement');
        results.push(await exec(query.sql, query.values));
      }
      return results;
    }),
  };
}
