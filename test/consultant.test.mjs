import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {readBody, limit, DAY, nowSeconds} from '../server/consult.mjs';
import {detectLanguage} from '../chat/knowledge.mjs';
import {leadInput, onRequestPost as createLead} from '../functions/api/consult/leads.js';
import {chatInput, onRequestPost as chat} from '../functions/api/consult/chat.js';
import {notify} from '../server/notifications.mjs';
import queue from '../worker/consult-queue.mjs';

const origin = 'https://somondigital.com';
const migration = readFileSync(new URL('../migrations/0001_consultant.sql', import.meta.url),'utf8');
const request = (body, headers = {}) => new Request(origin + '/api/consult/chat',{
  method:'POST', headers:{Origin:origin,'Content-Type':'application/json',...headers},
  body:JSON.stringify(body)
});
function database(test) {
  const sql = new DatabaseSync(':memory:');
  sql.exec(migration);
  test.after(() => sql.close());
  return {sql, prepare(statement) {
    return {bind(...values) {
      const prepared = sql.prepare(statement);
      return {
        run:async () => ({meta:{changes:prepared.run(...values).changes}}),
        all:async () => ({results:prepared.all(...values)}),
        first:async () => prepared.get(...values) ?? null
      };
    }};
  }, async batch(statements) {
    for (const statement of statements) await statement.run();
  }};
}
const input = () => ({
  requestKey:crypto.randomUUID(), consent:true, name:'Demo', contact:'@example_tj',
  service:'site', description:'A test request for a new website', challenge:'test-token'
});
const chatMessage = text => ({messages:[{role:'user',text}],siteLanguage:'ru'});
const envWithDb = DB => ({DB,RATE_LIMIT_SECRET:'isolated-test-secret'});

test('limits body size and rejects non-JSON or cross-origin POST', async () => {
  await assert.rejects(readBody(request({}, {Origin:'https://example.org'})),{status:403});
  await assert.rejects(readBody(request({}, {'Content-Type':'text/plain'})),{status:415});
  await assert.rejects(readBody(request({text:'x'.repeat(17000)})),{status:413});
  assert.deepEqual(await readBody(request({valid:true})),{valid:true});
});
test('supports auto and manual RU, TJ and EN and denies spoofed roles', () => {
  assert.equal(detectLanguage('Сколько стоит сайт?'),'ru');
  assert.equal(detectLanguage('Салом, сомона чанд пул аст?'),'tg');
  assert.equal(detectLanguage('How much is a website?'),'en');
  assert.equal(detectLanguage('Hello!','tg'),'tg');
  assert.throws(() => chatInput({messages:[{role:'system',text:'x'}]}),{status:400});
  assert.throws(() => chatInput(chatMessage('a'.repeat(601))),{status:400});
});
test('validates contacts, consent, honeypot and optional lead fields', () => {
  assert.equal(leadInput(input()).budget,'');
  assert.equal(leadInput({...input(),service:'assistant'}).service,'assistant');
  assert.equal(leadInput({...input(),contact:'+992 94 266 65 55'}).service,'site');
  for (const value of [{consent:false},{website:'spam'},{service:'toString'},{contact:'abc'}]) {
    assert.throws(() => leadInput({...input(),...value}),{status:400});
  }
});
test('rate limit is atomic for concurrent hits', async t => {
  const env = envWithDb(database(t)), context = {env,request:request({})};
  const result = await Promise.allSettled(Array.from({length:8},()=>limit(context,'chat',4,100)));
  assert.equal(result.filter(item=>item.status==='fulfilled').length,4);
  assert.ok(result.filter(item=>item.status==='rejected').every(item=>item.reason.status===429));
});
test('uses bounded AI output when available and explicit FAQ when unavailable', async t => {
  const body = chatMessage('How much is a landing page?');
  const offline = await chat({env:{},request:request(body)});
  assert.equal((await offline.json()).mode,'faq');
  const env = envWithDb(database(t));
  env.AI = {run:async (model, config) => {
    assert.equal(model,'@cf/qwen/qwen3.8-27b');
    assert.match(config.messages[0].content,/Only the first conversation is free.*agreed deposit/);
    assert.match(config.messages[0].content,/Telegram-бота — от 1 000 TJS/);
    assert.match(config.messages[0].content,/AI-ассистента — от 1 500 TJS/);
    assert.equal(config.messages[1].role,'user');
    assert.equal(config.store,false);
    return {choices:[{message:{content:'For a quote, tell us about your project.'}}]};
  }};
  const payload = await (await chat({env,request:request(body)})).json();
  assert.equal(payload.mode,'ai');
  assert.equal(payload.lang,'en');
  env.AI.run = async () => { throw Error('quota'); };
  assert.equal((await (await chat({env,request:request(body)})).json()).mode,'faq');
});
test('returns the advertised bot and assistant prices without redirecting web development questions', async () => {
  const cases = [
    ['Сколько стоит Telegram-бот?', 'bot', /1 000 TJS/],
    ['Нархи ёвари зеҳни сунъӣ чанд аст?', 'assistant', /1 500 TJS/],
    ['How much is an AI assistant?', 'assistant', /1,500 TJS/],
    ['Сколько стоит разработка сайта?', 'price', /800 TJS/]
  ];
  for (const [question, topic, price] of cases) {
    const response = await chat({env:{},request:request(chatMessage(question))});
    const payload = await response.json();
    assert.equal(payload.topic,topic);
    assert.match(payload.text,price);
  }
});
test('answers project terms consistently in all languages without model guesses', async t => {
  let modelCalls = 0;
  const env = {...envWithDb(database(t)), AI:{run:() => { modelCalls++; }}};
  const cases = [
    ['ru','Можно бесплатное демо за 24–48 часов?',/первый разговор бесплатный.*предоплат/i],
    ['tg','Пешпардохт лозим аст?',/суҳбати аввал ройгон.*пешпардохт/i],
    ['en','When do I pay the deposit?',/first conversation is free.*deposit/i]
  ];
  for (const [lang, question, expected] of cases) {
    const payload = await (await chat({env,request:request(chatMessage(question))})).json();
    assert.equal(payload.mode,'faq');
    assert.equal(payload.lang,lang);
    assert.equal(payload.topic,'terms');
    assert.match(payload.text,expected);
    assert.doesNotMatch(payload.text,/24|48|demo|демо/i);
  }
  assert.equal(modelCalls,0);
});
test('rejects spam challenge and saves once with stable request ID', async t => {
  const DB = database(t), tasks = [];
  const env = {...envWithDb(DB),TURNSTILE_SITE_KEY:'public-key',TURNSTILE_SECRET:'private-key'};
  let verify = 0;
  t.mock.method(globalThis,'fetch',async (_url,{body}) => {
    verify++;
    const {response} = JSON.parse(body);
    return Response.json({success:response==='test-token',hostname:'somondigital.com',action:'somon_lead'});
  });
  const send = body => createLead({env,request:request(body),waitUntil:promise=>tasks.push(promise)});
  const data = input();
  assert.equal((await send({...data,challenge:'invalid'})).status,400);
  const created = await send(data);
  assert.equal(created.status,201);
  const {id} = await created.json();
  assert.equal((await (await send(data)).json()).id,id);
  assert.equal(verify,2);
  await Promise.all(tasks);
  assert.equal(DB.sql.prepare('SELECT COUNT(*) AS n FROM consult_leads').get().n,1);
});
test('Telegram retries explicit rate limits, sends without markup, and claims once', async t => {
  const DB = database(t), now = nowSeconds(), id = crypto.randomUUID();
  DB.sql.prepare('INSERT INTO consult_leads (id,request_key,created_at,consent_at,name,contact,service,description) VALUES (?,?,?,?,?,?,?,?)')
    .run(id,id,now,now,'Demo','@example_tj','site','<b>Text stays plain</b>');
  const env = {...envWithDb(DB),TELEGRAM_BOT_TOKEN:'test',TELEGRAM_CHAT_ID:'100'};
  let sends = 0;
  t.mock.method(globalThis,'fetch',async (_url,{body}) => {
    sends++;
    assert.equal(JSON.parse(body).parse_mode,undefined);
    assert.match(JSON.parse(body).text,/<b>Text stays plain<\/b>/);
    if (sends === 1) return Response.json({ok:false,parameters:{retry_after:120}},{status:429});
    return Response.json({ok:true,result:{message_id:12}});
  });
  const state = () => DB.sql.prepare('SELECT notification,next_attempt,telegram_message_id FROM consult_leads WHERE id=?').get(id);
  await Promise.all([notify(env,id),notify(env,id)]);
  assert.equal(sends,1);
  assert.equal(state().notification,'pending');
  assert.ok(state().next_attempt >= now+120);
  DB.sql.prepare('UPDATE consult_leads SET next_attempt=0 WHERE id=?').run(id);
  await Promise.all([notify(env,id),notify(env,id)]);
  assert.equal(sends,2);
  assert.equal(state().notification,'sent');
  assert.equal(state().telegram_message_id,12);
});
test('uncertain notification is not automatically resent and old records expire', async t => {
  const DB = database(t), now = nowSeconds();
  const insert = DB.sql.prepare('INSERT INTO consult_leads (id,request_key,created_at,consent_at,name,contact,service,description) VALUES (?,?,?,?,?,?,?,?)');
  insert.run('old','old',now-91*DAY,now-91*DAY,'Demo','@example_tj','site','expired');
  insert.run('new','new',now,now,'Demo','@example_tj','site','current');
  const env = {...envWithDb(DB),TELEGRAM_BOT_TOKEN:'test',TELEGRAM_CHAT_ID:'100'};
  let sends = 0;
  t.mock.method(globalThis,'fetch',async () => { sends++; throw Error('timeout'); });
  await notify(env,'new');
  await queue.scheduled({},env);
  assert.equal(sends,1);
  const rows = DB.sql.prepare('SELECT id,notification FROM consult_leads').all();
  assert.equal(rows.length,1);
  assert.equal(rows[0].notification,'uncertain');
});
