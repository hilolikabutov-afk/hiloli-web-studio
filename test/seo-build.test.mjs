import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import test from 'node:test';
import {serviceFiles} from '../scripts/build-services.mjs';

test('sitemap, canonicals and reciprocal language links match the static service pages', () => {
  const origin = 'https://somondigital.com';
  const pages = serviceFiles();
  const urls = [...pages.get('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(([,url]) => url);
  assert.equal(urls.length, 19);
  assert.equal(new Set(urls).size, urls.length);
  const home = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const titles = new Set();
  const descriptions = new Set();
  for (const url of urls) {
    const path = new URL(url).pathname;
    const html = path === '/' ? home : pages.get(path.slice(1) + 'index.html');
    assert.ok(html, url);
    assert.ok(html.includes(`<link rel="canonical" href="${url}">`), url);
    assert.equal([...html.matchAll(/<h1[ >]/g)].length, 1, url);
    titles.add(html.match(/<title>([^<]+)<\/title>/)[1]);
    descriptions.add(html.match(/<meta name="description" content="([^"]+)"/)[1]);
    assert.ok(JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1])['@graph']);
    if (path.startsWith('/services/')) assert.ok(home.includes(`href="${path}"`), url);
    const alternates = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];
    if (path !== '/') assert.deepEqual(alternates.map(([,lang]) => lang), ['ru','tg','en','x-default']);
    for (const [,lang,alternate] of alternates) {
      const alternatePath = new URL(alternate).pathname;
      const other = pages.get(alternatePath.slice(1) + 'index.html');
      assert.ok(urls.includes(alternate) && other.includes(`href="${url}"`), url);
      assert.ok(other.includes(`<html lang="${lang === 'x-default' ? 'ru' : lang}"`), alternate);
    }
    for (const [,link] of html.matchAll(/(?:href|src)="(\/(?:assets\/|(?:ru\/|tg\/|en\/)?services\/)[^"]+)"/g)) {
      assert.ok(link.includes('/services/') ? pages.has(link.slice(1) + 'index.html') : existsSync(new URL('..' + link, import.meta.url)), link);
    }
  }
  assert.equal(titles.size, urls.length);
  assert.equal(descriptions.size, urls.length);
  assert.match(readFileSync(new URL('../robots.txt', import.meta.url), 'utf8'), /Sitemap: https:\/\/somondigital\.com\/sitemap\.xml/);
  assert.match(readFileSync(new URL('../404.html', import.meta.url), 'utf8'), /content="noindex"/);
});
