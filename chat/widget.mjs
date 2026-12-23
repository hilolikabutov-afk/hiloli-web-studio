import {classify, detectLanguage, pick, services, topics} from './knowledge.mjs?v=offers1';
import {strings} from './strings.mjs';
import {mountLead} from './lead.mjs?v=offers1';

const historyKey = 'somon-consult-history-v1';
const langKey = 'somon-consult-lang';
const ttl = 24 * 60 * 60 * 1000;
const get = key => { try { return localStorage.getItem(key); } catch { return null; } };
const save = (key, value) => { try { localStorage.setItem(key,value); } catch {} };
const remove = key => { try { localStorage.removeItem(key); } catch {} };
const siteLanguage = () => document.documentElement.lang;
const readHistory = () => {
  try {
    const recent = JSON.parse(get(historyKey));
    if (recent?.expires > Date.now() && Array.isArray(recent.items)) {
      return recent.items.filter(item => item && ['assistant','user'].includes(item.role) &&
        typeof item.text === 'string').slice(-12).map(item => ({
          role:item.role, text:item.text.slice(0,item.role==='user'?600:1000),
          topic:Object.hasOwn(topics,item.topic) ? item.topic : '',
          mode:item.mode === 'faq' ? 'faq' : ''
        }));
    }
  } catch {}
  remove(historyKey);
  return [];
};
function anchor(text, href) {
  const link = document.createElement('a');
  link.textContent = text;
  link.href = href;
  return link;
}
function focusNode(node) {
  node.focus({preventScroll:true});
}

export function mount(launcher) {
  const box = document.createElement('dialog');
  box.id = 'consult-panel';
  box.className = 'sd-panel';
  box.setAttribute('aria-labelledby','sd-title');
  box.innerHTML = `
    <header class="sd-header">
      <span class="sd-spark" aria-hidden="true">✦</span>
      <h2 id="sd-title">Somon Digital AI</h2>
      <button type="button" data-minimize>−</button>
      <button type="button" data-close>×</button>
    </header>
    <div class="sd-toolbar"><select data-language><option value="auto"></option><option value="ru">RU</option><option value="tg">TJ</option><option value="en">EN</option></select>
      <button type="button" data-clear></button></div>
    <section class="sd-body">
      <div class="sd-log" role="log" tabindex="0"></div>
      <p class="sd-indicator" role="status"></p>
      <details class="sd-shortcuts" open><summary></summary><div class="sd-actions"></div></details>
      <div class="sd-links sd-contact">
        <button type="button" data-lead></button>
        <a href="https://wa.me/992942666555">WhatsApp</a><a href="https://t.me/+992942666555">Telegram</a>
      </div>
      <form class="sd-composer"><input maxlength="600" required autocomplete="off"><button class="sd-primary" type="submit"></button></form>
      <p class="sd-privacy"></p>
    </section>
    <section class="sd-lead-screen" hidden></section>`;
  document.body.append(box);
  const $ = selector => box.querySelector(selector);
  const log = $('.sd-log');
  const language = $('[data-language]');
  const body = $('.sd-body');
  const leadScreen = $('.sd-lead-screen');
  const composer = $('.sd-composer');
  const input = composer.querySelector('input');
  const send = composer.querySelector('button');
  const indicator = $('.sd-indicator');
  const shortcuts = $('.sd-shortcuts');
  let history = readHistory();
  let selected = ['auto','ru','tg','en'].includes(get(langKey)) ? get(langKey) : 'auto';
  let service = 'site';
  let recommendation = '';
  let pending, leaving, lead;
  function lang() { return selected === 'auto' ? siteLanguage() : selected; }
  const tr = key => pick(strings[key],lang());

  function appendBubble(item) {
    const article = document.createElement('div');
    article.className = 'sd-bubble ' + (item.role === 'user' ? 'sd-user' : 'sd-assistant');
    if (item.mode === 'faq') {
      const badge = document.createElement('small');
      badge.textContent = tr('faq');
      article.append(badge);
    }
    const text = document.createElement('p');
    text.textContent = item.text;
    article.append(text);
    if (item.topic === 'portfolio') article.append(anchor(tr('portfolio') + ' →','#work'));
    if (item.topic === 'price') article.append(anchor(tr('pricing') + ' →','#pricing'));
    log.append(article);
  }
  function scrollLog() { log.scrollTop = log.scrollHeight; }
  function redraw() {
    log.replaceChildren();
    appendBubble({role:'assistant',text:tr('greeting')});
    history.forEach(appendBubble);
    scrollLog();
  }
  function add(item) {
    history = [...history,item].slice(-12);
    save(historyKey,JSON.stringify({expires:Date.now()+ttl,items:history}));
    appendBubble(item);
    scrollLog();
  }
  function shortcut(key, icon) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = icon + ' ' + (services[key] ? pick(services[key],lang()) : tr(key === 'price' ? 'pricing' : key));
    button.addEventListener('click', () => {
      if (services[key]) service = key;
      add({role:'assistant', topic:key, text:pick(topics[key],lang()), mode:'faq'});
      if (services[key]) {
        recommendation = key;
        $('[data-lead]').textContent = tr('lead') + ' · ' + pick(services[key],lang());
      }
    });
    return button;
  }
  function updateLabels() {
    language.setAttribute('aria-label',tr('language'));
    language.options[0].textContent = tr('auto');
    language.value = selected;
    for (const key of ['close','minimize']) $('[data-'+key+']').setAttribute('aria-label',tr(key));
    $('[data-clear]').textContent = tr('clear');
    $('[data-lead]').textContent = tr('lead') + (recommendation ? ' · ' + pick(services[recommendation],lang()) : '');
    shortcuts.querySelector('summary').textContent = tr('actions');
    $('.sd-actions').replaceChildren(...[
      ['site','🌐'],['bot','🤖'],['assistant','✦'],['app','📱'],['redesign','🛠'],['price','💰'],['portfolio','💼'],['human','👨‍💻']
    ].map(([key,icon]) => shortcut(key,icon)));
    input.setAttribute('aria-label',tr('question'));
    input.placeholder = tr('question');
    send.textContent = tr('send');
    $('.sd-privacy').textContent = tr('privacy');
    if (pending) indicator.textContent = tr('thinking');
    lead?.translate();
    redraw();
  }
  function showChat() {
    leadScreen.hidden = true;
    body.hidden = false;
    focusNode($('[data-lead]'));
    scrollLog();
  }
  function showLead() {
    body.hidden = true;
    leadScreen.hidden = false;
    lead ||= mountLead(leadScreen,lang,showChat);
    lead.show(service);
    focusNode(leadScreen.querySelector('button'));
  }
  function close() {
    if (leaving || !box.open) return;
    launcher.setAttribute('aria-expanded','false');
    const finish = () => {
      box.close();
      leaving = undefined;
      focusNode(launcher);
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
    else {
      leaving = box.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(8px)'}],
        {duration:150,fill:'forwards'});
      leaving.onfinish = () => { leaving.cancel(); finish(); };
    }
  }
  function toggle() {
    if (leaving) return;
    if (box.open) { close(); return; }
    history = readHistory();
    box.show();
    launcher.setAttribute('aria-expanded','true');
    updateLabels();
    focusNode($('[data-close]'));
  }
  launcher.setAttribute('aria-controls',box.id);
  $('[data-minimize]').addEventListener('click',close);
  $('[data-close]').addEventListener('click',close);
  box.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); close(); }
  });
  box.addEventListener('cancel', event => { event.preventDefault(); close(); });
  log.addEventListener('click', event => { if (event.target.closest('a')) close(); });
  $('[data-lead]').addEventListener('click',showLead);
  $('[data-clear]').addEventListener('click', () => {
    pending?.abort();
    pending = undefined;
    send.disabled = false;
    input.value = '';
    history = [];
    remove(historyKey);
    recommendation = '';
    service = 'site';
    updateLabels();
    indicator.textContent = tr('cleared');
  });
  language.addEventListener('change', () => {
    selected = language.value;
    save(langKey,selected);
    updateLabels();
    focusNode(language);
  });
  new MutationObserver(() => { if (selected === 'auto') updateLabels(); })
    .observe(document.documentElement,{attributes:true,attributeFilter:['lang']});

  composer.addEventListener('submit',async event => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text || pending) return;
    const controller = new AbortController();
    pending = controller;
    add({role:'user',text});
    input.value = '';
    send.disabled = true;
    indicator.textContent = tr('thinking');
    const answerLang = detectLanguage(text,selected,siteLanguage());
    const topic = classify(text);
    const fallback = {role:'assistant', mode:'faq', topic, text:pick(topics[topic],answerLang)};
    let reply = fallback, limited = false;
    try {
      const response = await fetch('/api/consult/chat',{
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({messages:history.slice(-6).map(({role,text:content})=>({role,text:content})),
          language:selected,siteLanguage:siteLanguage()}),
        signal:AbortSignal.any([controller.signal,AbortSignal.timeout(12000)])
      });
      const result = await response.json();
      limited = result.limited === true;
      if ((response.ok || limited) && ['ai','faq'].includes(result.mode) && typeof result.text === 'string') {
        reply = {role:'assistant', text:result.text,mode:result.mode,topic:Object.hasOwn(topics,result.topic)?result.topic:topic};
      }
    } catch {}
    if (pending !== controller) return;
    pending = undefined;
    send.disabled = false;
    indicator.textContent = limited ? tr('limited') : '';
    shortcuts.open = !box.open || shortcuts.matches(':focus-within');
    add(reply);
  });
  updateLabels();
  return {toggle};
}
