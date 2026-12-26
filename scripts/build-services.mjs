import {mkdir, writeFile} from 'node:fs/promises';
import {dirname, join} from 'node:path';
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
const pathFor = (slug, lang) => `${lang === 'ru' ? '' : `/${lang}`}/services/${slug}/`;
const escape = value => value.replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));

function servicePage(slug, service, lang) {
  const copy = locales[lang];
  const [heading, description, section, first, second] = service[lang];
  const url = origin + pathFor(slug, lang);
  const title = `${heading} | Somon Digital`;
  const alternates = languages.map(locale =>
    `<link rel="alternate" hreflang="${locale}" href="${origin + pathFor(slug, locale)}">`).join('\n  ');
  const languageLinks = languages.map(locale =>
    `<a href="${pathFor(slug, locale)}" lang="${locale}" hreflang="${locale}"${lang === locale ? ' aria-current="page"' : ''}>${locale === 'tg' ? 'TJ' : locale.toUpperCase()}</a>`).join('');
  const related = Object.entries(services).filter(([other]) => other !== slug).map(([other, data]) =>
    `<a class="service-link" href="${pathFor(other, lang)}">${escape(data[lang][0])}</a>`).join('\n        ');
  const message = encodeURIComponent(`${copy.message}: ${heading}`);
  const schema = {'@context':'https://schema.org', '@graph':[
    {'@type':'WebPage','@id':url + '#webpage',url,name:heading,description,inLanguage:lang,isPartOf:{'@id':site},mainEntity:{'@id':url + '#service'},breadcrumb:{'@id':url + '#breadcrumb'}},
    {'@type':'Service','@id':url + '#service',name:heading,description,url,provider:{'@id':organisation},areaServed:['Tajikistan','Worldwide']},
    {'@type':'BreadcrumbList','@id':url + '#breadcrumb',itemListElement:[
      {'@type':'ListItem',position:1,name:copy.home,item:origin + '/'},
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
  ${alternates}
  <link rel="alternate" hreflang="x-default" href="${origin + pathFor(slug, 'ru')}">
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
  <script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>
  <script>try { const theme = localStorage.getItem('somon-theme'); if (theme === 'light' || (theme === 'auto' && matchMedia('(prefers-color-scheme: light)').matches)) document.documentElement.dataset.theme = 'light'; } catch {}</script>
</head>
<body>
  <a class="skip" href="#main">${copy.skip}</a>
  <header><div class="wrap bar"><a class="brand service-brand" href="/"><img src="/assets/favicon.svg" width="32" height="32" alt="">Somon Digital</a>
    <div class="service-languages" role="group" aria-label="${copy.languages}">${languageLinks}</div>
  </div></header>
  <main class="wrap block service-document" id="main">
    <a class="textlink" href="/">← ${copy.back}</a>
    <h1>${escape(heading)}</h1>
    <p>${escape(description)}</p>
    <div class="actions"><a class="btn hot" href="https://wa.me/992942666555?text=${message}" target="_blank" rel="noopener">${copy.contact} · WhatsApp</a>
      <a class="btn ghost" href="https://t.me/+992942666555?text=${message}" target="_blank" rel="noopener">Telegram</a></div>
    <section class="panel service-info">
      <h2>${escape(section)}</h2>
      <p>${escape(first)}</p>
      <p>${escape(second)}</p>
      ${slug === 'website-maintenance' ? '<a class="textlink" href="/#care">SOMON CARE →</a>' : ''}
    </section>
    ${service.image ? `<figure class="service-example">
      <img src="/assets/${service.image}" alt="${copy.example}: ${escape(service.example)}" loading="lazy" decoding="async">
      <figcaption>${copy.example} · ${escape(service.example)} · <a class="textlink" href="/#work">${copy.portfolio} →</a></figcaption>
    </figure>` : ''}
    <section class="service-related">
      <h2>${copy.links}</h2>
      <div class="service-list">
        ${related}
      </div>
    </section>
  </main>
  <footer class="wrap"><a class="brand" href="/">Somon Digital</a><span>© Somon Digital</span></footer>
</body>
</html>
`;
}

export function serviceFiles() {
  const files = new Map();
  const urls = [origin + '/'];
  for (const [slug, service] of Object.entries(services)) {
    for (const lang of languages) {
      const path = pathFor(slug, lang);
      files.set(path.slice(1) + 'index.html', servicePage(slug, service, lang));
      urls.push(origin + path);
    }
  }
  const entries = urls.map(url => `  <url><loc>${escape(url)}</loc></url>`).join('\n');
  files.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`);
  return files;
}

export async function buildServices(output) {
  for (const [relative, contents] of serviceFiles()) {
    const file = join(output, relative);
    await mkdir(dirname(file), {recursive:true});
    await writeFile(file, contents);
  }
}
