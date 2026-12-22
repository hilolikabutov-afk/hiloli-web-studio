import {DAY, nowSeconds} from '../server/consult.mjs';
import {notify} from '../server/notifications.mjs';

export default {
  async scheduled(_event, env) {
    const now = nowSeconds();
    await env.DB.batch([
      env.DB.prepare('DELETE FROM consult_limits WHERE expires_at<=?').bind(now),
      env.DB.prepare("UPDATE consult_leads SET notification='uncertain' WHERE notification='sending' AND claimed_at<=?").bind(now-3600),
      env.DB.prepare('DELETE FROM consult_leads WHERE created_at<=?').bind(now-90*DAY)
    ]);
    const work = await env.DB.prepare(
      "SELECT id FROM consult_leads WHERE notification='pending' AND next_attempt<=? ORDER BY created_at LIMIT 10"
    ).bind(now).all();
    for (const {id} of work.results) {
      try {
        await notify(env,id);
      } catch {
        console.error('Consultant queue item pending review');
      }
    }
  }
};
