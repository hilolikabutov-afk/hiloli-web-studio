import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import test from 'node:test';
import {serviceFiles} from '../scripts/build-services.mjs';

const origin = 'https://somondigital.com';
const files = serviceFiles();
const page = path => files.get(path.slice(1) + 'index.html');
const urls = [...files.get('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(([,url]) => url);
const languages = {ru:'ru', 'tg-TJ':'tg', en:'en', 'x-default':'ru'};

test('all 21 pages have distinct metadata and a reciprocal language group', () => {
  assert.equal(urls.length, 21);
  assert.equal(new Set(urls).size, 21);
  assert.equal([...files.keys()].filter(path => path.endsWith('index.html')).length, 21);
  const titles = new Set();
  const descriptions = new Set();
  const headings = new Set();
  for (const url of urls) {
    const path = new URL(url).pathname;
    const lang = path.startsWith('/tj/') ? 'tg' : path.startsWith('/en/') ? 'en' : 'ru';
    const html = page(path);
    assert.ok(html, url);
    assert.ok(html.includes(`<html lang="${lang}"`), url);
    assert.ok(html.includes(`<link rel="canonical" href="${url}">`), url);
    const h1 = [...html.matchAll(/<h1>([\s\S]+?)<\/h1>/g)];
    assert.equal(h1.length, 1, url);
    headings.add(h1[0][1].replace(/<[^>]+>/g, ''));
    const title = html.match(/<title>([^<]+)<\/title>/)[1];
    const description = html.match(/<meta name="description" content="([^"]+)"/)[1];
    titles.add(title);
    descriptions.add(description);
    assert.ok(html.includes(`property="og:title" content="${title}"`), url);
    assert.ok(html.includes(`property="og:description" content="${description}"`), url);
    assert.ok(html.includes(`property="og:url" content="${url}"`), url);
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
    const webPage = schema['@graph'].find(node => node['@type'] === 'WebPage');
    assert.equal(webPage.url, url);
    assert.equal(webPage.inLanguage, lang);
    const alternate = Object.fromEntries([...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)]
      .map(([,code, href]) => [code, href]));
    assert.deepEqual(Object.keys(alternate), Object.keys(languages), url);
    assert.equal(alternate['x-default'], alternate.ru);
    for (const [code,href] of Object.entries(alternate)) {
      assert.ok(urls.includes(href), href);
      const other = page(new URL(href).pathname);
      assert.ok(other.includes(`<html lang="${languages[code]}"`), href);
      for (const [target,targetURL] of Object.entries(alternate)) {
        assert.ok(other.includes(`hreflang="${target}" href="${targetURL}"`), href);
      }
    }

    for (const [,link] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
      const {pathname,hash} = new URL(link, origin);
      assert.ok(!pathname.startsWith('/tg/'), link);
      if (pathname.endsWith('/')) {
        const target = page(pathname);
        assert.ok(target, link);
        if (hash) assert.ok(target.includes(`id="${hash.slice(1)}"`), link);
      } else {
        assert.ok(existsSync(new URL('..' + pathname, import.meta.url)), link);
      }
    }
  }
  assert.equal(titles.size, 21);
  assert.equal(descriptions.size, 21);
  assert.equal(headings.size, 21);
});

test('homepages include translated content, actual site links and safe form controls before JavaScript', () => {
  for (const [path, matches] of [
    ['/', ['Создаём сайты', 'Как мы работаем', 'Когда будет готов сайт?']],
    ['/tj/', ['Сомона месозем', 'Чӣ тавр кор мекунем', 'Сомона кай омода мешавад?']],
    ['/en/', ['We build websites', 'How we work', 'When will my website be ready?']]
  ]) {
    const html = page(path);
    for (const word of matches) assert.ok(html.includes(word), word);
    assert.equal([...html.matchAll(/class="project"/g)].length, 8);
    assert.equal([...html.matchAll(/name="plan"/g)].length, 3);
    assert.match(html, /<option value="[^"]+" selected>/);
    assert.ok(html.includes(`value="${path}" selected`));
    assert.match(html, /type="button" value="wa" disabled/);
    assert.match(html, /type="button" value="tg" disabled/);
    assert.match(html, /action="https:\/\/formspree\.io\/f\/xzegvnne" method="POST"/);
    assert.equal([...html.matchAll(/data-service=/g)].length, 6);
  }
});

test('old Tajik URLs permanently redirect directly to canonical pages outside Pages Functions', () => {
  const rules = files.get('_redirects').trim().split('\n').map(line => line.split(' '));
  const expected = urls.map(url => new URL(url).pathname).filter(path => path.startsWith('/tj/'));
  assert.equal(rules.length, 21);
  assert.equal(new Set(rules.map(([source]) => source)).size, 21);
  for (const path of expected) {
    const old = '/tg' + path.slice(3);
    for (const variant of [old.slice(0,-1), old, old + 'index.html']) {
      assert.deepEqual(rules.find(([source]) => source === variant), [variant, path, '301']);
    }
    assert.ok(page(path));
  }
  assert.deepEqual(JSON.parse(readFileSync(new URL('../_routes.json', import.meta.url), 'utf8')).include, ['/api/consult/*']);
  assert.match(readFileSync(new URL('../robots.txt', import.meta.url), 'utf8'), /Sitemap: https:\/\/somondigital\.com\/sitemap\.xml/);
  assert.match(readFileSync(new URL('../404.html', import.meta.url), 'utf8'), /content="noindex"/);
});
