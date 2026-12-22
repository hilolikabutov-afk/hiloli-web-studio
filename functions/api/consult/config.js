import {json} from '../../../server/consult.mjs';

export function onRequestGet({env}) {
  const enabled = !!(env.DB && env.RATE_LIMIT_SECRET && env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET);
  return json({leads:enabled, siteKey:enabled ? env.TURNSTILE_SITE_KEY : ''});
}
