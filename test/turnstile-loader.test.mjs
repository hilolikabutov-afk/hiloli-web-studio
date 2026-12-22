import assert from 'node:assert/strict';
import test from 'node:test';
import {loadTurnstile} from '../chat/lead.mjs';

test('loads Turnstile once and resolves through its documented onload callback', async t => {
  const window = {};
  const scripts = [];
  globalThis.window = window;
  globalThis.document = {
    createElement: () => ({}),
    head: {append: script => scripts.push(script)}
  };
  t.after(() => {
    delete globalThis.window;
    delete globalThis.document;
  });

  const first = loadTurnstile();
  assert.equal(loadTurnstile(), first);
  assert.equal(scripts.length, 1);
  const url = new URL(scripts[0].src);
  assert.equal(url.searchParams.get('render'), 'explicit');
  const callback = url.searchParams.get('onload');
  window.turnstile = {render() {}};
  window[callback]();
  assert.equal(await first, window.turnstile);
  assert.equal(typeof window[callback], 'undefined');
});
