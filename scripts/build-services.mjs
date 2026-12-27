import {readFileSync} from 'node:fs';
import {mkdir, writeFile} from 'node:fs/promises';
import {dirname, join} from 'node:path';
import {homeContent, wa} from '../home-content.mjs';
import {services} from './service-content.mjs';

const origin = 'https://somondigital.com';
const logo = `${origin}/assets/favicon.png`;
const organisation = `${origin}/#organization`;
const site = `${origin}/#website`;
const locales = {
  ru: {locale:'ru_RU', home:'Главная', back:'На главную', links:'Другие услуги', contact:'Обсудить проект', skip:'К содержанию', portfolio:'Посмотреть портфолио', example:'Проект из портфолио', languages:'Язык страницы', message:'Здравствуйте! Хочу обсудить услугу'},
  tg: {locale:'tg_TJ', home:'Асосӣ', back:'Ба саҳифаи асосӣ', links:'Дигар хизматҳо', contact:'Муҳокимаи лоиҳа', skip:'Ба муҳтаво', portfolio:'Дидани портфолио', example:'Лоиҳа аз портфолио', languages:'Забони саҳифа', message:'Салом! Мехоҳам хизматро муҳокима кунам'},
  en: {locale:'en_GB', home:'Home', back:'Back to homepage', links:'Related services', contact:'Discuss a project', skip:'Skip to content', portfolio:'View portfolio', example:'Project from our portfolio', languages:'Page language', message:'Hello! I’d like to discuss this service'}
};
const languages = Object.keys(locales);
const homePaths = {ru:'/', tg:'/tj/', en:'/en/'};
const hreflangs = {ru:'ru', tg:'tg-TJ', en:'en'};
const pathFor = (slug, lang) => `${homePaths[lang]}services/${slug}/`;
const escape = value => value.replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
const json = value => JSON.stringify(value).replace(/</g, '\\u003c');

function alternates(path) {
  return [...languages.map(lang => `<link rel="alternate" hreflang="${hreflangs[lang]}" href="${origin + path(lang)}">`),
    `<link rel="alternate" hreflang="x-default" href="${origin + path('ru')}">`].join('\n  ');
}

const homeSeo = {
  ru: ['Создание сайтов в Душанбе | Веб-студия Somon Digital',
    'Веб-студия в Душанбе. Создаём лендинги, корпоративные сайты и интернет-магазины от 800 TJS. Обслуживаем сайты и разрабатываем Telegram-ботов для бизнеса в Таджикистане и за рубежом.'],
  tg: ['Сохтани сомона дар Душанбе | Somon Digital',
    'Веб-студия дар Душанбе. Саҳифаҳои фурӯш, сомонаҳои ширкат ва мағозаҳои онлайн аз 800 TJS. Нигоҳдории сомона ва таҳияи ботҳои Telegram барои тиҷорат дар Тоҷикистон ва берун аз он.'],
  en: ['Web Design and Development in Dushanbe | Somon Digital',
    'Dushanbe web studio building landing pages, company websites and online stores from 800 TJS. We also develop Telegram bots and maintain websites for clients in Tajikistan and abroad.']
};
const homeTemplate = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

function homePage(lang) {
  const {tr, projectAlt, projectCards, pricing, quote, offers, care, trust} = homeContent(lang);
  const [title, description] = homeSeo[lang];
  const url = origin + homePaths[lang];
  const schema = JSON.parse(homeTemplate.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
  schema['@graph'].push({'@type':'WebPage', '@id':url + '#webpage', url, name:title, description,
    inLanguage:lang, isPartOf:{'@id':site}, about:{'@id':organisation}});
  const {filters, cards} = projectCards();
  const {packages, upgrades} = pricing();
  const {cards:careCards, table} = care();
  const {compare, people, questions} = trust();
  const {total, whatsapp, telegram} = quote();
  const slots = {filters, projects:cards, plans:packages, extras:upgrades, 'service-offers':offers(),
    'care-plans':careCards, 'care-table':table, compare, people, questions};

  return homeTemplate
    .replace('<html lang="ru"', `<html lang="${lang}"`)
    .replace(/<title>[^<]*<\/title>/, `<title>${escape(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]+/, '$1' + escape(description))
    .replace(/<link rel="canonical" href="[^"]+">/, `<link rel="canonical" href="${url}">\n    ${alternates(locale => homePaths[locale])}`)
    .replace(/(<meta property="og:(locale|title|description|url|image:alt)" content=")[^"]+/g, (_, start, key) =>
      start + escape({locale:locales[lang].locale, title, description, url, 'image:alt':'Somon Digital'}[key]))
    .replace(/(<meta property="og:locale" content="[^"]+">)/, (_, tag) =>
      [tag, ...languages.filter(locale => locale !== lang).map(locale =>
        `<meta property="og:locale:alternate" content="${locales[locale].locale}">`)].join('\n    '))
    .replace(/(<script type="application\/ld\+json">)[\s\S]*?(<\/script>)/, (_, start, end) => start + json(schema) + end)
    .replace(/(data-t="([^"]+)">)[^<]*/g, (_, start, key) => start + escape(tr(key)))
    .replace(/(<select id="lang"[^>]+>)([\s\S]*?)(<\/select>)/, (_, start, options, end) =>
      start + options.replace(`value="${homePaths[lang]}"`, `value="${homePaths[lang]}" selected`) + end)
    .replace('id="locale">RU', `id="locale">${lang === 'tg' ? 'TJ' : lang.toUpperCase()}`)
    .replace(/href="\/services\/([^/]+)\/"(?= data-service)/g, (_, slug) => `href="${pathFor(slug, lang)}"`)
    .replace(/<div ([^>]*\bid="([^"]+)"[^>]*)><\/div>/g, (tag, attrs, id) =>
      Object.hasOwn(slots, id) ? `<div ${attrs}>${slots[id]}</div>` : tag)
    .replace(/<noscript><a href="https:\/\/hiloli-sumka[^\n]+<\/noscript>/, '')
    .replace(/id="sum" aria-live="polite">[^<]*/, `id="sum" aria-live="polite">${total}`)
    .replace('id="quote" ', `id="quote" href="${whatsapp}" `)
    .replace('id="quoteTelegram" ', `id="quoteTelegram" href="${telegram}" `)
    .replace(/(id="demo" href="|id="socialWA" href="|class="quick" href=")[^"]+/g, '$1' + wa(tr('want')))
    .replace(/(id="prev" aria-label=")[^"]+/, '$1' + escape(tr('prev')))
    .replace(/(id="next" aria-label=")[^"]+/, '$1' + escape(tr('next')))
    .replace('aria-label="Приостановить слайдер"', `aria-label="${{ru:'Приостановить слайдер', tg:'Таваққуфи слайдер', en:'Pause slideshow'}[lang]}"`)
    .replace('aria-label="Проекты"', `aria-label="${escape(tr('work'))}"`)
    .replace('alt="Превью интернет-магазина сумок VELORA"', `alt="${escape(projectAlt({name:'VELORA'}))}"`)
    .replace(/(href|src)="assets\//g, '$1="/assets/');
}

function servicePage(slug, service, lang) {
  const copy = locales[lang];
  const [heading, description, section, first, second] = service[lang];
  const url = origin + pathFor(slug, lang);
  const home = homePaths[lang];
  const title = `${heading} | Somon Digital`;
  const languageLinks = languages.map(locale =>
    `<a href="${pathFor(slug, locale)}" lang="${locale}" hreflang="${hreflangs[locale]}"${lang === locale ? ' aria-current="page"' : ''}>${locale === 'tg' ? 'TJ' : locale.toUpperCase()}</a>`).join('');
  const related = Object.entries(services).filter(([other]) => other !== slug).map(([other, data]) =>
    `<a class="service-link" href="${pathFor(other, lang)}">${escape(data[lang][0])}</a>`).join('\n        ');
  const message = encodeURIComponent(`${copy.message}: ${heading}`);
  const schema = {'@context':'https://schema.org', '@graph':[
    {'@type':'WebPage','@id':url + '#webpage',url,name:heading,description,inLanguage:lang,isPartOf:{'@id':site},mainEntity:{'@id':url + '#service'},breadcrumb:{'@id':url + '#breadcrumb'}},
    {'@type':'Service','@id':url + '#service',name:heading,description,url,provider:{'@id':organisation},areaServed:['Tajikistan','Worldwide']},
    {'@type':'BreadcrumbList','@id':url + '#breadcrumb',itemListElement:[
      {'@type':'ListItem',position:1,name:copy.home,item:origin + home},
      {'@type':'ListItem',position:2,name:heading,item:url}
    ]}
  ]};

  return `<!doctype html>
<html lang="${lang}" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(description)}">
  <link rel="canonical" href="${url}">
  ${alternates(locale => pathFor(slug, locale))}
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Somon Digital">
  <meta property="og:locale" content="${copy.locale}">
  ${languages.filter(locale => locale !== lang).map(locale => `<meta property="og:locale:alternate" content="${locales[locale].locale}">`).join('\n  ')}
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${logo}">
  <meta property="og:image:width" content="512">
  <meta property="og:image:height" content="512">
  <meta property="og:image:alt" content="Somon Digital">
  <link rel="icon" type="image/png" sizes="512x512" href="/assets/favicon.png">
  <link rel="stylesheet" href="/style.css?v=seo1">
  <script type="application/ld+json">${json(schema)}</script>
  <script>try { const theme = localStorage.getItem('somon-theme'); if (theme === 'light' || (theme === 'auto' && matchMedia('(prefers-color-scheme: light)').matches)) document.documentElement.dataset.theme = 'light'; } catch {}</script>
</head>
<body>
  <a class="skip" href="#main">${copy.skip}</a>
  <header><div class="wrap bar"><a class="brand service-brand" href="${home}"><img src="/assets/favicon.svg" width="32" height="32" alt="">Somon Digital</a>
    <div class="service-languages" role="group" aria-label="${copy.languages}">${languageLinks}</div>
  </div></header>
  <main class="wrap block service-document" id="main">
    <a class="textlink" href="${home}">← ${copy.back}</a>
    <h1>${escape(heading)}</h1>
    <p>${escape(description)}</p>
    <div class="actions"><a class="btn hot" href="https://wa.me/992942666555?text=${message}" target="_blank" rel="noopener">${copy.contact} · WhatsApp</a>
      <a class="btn ghost" href="https://t.me/+992942666555?text=${message}" target="_blank" rel="noopener">Telegram</a></div>
    <section class="panel service-info">
      <h2>${escape(section)}</h2>
      <p>${escape(first)}</p>
      <p>${escape(second)}</p>
      ${slug === 'website-maintenance' ? `<a class="textlink" href="${home}#care">SOMON CARE →</a>` : ''}
    </section>
    ${service.image ? `<figure class="service-example">
      <img src="/assets/${service.image}" alt="${copy.example}: ${escape(service.example)}" loading="lazy" decoding="async">
      <figcaption>${copy.example} · ${escape(service.example)} · <a class="textlink" href="${home}#work">${copy.portfolio} →</a></figcaption>
    </figure>` : ''}
    <section class="service-related">
      <h2>${copy.links}</h2>
      <div class="service-list">
        ${related}
      </div>
    </section>
  </main>
  <footer class="wrap"><a class="brand" href="${home}">Somon Digital</a><span>© Somon Digital</span></footer>
</body>
</html>
`;
}

export function serviceFiles() {
  const files = new Map();
  const urls = [];
  for (const lang of languages) {
    const path = homePaths[lang];
    files.set(path.slice(1) + 'index.html', homePage(lang));
    urls.push(origin + path);
  }
  for (const [slug, service] of Object.entries(services)) {
    for (const lang of languages) {
      const path = pathFor(slug, lang);
      files.set(path.slice(1) + 'index.html', servicePage(slug, service, lang));
      urls.push(origin + path);
    }
  }
  const entries = urls.map(url => `  <url><loc>${escape(url)}</loc></url>`).join('\n');
  files.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`);
  const moved = [homePaths.tg, ...Object.keys(services).map(slug => pathFor(slug, 'tg'))];
  files.set('_redirects', moved.flatMap(path => {
    const old = '/tg' + path.slice('/tj'.length);
    return [old.slice(0, -1), old, old + 'index.html'].map(from => `${from} ${path} 301`);
  }).join('\n') + '\n');
  return files;
}

export async function buildServices(output) {
  for (const [relative, contents] of serviceFiles()) {
    const file = join(output, relative);
    await mkdir(dirname(file), {recursive:true});
    await writeFile(file, contents);
  }
}
