import {services, pick} from './knowledge.mjs?v=offers1';
import {strings} from './strings.mjs';

let turnstileScript;
export function loadTurnstile() {
  if (turnstileScript) return turnstileScript;
  if (typeof window.turnstile?.render === 'function') return Promise.resolve(window.turnstile);
  turnstileScript = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const callback = 'somonTurnstileLoaded';
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=' + callback;
    script.async = true;
    const timer = setTimeout(fail, 10000);
    function cleanup() {
      clearTimeout(timer);
      delete window[callback];
    }
    function fail() {
      cleanup();
      script.remove();
      reject(new Error('Turnstile unavailable'));
    }
    window[callback] = () => {
      if (typeof window.turnstile?.render !== 'function') {
        fail();
        return;
      }
      cleanup();
      resolve(window.turnstile);
    };
    script.onerror = fail;
    document.head.append(script);
  }).catch(error => {
    turnstileScript = undefined;
    throw error;
  });
  return turnstileScript;
}

export function mountLead(root, getLang, onBack) {
  root.innerHTML = `
    <button class="sd-back" type="button" data-back></button>
    <form class="sd-lead">
      <label><span data-copy="name"></span><input name="name" required minlength="2" maxlength="80" autocomplete="name"></label>
      <label><span data-copy="contact"></span><input name="contact" required maxlength="80" autocapitalize="off" aria-describedby="sd-lead-status"></label>
      <label><span data-copy="service"></span><select name="service" required></select></label>
      <label><span data-copy="description"></span><textarea name="description" rows="3" minlength="10" maxlength="1100" required></textarea></label>
      <div class="sd-lead-pair">
        <label><span data-copy="budget"></span><input name="budget" maxlength="100"></label>
        <label><span data-copy="timing"></span><input name="timing" maxlength="100"></label>
      </div>
      <div class="sd-trap" hidden><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
      <label class="sd-consent"><input type="checkbox" name="consent" required><span data-copy="consent"></span></label>
      <div data-challenge></div>
      <button class="sd-primary" type="submit" data-copy="lead" disabled></button>
    </form>
    <p id="sd-lead-status" role="status" tabindex="-1"></p>
    <div class="sd-links"><a href="https://wa.me/992942666555">WhatsApp</a><a href="https://t.me/+992942666555">Telegram</a></div>`;
  const tr = key => pick(strings[key], getLang());
  const form = root.querySelector('form');
  const submit = form.querySelector('[type=submit]');
  const status = root.querySelector('[role=status]');
  const choice = form.elements.service;
  const challenge = root.querySelector('[data-challenge]');
  const back = root.querySelector('[data-back]');
  let widgetId, token = '', saving = false, key, lastPayload, sentId, message;
  let configTask;
  function showStatus(state) {
    message = state;
    status.textContent = state ? tr(state) + (state === 'saved' ? ' ' + sentId : '') : '';
  }
  function translate() {
    back.textContent = '← ' + tr('back');
    for (const node of root.querySelectorAll('[data-copy]')) node.textContent = tr(node.dataset.copy);
    const selected = choice.value || 'site';
    choice.replaceChildren(...Object.entries(services).map(([id,text]) => new Option(pick(text,getLang()),id)));
    choice.value = selected;
    showStatus(message);
  }
  function setToken(value) {
    token = value;
    submit.disabled = !token || saving;
  }
  async function configure() {
    const response = await fetch('/api/consult/config', {signal:AbortSignal.timeout(8000)});
    if (!response.ok) throw Error('Config unavailable');
    const config = await response.json();
    if (!config.leads || !config.siteKey) throw Error('Leads unavailable');
    const turnstile = await loadTurnstile();
    widgetId = turnstile.render(challenge, {
      sitekey:config.siteKey, action:'somon_lead', theme:'auto', size:matchMedia('(max-width:420px)').matches ? 'compact' : 'flexible',
      callback:value => { setToken(value); if (message === 'challenge') showStatus(); },
      'expired-callback':() => { setToken(''); showStatus('challenge'); },
      'error-callback':() => { setToken(''); showStatus('unavailable'); }
    });
  }
  back.addEventListener('click', onBack);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!token || saving) return;
    const body = Object.fromEntries(new FormData(form));
    body.consent = form.elements.consent.checked;
    const fingerprint = JSON.stringify(body);
    if (lastPayload !== fingerprint) key = undefined;
    lastPayload = fingerprint;
    body.challenge = token;
    body.requestKey = key ||= crypto.randomUUID();
    saving = true;
    submit.disabled = true;
    showStatus('sending');
    const inputs = [...form.elements];
    inputs.forEach(input => { input.disabled = true; });
    try {
      const response = await fetch('/api/consult/leads', {
        method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body),
        signal:AbortSignal.timeout(15000)
      });
      const data = await response.json();
      if (response.ok && data.id) {
        form.reset();
        key = undefined;
        sentId = data.id;
        showStatus('saved');
      } else {
        const errors = {contact:'contactError', invalid:'invalid', rate:'rate', challenge:'challenge', unavailable:'unavailable'};
        showStatus(Object.hasOwn(errors,data.error) ? errors[data.error] : 'retry');
      }
    } catch {
      showStatus('retry');
    } finally {
      saving = false;
      inputs.forEach(input => { input.disabled = false; });
      setToken('');
      if (widgetId !== undefined) window.turnstile.reset(widgetId);
      if (!root.hidden && root.closest('dialog').open) status.focus({preventScroll:true});
    }
  });
  translate();
  return {
    show(service) {
      if (service && !saving) choice.value = service;
      configTask ||= configure().catch(() => {configTask=undefined; showStatus('unavailable');});
    },
    translate
  };
}
