const encoder = new TextEncoder();
export const DAY = 86400;
export const nowSeconds = () => Math.floor(Date.now() / 1000);
export const uuid = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;
export const listObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);

export class HttpError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
  }
}
export function json(data, status = 200, headers = {}) {
  return Response.json(data, {status, headers: {
    'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers
  }});
}
export function api(handler) {
  return async context => {
    try {
      return await handler(context);
    } catch (error) {
      if (error instanceof HttpError) {
        return json({error:error.message}, error.status, error.status === 429 ? {'Retry-After':'60'} : {});
      }
      // Do not log request data or provider errors that can contain secrets.
      console.error('Consultant API encountered an internal error');
      return json({error:'unavailable'}, 503);
    }
  };
}
export async function readBody(request) {
  const ownOrigin = new URL(request.url).origin;
  if (request.headers.get('Origin') !== ownOrigin) throw new HttpError(403, 'origin');
  if (request.headers.get('Content-Type')?.split(';')[0].trim() !== 'application/json') {
    throw new HttpError(415, 'content_type');
  }
  const limit = 16384;
  if (Number(request.headers.get('Content-Length')) > limit) throw new HttpError(413, 'too_large');
  const reader = request.body?.getReader();
  if (!reader) throw new HttpError(400, 'invalid');
  const decoder = new TextDecoder('utf-8', {fatal:true});
  let input = '', length = 0;
  try {
    while (true) {
      const {value, done} = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > limit) {
        await reader.cancel();
        throw new HttpError(413, 'too_large');
      }
      input += decoder.decode(value, {stream:true});
    }
    const body = JSON.parse(input + decoder.decode());
    if (listObject(body)) return body;
  } catch (error) {
    if (error instanceof HttpError) throw error;
  }
  throw new HttpError(400, 'invalid');
}

export function plain(value, max, min = 0) {
  if (min === 0 && value === undefined) return '';
  if (typeof value !== 'string' || value.length > max) throw new HttpError(400, 'invalid');
  const result = value.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g, '').trim();
  if (result.length < min) throw new HttpError(400, 'invalid');
  return result;
}

async function bucketHit(db, bucket, expires, max) {
  const result = await db.prepare(
    'INSERT INTO consult_limits (bucket,hits,expires_at) VALUES (?,1,?) ' +
    'ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 WHERE hits < ?'
  ).bind(bucket, expires, max).run();
  if (result.meta.changes !== 1) throw new HttpError(429, 'rate');
}
export async function limit(context, scope, minuteLimit, dailyLimit) {
  const {env,request} = context;
  if (!env.DB || !env.RATE_LIMIT_SECRET) throw new HttpError(503, 'unavailable');
  const now = nowSeconds(), day = Math.floor(now / DAY), minute = Math.floor(now / 60);
  const key = await crypto.subtle.importKey('raw', encoder.encode(env.RATE_LIMIT_SECRET),
    {name:'HMAC',hash:'SHA-256'}, false, ['sign']);
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const signature = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(day + ':' + ip)));
  const tag = Array.from(signature.subarray(0,16), byte => byte.toString(16).padStart(2,'0')).join('');
  await bucketHit(env.DB, scope + ':m:' + minute + ':' + tag, (minute + 1) * 60, minuteLimit);
  await bucketHit(env.DB, scope + ':ip:' + day + ':' + tag, (day + 1) * DAY, scope === 'chat' ? 12 : 4);
  await bucketHit(env.DB, scope + ':all:' + day, (day + 1) * DAY, dailyLimit);
}
