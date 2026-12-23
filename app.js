'use strict';

const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const languages = ['ru', 'tg', 'en'];
const themes = ['dark', 'light', 'auto'];
const localeCodes = {ru: 'ru-RU', tg: 'tg-TJ', en: 'en-GB'};
const systemDark = matchMedia('(prefers-color-scheme: dark)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const studio = {
  phone: '992942666555',
  photos: [],
  reviews: []
};

function preference(key, options) {
  try {
    const value = localStorage.getItem('somon-' + key);
    if (options.includes(value)) return value;
  } catch {}
  return options[0];
}
function save(key, value) {
  try { localStorage.setItem('somon-' + key, value); } catch {}
}

let lang = preference('lang', languages);
let theme = preference('theme', themes);
let slide = 0;
let filter = 0;
let plan = 0;
const extras = new Set();

const t = text => text.split('|')[languages.indexOf(lang)];
const copy = {
  skip:'К содержанию|Ба муҳтаво|Skip to content',
  work:'Проекты|Лоиҳаҳо|Projects',
  pricing:'Тарифы|Нархҳо|Pricing',
  about:'О нас|Дар бораи мо|About',
  contact:'Контакты|Тамос|Contact',
  dark:'Тёмная|Торик|Dark',
  light:'Светлая|Равшан|Light',
  auto:'Авто|Худкор|Auto',
  discuss:'Обсудить проект|Муҳокимаи лоиҳа|Discuss a project',
  kicker:'Независимая веб-студия • Душанбе|Веб-студияи мустақил • Душанбе|Independent web studio • Dushanbe',
  headline:'Сайты, которые|Сомона барои|Websites that',
  accent:'продают.|фурӯш.|sell.',
  intro:'Сначала делаем живое демо за 24–48 часов. Платите, только если результат вас устраивает.|Дар 24–48 соат намунаи кории сомонаро месозем. Танҳо агар натиҷа писанд ояд, пардохт мекунед.|Try a working demo in 24–48 hours. Pay only if you’re happy with the result.',
  demo:'Получить бесплатное демо|Гирифтани намунаи ройгон|Get a free demo',
  see:'Смотреть работы|Дидани корҳо|View our work',
  live:'живых проектов|лоиҳаи фаъол|live projects',
  price:'от 800 TJS|аз 800 TJS|From 800 TJS',
  start:'стоимость сайта|нархи сомона|starting price',
  prepay:'предоплаты за демо|пешпардохт барои намуна|upfront for the demo',
  languages:'языки общения|забони муошират|languages spoken',
  portfolio:'Портфолио|Портфолио|Portfolio',
  selected:'Избранные проекты|Лоиҳаҳои интихобӣ|Selected work',
  approach:'Наш подход|Равиши мо|Our approach',
  risk:'Как мы снижаем риски|Чӣ тавр хавфро кам мекунем|How we reduce risk',
  choose:'Сколько стоит сайт?|Сомона чанд пул аст?|How much does a website cost?',
  estimate:'Цены и сроки ориентировочные. Выберите пакет и дополнительные функции, чтобы получить расчёт.|Нарх ва муҳлатҳо тахминӣ ҳастанд. Барои ҳисоб баста ва имконоти иловагиро интихоб кунед.|Prices and timelines are estimates. Pick a package and optional features to see your total.',
  total:'Предварительная стоимость|Арзиши тахминӣ|Estimated total',
  quote:'Отправить расчёт в WhatsApp|Ирсоли ҳисоб ба WhatsApp|Send estimate via WhatsApp',
  quoteTg:'Отправить расчёт в Telegram|Ирсоли ҳисоб ба Telegram|Send estimate via Telegram',
  team:'Два разработчика из Душанбе|Ду барномасоз аз Душанбе|Two developers in Dushanbe',
  direct:'Работаем онлайн по всему миру. От первой идеи до запуска вы общаетесь напрямую с теми, кто делает сайт.|Бо муштариён дар саросари ҷаҳон онлайн кор мекунем. Аз идея то нашр бо созандагони сомона бевосита суҳбат мекунед.|We work remotely worldwide. From the first idea to launch, you talk directly to the people building your website.',
  reviews:'Отзывы|Назари муштариён|Client feedback',
  faq:'Вопросы и гарантии|Саволҳо ва кафолатҳо|Questions and guarantees',
  talk:'Обсудим ваш сайт?|Сомонаи шуморо муҳокима кунем?|Let’s talk about your website',
  brief:'Расскажите о бизнесе и о том, что должен уметь сайт. Подготовим живое демо за 24–48 часов.|Дар бораи тиҷорат ва вазифаҳои сомона нависед. Намунаи кориро дар 24–48 соат омода мекунем.|Tell us about your business and what your website should do. We’ll prepare a working demo in 24–48 hours.',
  name:'Ваше имя|Номи шумо|Your name',
  reply:'Телефон, почта или ник|Телефон, почта ё номи корбар|Phone, email or username',
  message:'О проекте|Дар бораи лоиҳа|Project details',
  send:'Оставить заявку|Ирсоли дархост|Send enquiry',
  notice:'Заявка отправляется через Formspree. В мессенджере подтвердите отправку сообщения.|Дархост тавассути Formspree фиристода мешавад. Дар паёмрасон ирсолро тасдиқ кунед.|Enquiries go through Formspree. If you choose a messenger, press send in the chat.',
  want:'Здравствуйте! Хочу получить бесплатное демо сайта для моего бизнеса.|Салом! Намунаи ройгони сомона барои тиҷоратам мехоҳам.|Hi! I’d like a free website demo for my business.',
  open:'Открыть живой сайт|Кушодани сомона|Open live site',
  similar:'Хочу так же|Ҳамин гуна мехоҳам|Get a similar site',
  prev:'Предыдущий проект|Лоиҳаи қаблӣ|Previous project',
  next:'Следующий проект|Лоиҳаи навбатӣ|Next project',
  pending:'Отправляем…|Дар ҳоли ирсол…|Sending…',
  sent:'Спасибо! Заявка отправлена.|Ташаккур! Дархост ирсол шуд.|Thanks! Your enquiry was sent.',
  error:'Не удалось отправить заявку. Попробуйте снова или напишите в мессенджере.|Дархост ирсол нашуд. Боз кӯшиш кунед ё дар паёмрасон нависед.|We couldn’t send your enquiry. Try again or use a messenger.'
};
const tr = key => t(copy[key]);
const wa = message => 'https://wa.me/' + studio.phone + '?text=' + encodeURIComponent(message);
const tg = message => 'https://t.me/+' + studio.phone + '?text=' + encodeURIComponent(message);

const niches = ['Все|Ҳама|All','Рестораны и кафе|Тарабхонаҳо ва қаҳвахонаҳо|Restaurants & cafés','Интернет-магазины|Мағозаҳои онлайн|Online stores','Медицина и бизнес|Тиб ва тиҷорат|Healthcare & business'];
const projects=[
 {name:'VELORA',host:'hiloli-sumka',img:'velora',color:'#ff4357'},
 {name:'FLOREA',host:'hiloli-florea',img:'florea',color:'#ef8db7'},
 {name:'AURUM JEWELS',host:'hiloli-uvelir',img:'aurum',color:'#e8b56d'},
 {name:'Шириниҳои Шафоат',host:'hiloli-fabric',img:'fabric',color:'#e58da5'},
 {name:'MERVE',host:'hiloli-resto',img:'merve',color:'#e7ac59'},
 {name:'DentaNur',host:'hiloli-denta-demo',img:'denta',extension:'png',color:'#65ceff'},
 {name:'Аромат Coffee',url:'https://coffee-luxe.netlify.app/',img:'coffee-luxe',color:'#b67f52'},
 {name:'SCISSORS',url:'https://barber-shoptj.netlify.app/',img:'barber',color:'#c7a44c'}];

const cases = [
  [2,'Показать характер коллекции сумок.|Сабки маҷмуаи сумкаҳоро нишон додан.|Show the character of the handbag collection.','Связали каждый цвет со своей стихией и вынесли коллекцию на первый экран.|Ҳар рангро бо як унсур пайваст карда, маҷмуаро дар экрани аввал нишон додем.|Paired each colour with an element and featured the collection on the first screen.','Оттенки можно сравнить до перехода к покупкам.|Рангҳоро пеш аз харид муқоиса кардан мумкин аст.|Shoppers can compare colours before browsing products.'],
  [2,'Упростить выбор букета.|Интихоби гулдастаро осон кардан.|Make it easier to choose a bouquet.','Добавили фотокаталог, избранное и корзину.|Феҳристи аксҳо, писандидаҳо ва сабадро илова кардем.|Added a photo catalogue, favourites and a basket.','Покупатель может сохранить варианты и вернуться к ним позже.|Харидор метавонад вариантҳоро нигоҳ дорад ва баъдтар ба онҳо баргардад.|Shoppers can save a shortlist and come back to it.'],
  [2,'Показать украшения в образе.|Ҷавоҳиротро ҳангоми пӯшидан нишон додан.|Show what the jewellery looks like when worn.','Совместили крупные портреты и ссылки на коллекции.|Аксҳои калонро бо пайвандҳо ба маҷмуаҳо якҷо кардем.|Paired close-up portraits with links to collections.','Проще оценить масштаб изделия и найти похожие модели.|Андозаи маснуотро дида, модели монандро ёфтан осон аст.|Visitors can judge scale and discover similar pieces.'],
  [3,'Представить продукцию семьям и оптовым покупателям.|Маҳсулотро ба оилаҳо ва харидорони яклухт муаррифӣ кардан.|Present the products to families and wholesale buyers.','Разделили сладости по категориям и добавили раздел для партнёров.|Шириниҳоро гурӯҳбандӣ карда, бахше барои шарикон илова кардем.|Grouped sweets by category and added a section for partners.','Семьи могут выбрать угощение, партнёры — обсудить поставки.|Оилаҳо метавонанд ширинӣ интихоб кунанд ва шарикон таҳвилро баррасӣ кунанд.|Families can choose treats and partners can discuss supply.'],
  [1,'Передать атмосферу ресторана до визита.|Фазои тарабхонаро пеш аз ташриф нишон додан.|Give guests a feel for the restaurant before they visit.','Объединили презентацию кухни и меню на одной странице.|Муаррифии таомҳо ва менюро дар як саҳифа ҷой додем.|Brought the story of the cuisine and the menu onto one page.','Гости могут заранее решить, что попробовать.|Меҳмонон метавонанд пешакӣ таом интихоб кунанд.|Guests can plan what to try before arriving.'],
  [3,'Упростить первый контакт со стоматологией.|Тамосро бо дармонгоҳи дандон осон кардан.|Make it easy to contact a dental clinic.','Собрали блок услуг и вынесли кнопку записи на первый экран.|Хизматҳоро ҷамъ карда, тугмаи сабти қабулро дар экрани аввал гузоштем.|Grouped services and put the booking button on the first screen.','Пациенту сразу видно, как записаться и куда позвонить.|Бемор зуд мебинад, ки чӣ тавр ба қабул сабт шавад ё занг занад.|Patients quickly find the booking option and phone number.'],
  [1,'Передать атмосферу кофейни и помочь гостям спланировать визит.|Фазои қаҳвахонаро нишон додан ва ба меҳмонон дар нақшаи ташриф кумак кардан.|Show the café’s atmosphere and help guests plan a visit.','Добавили меню с категориями, галерею интерьера и кнопку бронирования столика.|Меню бо гурӯҳҳо, аксҳои дохили қаҳвахона ва тугмаи фармоиши мизро илова кардем.|Added a menu with categories, an interior gallery and a table reservation button.','С телефона можно посмотреть меню, оценить интерьер и перейти к бронированию.|Аз телефон меню ва дохили қаҳвахонаро дида, ба фармоиши миз гузаштан мумкин аст.|Guests can browse the menu, see the interior and start a reservation on their phone.'],
  [3,'Представить барбершоп и упростить запись на стрижку.|Барбершопро муаррифӣ карда, сабти навбатро осон кардан.|Showcase the barbershop and make it easy to book a haircut.','Собрали услуги и цены, мастеров и галерею работ. Кнопку записи вынесли на первый экран.|Хизматҳо, нархҳо, устоҳо ва намунаи корҳоро ҷамъ кардем. Тугмаи сабт дар экрани аввал ҷойгир аст.|Brought together services, pricing, barbers and a gallery, with a booking button on the first screen.','Гость может сравнить услуги, посмотреть работы мастеров и перейти к записи с телефона.|Меҳмон метавонад хизматҳоро муқоиса кунад, кори устоҳоро бинад ва аз телефон ба сабти навбат гузарад.|Visitors can compare services, browse the barbers’ work and start booking from their phone.']
];

const projectURL = project => project.url ?? 'https://' + project.host + '.netlify.app/';
const desktopImage = project => 'assets/' + project.img + (project.img === 'denta' ? '.png' : '.webp');

const showcaseColors = {
  velora: ['#c7a1ff', '#97b5ff'],
  florea: ['#80eac3', '#ffabce'],
  aurum: ['#f8cf7f', '#ffe4b0'],
  fabric: ['#ffb696', '#ffefc5'],
  merve: ['#ff8ba7', '#ffa698'],
  denta: ['#85ebfb', '#99baff'],
  'coffee-luxe': ['#e9b37d', '#fbe0a9'],
  barber: ['#e9bf59', '#e9d9aa']
};
const hero = $('#home');
const slideScreen = $('.screen-view');
const stepGroup = $('.showcase-steps');
const play = $('#showcasePlay');
let paused = reduced.matches;
let visible = true;
let progress;
let requested = 0;
let requestId = 0;
const sceneLayers = [$('.hero-light'), $('.demo-light')].map(parent =>
  projects.map(project => {
    const layer = document.createElement('i');
    const [key, fill] = showcaseColors[project.img];
    layer.style.setProperty('--scene-key', key);
    layer.style.setProperty('--scene-fill', fill);
    parent.append(layer);
    return layer;
  })
);
const steps = projects.map((project, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', project.name);
  button.style.setProperty('--scene-key', showcaseColors[project.img][0]);
  button.innerHTML = '<span class="showcase-segment" aria-hidden="true"><i></i></span>';
  button.addEventListener('click', () => displaySlide(index));
  stepGroup.append(button);
  return button;
});

function syncShowcase() {
  const playing = visible && !document.hidden && !paused;
  if (progress && progress.playState !== 'finished') {
    if (playing) progress.play();
    else progress.pause();
  }
  hero.classList.toggle('showcase-idle', !playing);
  play.firstElementChild.textContent = paused ? '▶' : 'Ⅱ';
  play.setAttribute('aria-label', paused
    ? t('Запустить слайдер|Оғози слайдер|Play slideshow')
    : t('Приостановить слайдер|Таваққуфи слайдер|Pause slideshow'));
}

function startProgress() {
  progress?.cancel();
  progress = steps[slide].querySelector('i').animate(
    [{transform:'scaleX(0)'}, {transform:'scaleX(1)'}],
    {duration:5000, easing:'linear', fill:'forwards'}
  );
  progress.onfinish = () => displaySlide(slide + 1);
  syncShowcase();
}

function updateSlide() {
  const project = projects[slide];
  $('#screen').href = projectURL(project);
  $('#current').textContent = project.name;
  $('#number').textContent = String(slide + 1).padStart(2, '0');
  $('#projectTotal').textContent = String(projects.length).padStart(2, '0');
  $('#projectCount').textContent = projects.length + '+';
  sceneLayers.forEach(layers => layers.forEach((layer, index) => {
    layer.classList.toggle('is-active', index === slide);
  }));
  steps.forEach((button, index) => {
    button.setAttribute('aria-current', String(index === slide));
  });
  startProgress();
}

async function displaySlide(index) {
  const id = ++requestId;
  requested = (index + projects.length) % projects.length;
  if (requested === slide) {
    startProgress();
    return;
  }
  progress?.cancel();
  progress = undefined;
  const project = projects[requested];
  const image = new Image();
  image.src = desktopImage(project);
  image.alt = project.name;
  try {
    await image.decode();
  } catch {
    if (id === requestId) {
      requested = slide;
      startProgress();
    }
    return;
  }
  if (id !== requestId) return;
  const previous = slideScreen.lastElementChild;
  slideScreen.replaceChildren(previous, image);
  previous.alt = '';
  if (reduced.matches) previous.remove();
  else image.animate([{opacity:0}, {opacity:1}], {duration:900, easing:'ease'}).onfinish = () => previous.remove();
  slide = requested;
  updateSlide();
}

function showProjects() {
  $('#filters').innerHTML = niches.map((label, index) =>
    '<button type="button" data-filter="' + index + '" aria-pressed="' + (filter === index) + '">' + t(label) + '</button>'
  ).join('');
  const labels = ['Задача|Вазифа|Goal', 'Что сделали|Чӣ кардем|Our approach', 'Польза|Фоида|Value'];
  $('#projects').innerHTML = projects.map((project, index) => {
    const [category, ...details] = cases[index];
    if (filter && filter !== category) return '';
    const example = t('Здравствуйте! Хочу сайт в стиле проекта|Салом! Бо сабки ин лоиҳа сомона мехоҳам|Hi! I’d like a website inspired by') + ' ' + project.name + '.';
    const url = projectURL(project);
    return '<article class="project"><a class="preview" href="' + url + '" target="_blank" rel="noopener" style="--tint:' + project.color + '">' +
      '<img class="desktop" loading="lazy" decoding="async" src="' + desktopImage(project) + '" alt="' + project.name + '">' +
      '<img class="mobile" loading="lazy" decoding="async" src="assets/' + project.img + '-mobile.webp" alt="">' +
      '</a><section><small>' + t('Концепт|Намуна|Concept') + ' · ' + t(niches[category]) + '</small><h3>' + project.name + '</h3>' +
      '<details class="project-details"><summary>' + t('Подробнее|Муфассал|Details') + '</summary><dl>' +
      details.map((detail, i) => '<dt>' + t(labels[i]) + '</dt><dd>' + t(detail) + '</dd>').join('') +
      '</dl></details><div class="actions"><a class="btn ghost" href="' + url + '" target="_blank" rel="noopener">' + tr('open') +
      '</a><a class="textlink" href="' + wa(example) + '" target="_blank" rel="noopener">' + tr('similar') + ' →</a></div></section></article>';
  }).join('');
}
const plans = [
  [800,'Быстрый старт|Оғози зуд|Quick start','QR-меню или лендинг|QR-меню ё саҳифаи муаррифӣ|QR menu or landing page','Адаптация под телефон|Мутобиқ ба телефон|Mobile layout','Ориентир: 3–5 дней|Тахминан 3–5 рӯз|Typically 3–5 days'],
  [1500,'Бизнес|Тиҷорат|Business','Страницы услуг и о компании|Саҳифаҳои хизматрасонӣ ва ширкат|Service and company pages','Форма заявки и адаптив|Шакли дархост ва тарҳи мутобиқ|Enquiry form and responsive layout','Ориентир: 5–10 дней|Тахминан 5–10 рӯз|Typically 5–10 days'],
  [2500,'E-commerce|Мағозаи онлайн|E-commerce','Каталог и карточки товаров|Феҳрист ва саҳифаҳои мол|Catalogue and product pages','Корзина и оформление заказа|Сабад ва сабти фармоиш|Basket and order flow','Ориентир: 10–15 дней|Тахминан 10–15 рӯз|Typically 10–15 days']
];
const options = [
  [350,'Дополнительный язык|Забони иловагӣ|Additional language'],
  [500,'Расширенные анимации|Аниматсияи пешрафта|Advanced animations']
];
function list(items) {
  return '<ul>' + items.map(item => '<li>' + t(item) + '</li>').join('') + '</ul>';
}
function money(amount) {
  return new Intl.NumberFormat(localeCodes[lang]).format(amount) + ' TJS';
}
function showPricing() {
  $('#plans').innerHTML = plans.map(([price, title, ...items], index) =>
    '<label class="plan"><input type="radio" name="plan" value="' + index + '"' + (index === plan ? ' checked' : '') +
    '><b>' + t(title) + '</b><strong>' + t('от|аз|From') + ' ' + money(price) + '</strong>' + list(items) + '</label>'
  ).join('');
  $('#extras').innerHTML = options.map(([price, title], index) =>
    '<label><input type="checkbox" value="' + index + '"' + (extras.has(index) ? ' checked' : '') +
    '>' + t(title) + '<b>+' + money(price) + '</b></label>'
  ).join('');
  updateQuote();
}
function updateQuote() {
  const [base, title] = plans[plan];
  const selected = options.filter((_, index) => extras.has(index));
  const amount = base + selected.reduce((sum, [price]) => sum + price, 0);
  $('#sum').textContent = money(amount);
  const message = [
    t('Здравствуйте! Хочу обсудить расчёт для сайта.|Салом! Мехоҳам ҳисобро барои сомона муҳокима кунам.|Hello! I’d like to discuss a website estimate.'),
    t('Пакет|Баста|Package') + ': ' + t(title) + ' · ' + money(base),
    ...selected.map(([price, label]) => t(label) + ' · +' + money(price)),
    tr('total') + ': ' + money(amount)
  ].join('\n');
  $('#quote').href = wa(message);
  $('#quoteTelegram').href = tg(message);
}

const comparison = [
  ['Обычная студия или фрилансер|Студия ё фрилансер|Typical studio or freelancer',
   'Может потребоваться предоплата, например 50%|Шояд пешпардохт, масалан 50%, талаб шавад|May ask for a deposit, such as 50%',
   'На старте часто доступны только макеты|Дар аввал аксар вақт танҳо макет дастрас аст|May show mockups at the start',
   'Сроки и доплаты за правки зависят от исполнителя|Муҳлат ва ҳаққи ислоҳот аз иҷрокунанда вобаста аст|Timelines and revision fees depend on the provider'],
  ['Somon Digital|Somon Digital|Somon Digital',
   'Живое демо за 24–48 часов без предоплаты|Намунаи корӣ дар 24–48 соат бе пешпардохт|Working demo in 24–48 hours with no deposit',
   'Смета с составом работ до оплаты|Ҳисоб бо рӯйхати корҳо пеш аз пардохт|Itemised estimate before payment',
   'Срок запуска и поддержка согласуются заранее|Муҳлати нашр ва дастгириро пешакӣ мувофиқа мекунем|Launch date and support agreed upfront']
];
const team = [
  ['D/M','Дизайн и анимация|Дизайн ва аниматсия|Design & motion','Визуальная концепция, интерфейс и анимация сайта.|Консепсияи визуалӣ, интерфейс ва аниматсияи сомона.|Visual direction, interface design and motion.'],
  ['A/C','Архитектура и код|Меъморӣ ва код|Architecture & code','Адаптивная вёрстка, формы, интеграции и запуск.|Тарҳи мутобиқ, шаклҳо, ҳамгироӣ ва нашр.|Responsive development, forms, integrations and launch.']
];
const faq = [
  ['Когда будет готов сайт?|Сомона кай омода мешавад?|When will my website be ready?','Первое рабочее демо готовим за 24–48 часов. Срок запуска зависит от объёма проекта и готовности материалов.|Намунаи аввалро дар 24–48 соат омода мекунем. Муҳлати нашр аз ҳаҷми кор ва мавод вобаста аст.|The first working demo takes 24–48 hours. Launch depends on the scope and how ready your materials are.'],
  ['Сколько правок входит?|Чанд даври ислоҳот дохил аст?|How many revisions are included?','Количество раундов и объём правок фиксируем в смете до старта платного этапа.|Шумора ва ҳаҷми ислоҳотро пеш аз марҳилаи пулакӣ дар ҳисоб сабт мекунем.|We agree the number and scope of revision rounds before paid work begins.'],
  ['Кто готовит тексты и фото?|Матн ва аксҳоро кӣ омода мекунад?|Who prepares copy and photos?','Можем использовать ваши материалы или отдельно согласовать помощь с контентом.|Маводи шуморо истифода мебарем ё кумак бо муҳтаворо алоҳида мувофиқа мекунем.|We can use your materials or agree on content support separately.'],
  ['Что с доменом и хостингом?|Домен ва хостинг чӣ гунаанд?|What about the domain and hosting?','Поможем подобрать и подключить. Расходы на домен, хостинг и сторонние сервисы согласуем отдельно.|Дар интихоб ва пайвасткунӣ кумак мекунем. Хароҷоти домен, хостинг ва хизматҳои дигарро алоҳида мувофиқа мекунем.|We help you choose and connect them. Domain, hosting and third-party costs are agreed separately.'],
  ['Кому достанутся код и доступы?|Код ва дастрасӣ ба кӣ дода мешаванд?|Who gets the code and access?','Передачу исходников, доступов и прав оговариваем в смете до оплаты. Условия сторонних сервисов и материалов действуют отдельно.|Супоридани код, дастрасӣ ва ҳуқуқҳоро пеш аз пардохт мувофиқа мекунем. Шартҳои хизматҳо ва маводи беруна алоҳида амал мекунанд.|We agree on source code, access and rights before payment. Third-party terms apply separately.'],
  ['Когда нужно платить?|Кай бояд пардохт кунам?|When do I pay?','За демо предоплаты нет. Если вам подходит результат, согласуем итоговый объём, стоимость и порядок оплаты.|Барои намуна пешпардохт нест. Агар натиҷа писанд ояд, ҳаҷм, нарх ва тартиби пардохтро мувофиқа мекунем.|There’s no deposit for the demo. If you’re happy with it, we agree on scope, price and payment terms.']
];
function showTrust() {
  $('#compare').innerHTML = comparison.map(([title, ...items]) =>
    '<article class="panel"><h3>' + t(title) + '</h3>' + list(items) + '</article>'
  ).join('');
  $('#people').innerHTML = team.map(([initials, title, desc], index) => {
    const photo = studio.photos[index];
    const avatar = photo ? '<img src="' + photo + '" alt="">' : '<div class="portrait" aria-hidden="true">' + initials + '</div>';
    return '<article class="panel role">' + avatar + '<div><h3>' + t(title) + '</h3><p>' + t(desc) + '</p></div></article>';
  }).join('');
  const messages = $('#messages');
  messages.replaceChildren();
  if (studio.reviews.length) {
    for (const review of studio.reviews) {
      const card = document.createElement('article');
      card.className = 'panel';
      const author = document.createElement('h3');
      author.textContent = review.author;
      card.append(author);
      if (review.image) {
        const image = document.createElement('img');
        image.src = review.image;
        image.alt = review.text || tr('reviews');
        image.loading = 'lazy';
        card.append(image);
      } else {
        const quote = document.createElement('p');
        quote.textContent = review.text;
        card.append(quote);
      }
      messages.append(card);
    }
  } else {
    messages.innerHTML = '<p>' + t('Отзывы пока не опубликованы. Работу студии можно оценить по живым сайтам.|Назари муштариён ҳоло нашр нашудааст. Корҳои студияро дар сомонаҳои фаъол бубинед.|Client reviews haven’t been published yet. Explore the live sites to see our work.') +
      '</p><a class="textlink" href="#work">' + tr('see') + ' →</a>';
  }
  const opened = all('#questions details').map(item => item.open);
  $('#questions').innerHTML = faq.map(([question, answer], index) =>
    '<details' + (opened[index] ? ' open' : '') + '><summary>' + t(question) + '</summary><p>' + t(answer) + '</p></details>'
  ).join('');
}

function applyTheme() {
  const effective = theme === 'auto' ? (systemDark.matches ? 'dark' : 'light') : theme;
  document.documentElement.dataset.theme = effective;
  $('meta[name="theme-color"]').content = effective === 'dark' ? '#09090b' : '#faf9f8';
  $('#theme').value = theme;
  $('#themeIcon').setAttribute('href', '#' + (theme === 'auto' ? 'auto' : theme === 'light' ? 'sun' : 'moon'));
}

const form = $('#brief');
const submit = form.querySelector('[data-t="send"]');
const status = form.querySelector('output');
let sending = false;
let formState = '';

function updateFormStatus() {
  submit.textContent = tr(sending ? 'pending' : 'send');
  status.textContent = formState ? tr(formState) : '';
}
function translate() {
  document.documentElement.lang = lang;
  $('#lang').value = lang;
  $('#locale').textContent = lang === 'tg' ? 'TJ' : lang.toUpperCase();
  all('[data-t]').forEach(node => { node.textContent = tr(node.dataset.t); });
  $('#prev').setAttribute('aria-label', tr('prev'));
  $('#next').setAttribute('aria-label', tr('next'));
  stepGroup.setAttribute('aria-label', tr('work'));
  syncShowcase();
  $('.menu').setAttribute('aria-label', t('Меню|Меню|Menu'));
  $('#demo').href = $('.quick').href = wa(tr('want'));
  $('#socialWA').href = wa(t('Здравствуйте! Хочу обсудить сайт.|Салом! Мехоҳам сомонаро муҳокима кунам.|Hello! I’d like to discuss a website.'));
  showProjects();
  showTrust();
  showPricing();
  updateFormStatus();
}

$('#lang').addEventListener('change', event => {
  lang = event.target.value;
  save('lang', lang);
  translate();
});
$('#theme').addEventListener('change', event => {
  theme = event.target.value;
  save('theme', theme);
  applyTheme();
});
systemDark.addEventListener('change', applyTheme);

const menu = $('.menu');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  $('#nav').classList.toggle('open', open);
}
menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true'));
$('#nav').addEventListener('click', event => {
  if (event.target.closest('a')) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || menu.getAttribute('aria-expanded') !== 'true') return;
  toggleMenu(false);
  menu.focus();
});

$('#prev').addEventListener('click', () => displaySlide(requested - 1));
$('#next').addEventListener('click', () => displaySlide(requested + 1));
play.addEventListener('click', () => {
  paused = !paused;
  syncShowcase();
});
document.addEventListener('visibilitychange', syncShowcase);
reduced.addEventListener('change', () => {
  paused = reduced.matches;
  syncShowcase();
});
const stage = $('.stage');
let startX = null;
let swipeAt = -Infinity;
stage.addEventListener('pointerdown', event => {
  if (event.pointerType === 'touch') startX = event.clientX;
});
stage.addEventListener('pointercancel', () => { startX = null; });
stage.addEventListener('pointerup', event => {
  if (event.pointerType !== 'touch' || startX === null) return;
  const distance = event.clientX - startX;
  startX = null;
  if (Math.abs(distance) > 44) {
    swipeAt = performance.now();
    displaySlide(requested + (distance < 0 ? 1 : -1));
  }
});
stage.addEventListener('click', event => {
  if (event.detail && performance.now() - swipeAt < 350) event.preventDefault();
});
stage.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || reduced.matches) return;
  const rect = stage.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - .5;
  const y = (event.clientY - rect.top) / rect.height - .5;
  stage.style.setProperty('--laptop-tilt', `rotateX(${-y * 8}deg) rotateY(${x * 12}deg)`);
});
stage.addEventListener('pointerleave', () => stage.style.removeProperty('--laptop-tilt'));
const keyRows = [
  'esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ⏻',
  '` 1 2 3 4 5 6 7 8 9 0 - = ⌫',
  'tab Q W E R T Y U I O P [ ] \\',
  'caps A S D F G H J K L ; ’ enter',
  'shift Z X C V B N M , . / shift',
  'fn ctrl alt ⌘ space ⌘ alt ← ↑ ↓ →'
];
$('.keys').innerHTML = keyRows.map(row => '<div>' + row.split(' ').map(key => {
  const size = key === 'space' ? ' class="key-space"' : key.length > 1 ? ' class="key-wide"' : '';
  return '<span' + size + '>' + (key === 'space' ? '' : key) + '</span>';
}).join('') + '</div>').join('');

const hoverCards = '.project, .plan, #compare .panel, #people .role';
const main = $('#main');
main.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse') return;
  const card = event.target.closest(hoverCards);
  if (!card) return;
  card.classList.add('card-hover');
  if (reduced.matches) return;
  const {left, top, width, height} = card.getBoundingClientRect();
  const x = (event.clientX - left) / width - .5;
  const y = (event.clientY - top) / height - .5;
  card.style.setProperty('--card-tilt', `rotateX(${-y * 7}deg) rotateY(${x * 7}deg)`);
});
main.addEventListener('pointerout', event => {
  const card = event.target.closest(hoverCards);
  if (!card || card.contains(event.relatedTarget)) return;
  card.classList.remove('card-hover');
  card.style.removeProperty('--card-tilt');
});

$('#filters').addEventListener('click', event => {
  const button = event.target.closest('[data-filter]');
  if (!button) return;
  filter = Number(button.dataset.filter);
  showProjects();
  $('#filters [data-filter="' + filter + '"]').focus();
});
$('#plans').addEventListener('change', event => {
  plan = Number(event.target.value);
  updateQuote();
});
$('#extras').addEventListener('change', event => {
  const index = Number(event.target.value);
  if (event.target.checked) extras.add(index);
  else extras.delete(index);
  updateQuote();
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  const data = new FormData(form);
  const channel = event.submitter?.value;
  if (channel === 'wa' || channel === 'tg') {
    const message = ['Somon Digital', ...['name', 'contact', 'message'].map((key, index) =>
      tr(['name','reply','message'][index]) + ': ' + data.get(key).trim())].join('\n');
    window.open(channel === 'wa' ? wa(message) : tg(message), '_blank', 'noopener');
    return;
  }
  if (sending) return;
  sending = true;
  formState = 'pending';
  submit.disabled = true;
  updateFormStatus();
  const fields = all('#brief input, #brief textarea');
  fields.forEach(field => { field.readOnly = true; });
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      body: data,
      headers: {Accept: 'application/json'}
    });
    if (!response.ok) throw new Error('Form submission rejected');
    form.reset();
    formState = 'sent';
  } catch {
    formState = 'error';
  } finally {
    sending = false;
    fields.forEach(field => { field.readOnly = false; });
    submit.disabled = false;
    updateFormStatus();
  }
});
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncShowcase();
  }).observe($('.showcase'));
  new IntersectionObserver(([entry]) => {
    $('.quick').classList.toggle('hide', entry.isIntersecting);
  }, {threshold: .12}).observe($('#contact'));
}

applyTheme();
translate();
updateSlide();
