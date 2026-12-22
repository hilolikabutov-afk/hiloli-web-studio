import {api, HttpError, json, limit, nowSeconds, plain, readBody, uuid} from '../../../server/consult.mjs';
import {notify} from '../../../server/notifications.mjs';
import {services} from '../../../chat/knowledge.mjs';

export function leadInput(body) {
  if (body.consent !== true || typeof body.requestKey !== 'string' || !uuid.test(body.requestKey) ||
      typeof body.service !== 'string' || !Object.hasOwn(services, body.service) ||
      plain(body.website, 120)) throw new HttpError(400, 'invalid');
  const contact = plain(body.contact, 80, 3);
  const phone = /^[+\d().\s-]+$/.test(contact) && /^\d{7,15}$/.test(contact.replace(/\D/g,''));
  if (!phone && !/^@[\w]{5,32}$/i.test(contact)) throw new HttpError(400, 'contact');
  return {
    key:body.requestKey.toLowerCase(), name:plain(body.name,80,2),
    contact, service:body.service, description:plain(body.description,1100,10),
    budget:plain(body.budget,100), timing:plain(body.timing,100)
  };
}
async function validateTurnstile(context, token) {
  if (!token) throw new HttpError(400, 'challenge');
  const {env, request} = context;
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body:JSON.stringify({secret:env.TURNSTILE_SECRET,response:token}),
    signal:AbortSignal.timeout(7500)
  });
  const result = await response.json();
  const host = new URL(request.url).hostname;
  const localTest = ['localhost','127.0.0.1'].includes(host) &&
    env.TURNSTILE_SECRET === '1x0000000000000000000000000000000AA';
  if (!result.success || (!localTest && (result.hostname !== host || result.action !== 'somon_lead'))) {
    throw new HttpError(400, 'challenge');
  }
}
export const onRequestPost = api(async context => {
  const payload = await readBody(context.request);
  const lead = leadInput(payload);
  const {env} = context;
  if (!env.DB || !env.TURNSTILE_SECRET || !env.TURNSTILE_SITE_KEY || !env.RATE_LIMIT_SECRET) {
    throw new HttpError(503,'unavailable');
  }
  const find = () => env.DB.prepare('SELECT id FROM consult_leads WHERE request_key=?').bind(lead.key).first();
  const existing = await find();
  if (existing) return json({id:existing.id});
  await limit(context, 'lead', 3, 100);
  await validateTurnstile(context, plain(payload.challenge,2048));
  const now = nowSeconds();
  await env.DB.prepare(
    'INSERT INTO consult_leads (id,request_key,created_at,consent_at,name,contact,service,description,budget,timing) ' +
    'VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(request_key) DO NOTHING'
  ).bind(crypto.randomUUID(),lead.key,now,now,lead.name,lead.contact,lead.service,lead.description,lead.budget,lead.timing).run();
  const saved = await find();
  context.waitUntil(notify(env,saved.id).catch(() => console.error('Consultant notification pending review')));
  return json({id:saved.id},201);
});
