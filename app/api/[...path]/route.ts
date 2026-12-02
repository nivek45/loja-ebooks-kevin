import { handle } from '../../../server/router';
import { runtimeEnv } from '../../../server/runtime';
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;
async function route(request: Request) {
  const headers = new Headers(request.headers);
  headers.delete('cf-connecting-ip');
  // Vercel overwrites this header at its edge; ignore client CF headers.
  const ip = process.env.VERCEL === '1'
    ? request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() : 'local';
  headers.set('cf-connecting-ip', ip || 'unknown');
  return handle(new Request(request, { headers }), runtimeEnv());
}
export { route as GET, route as POST, route as PUT, route as DELETE, route as PATCH };
