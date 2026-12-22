import {nowSeconds} from './consult.mjs';
import {services, pick} from '../chat/knowledge.mjs';

export function formatMessage(lead) {
  return [
    '🔔 НОВАЯ ЗАЯВКА — SOMON DIGITAL',
    'Номер заявки: ' + lead.id,
    'Имя клиента: ' + lead.name,
    'Контакты: ' + lead.contact,
    'Услуга: ' + pick(services[lead.service], 'ru'),
    'Описание проекта: ' + lead.description,
    'Бюджет: ' + (lead.budget || 'не указан'),
    'Желаемые сроки: ' + (lead.timing || 'не указаны'),
    'Дата и время (UTC): ' + new Date(lead.created_at * 1000).toISOString(),
    'Источник заявки: ' + lead.source
  ].join('\n');
}
export async function notify(env, id) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return;
  const now = nowSeconds();
  // Atomic claim: simultaneous requests and cron cannot send the same job.
  const lead = await env.DB.prepare(
    "UPDATE consult_leads SET notification='sending', claimed_at=?, attempts=attempts+1 " +
    "WHERE id=? AND notification='pending' AND next_attempt<=? RETURNING *"
  ).bind(now, id, now).first();
  if (!lead) return;
  let status = 'uncertain', next = 0, messageId = null;
  try {
    const response = await fetch('https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/sendMessage', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({chat_id:env.TELEGRAM_CHAT_ID, text:formatMessage(lead),
        link_preview_options:{is_disabled:true}}),
      signal:AbortSignal.timeout(8000)
    });
    const result = await response.json().catch(() => null);
    if (response.ok && result?.ok && Number.isInteger(result.result?.message_id)) {
      status = 'sent';
      messageId = result.result.message_id;
    } else if (result?.ok === false && (response.status === 429 || response.status >= 500)) {
      if (lead.attempts >= 5) status = 'failed';
      else {
        status = 'pending';
        next = now + Math.max(60 * 2 ** (lead.attempts - 1), Number(result.parameters?.retry_after) || 0);
      }
    } else if (result?.ok === false) status = 'failed';
  } catch {
    // Timeout or network failure is ambiguous. A blind retry could send duplicates.
  }
  await env.DB.prepare(
    "UPDATE consult_leads SET notification=?,next_attempt=?,telegram_message_id=? WHERE id=? AND notification='sending'"
  ).bind(status,next,messageId,id).run();
}
