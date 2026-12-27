const languages = ['ru', 'tg', 'en'];
const localeCodes = {ru: 'ru-RU', tg: 'tg-TJ', en: 'en-GB'};

const studio = {
  phone: '992942666555',
  photos: [],
  reviews: []
};

const copy = {
  skip:'К содержанию|Ба муҳтаво|Skip to content',
  work:'Проекты|Лоиҳаҳо|Projects',
  pricing:'Тарифы|Нархҳо|Pricing',
  moreServices:'Дополнительные услуги|Хизматҳои иловагӣ|Additional services',
  careNav:'Обслуживание|Нигоҳдорӣ|Website care',
  careLabel:'SOMON CARE — Обслуживание сайтов|SOMON CARE — Нигоҳдории сомонаҳо|SOMON CARE — Website maintenance',
  careTitle:'Мы заботимся о вашем сайте. Вы развиваете бизнес.|Мо ба сомонаи шумо нигоҳубин мекунем. Шумо тиҷоратро рушд медиҳед.|We look after your website. You grow your business.',
  carePeriod:'Период оплаты|Давраи пардохт|Billing period',
  careMonthly:'Ежемесячно|Моҳона|Monthly',
  careYearly:'Ежегодно|Солона|Yearly',
  careSaving:'2 месяца в подарок при оплате за год|Ҳангоми пардохти солона 2 моҳ ройгон|2 months free with yearly billing',
  careTerms:'Неиспользованные часы не переносятся на следующий месяц. Разработка новых функций, редизайн, домен и хостинг оплачиваются отдельно. Дополнительные работы выполняются после согласования стоимости.|Соатҳои истифоданашуда ба моҳи оянда намегузаранд. Таҳияи имконоти нав, навсозии тарҳ, домен ва хостинг алоҳида пардохт мешаванд. Корҳои иловагӣ пас аз мувофиқаи нарх анҷом дода мешаванд.|Unused hours do not carry over to the next month. New features, redesigns, domains and hosting are billed separately. We agree on the price before starting any additional work.',
  careMonth:'за месяц|дар як моҳ|per month',
  careYear:'за год|дар як сол|per year',
  careRecommended:'Рекомендуем|Тавсия медиҳем|Recommended',
  careCompare:'Сравнить тарифы|Муқоисаи тарифҳо|Compare plans',
  careConnect:'Подключить тариф|Пайваст кардани тариф|Choose plan',
  about:'О нас|Дар бораи мо|About',
  contact:'Контакты|Тамос|Contact',
  dark:'Тёмная|Торик|Dark',
  light:'Светлая|Равшан|Light',
  auto:'Авто|Худкор|Auto',
  discuss:'Обсудить проект|Муҳокимаи лоиҳа|Discuss a project',
  kicker:'Независимая веб-студия • Душанбе|Веб-студияи мустақил • Душанбе|Independent web studio • Dushanbe',
  headline:'Создаём сайты|Сомона месозем|We build websites',
  accent:'для бизнеса.|барои тиҷорат.|for businesses.',
  intro:'Разрабатываем сайты и интернет-магазины в Душанбе и работаем онлайн по всему Таджикистану и за рубежом. Если хотите заказать сайт, обсудим задачу, запуск и дальнейшую поддержку.|Дар Душанбе сомонаҳо ва мағозаҳои онлайн месозем ва бо муштариён дар Тоҷикистон ва берун аз он онлайн кор мекунем. Барои фармоиши сомона вазифаҳо, нашр ва дастгириро якҷо муҳокима мекунем.|We build websites and online stores in Dushanbe and work online with businesses across Tajikistan and abroad. Tell us what you need, and we’ll discuss development, launch and ongoing support.',
  see:'Смотреть работы|Дидани корҳо|View our work',
  live:'живых проектов|лоиҳаи фаъол|live projects',
  price:'от 800 TJS|аз 800 TJS|From 800 TJS',
  start:'стоимость сайта|нархи сомона|starting price',
  free:'бесплатно|ройгон|free of charge',
  firstCall:'Первый разговор|Суҳбати аввал|First conversation',
  languages:'языки общения|забони муошират|languages spoken',
  portfolio:'Портфолио|Портфолио|Portfolio',
  selected:'Избранные проекты|Лоиҳаҳои интихобӣ|Selected work',
  serviceLabel:'Услуги студии|Хизматҳои студия|Studio services',
  serviceTitle:'Разработка и поддержка сайтов|Таҳия ва дастгирии сомонаҳо|Website development and support',
  serviceBusiness:'Создание сайтов для бизнеса|Сохтани сомона барои тиҷорат|Website development for businesses',
  serviceLanding:'Разработка лендингов|Таҳияи саҳифаи фурӯш|Landing page development',
  serviceCorporate:'Создание корпоративных сайтов|Сохтани сомонаи ширкат|Corporate website development',
  serviceRedesign:'Редизайн сайтов|Навсозии тарҳи сомона|Website redesign',
  serviceMaintenance:'Доработка и обслуживание сайтов|Такмил ва нигоҳдории сомонаҳо|Website fixes and maintenance',
  serviceBot:'Разработка Telegram-ботов|Таҳияи ботҳои Telegram|Telegram bot development',
  approach:'Наш подход|Равиши мо|Our approach',
  processTitle:'Как мы работаем|Чӣ тавр кор мекунем|How we work',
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
  brief:'Расскажите о бизнесе и о том, что должен уметь сайт. На первом бесплатном разговоре обсудим подход, бюджет и сроки.|Дар бораи тиҷорат ва вазифаҳои сомона нависед. Дар суҳбати аввалини ройгон равиш, буҷет ва муҳлатро муҳокима мекунем.|Tell us about your business and what your website should do. We’ll discuss the approach, budget and timeline in a free first conversation.',
  name:'Ваше имя|Номи шумо|Your name',
  reply:'Телефон, почта или ник|Телефон, почта ё номи корбар|Phone, email or username',
  message:'О проекте|Дар бораи лоиҳа|Project details',
  send:'Оставить заявку|Ирсоли дархост|Send enquiry',
  notice:'Заявка отправляется через Formspree. В мессенджере подтвердите отправку сообщения.|Дархост тавассути Formspree фиристода мешавад. Дар паёмрасон ирсолро тасдиқ кунед.|Enquiries go through Formspree. If you choose a messenger, press send in the chat.',
  want:'Здравствуйте! Хочу обсудить проект и узнать ориентиры по стоимости и срокам.|Салом! Мехоҳам лоиҳаро муҳокима кунам ва нарху муҳлати тахминиро фаҳмам.|Hello! I’d like to discuss a project and get an idea of the budget and timeline.',
  open:'Открыть живой сайт|Кушодани сомона|Open live site',
  similar:'Хочу так же|Ҳамин гуна мехоҳам|Get a similar site',
  prev:'Предыдущий проект|Лоиҳаи қаблӣ|Previous project',
  next:'Следующий проект|Лоиҳаи навбатӣ|Next project',
  pending:'Отправляем…|Дар ҳоли ирсол…|Sending…',
  sent:'Спасибо! Заявка отправлена.|Ташаккур! Дархост ирсол шуд.|Thanks! Your enquiry was sent.',
  error:'Не удалось отправить заявку. Попробуйте снова или напишите в мессенджере.|Дархост ирсол нашуд. Боз кӯшиш кунед ё дар паёмрасон нависед.|We couldn’t send your enquiry. Try again or use a messenger.'
};
const wa = message => 'https://wa.me/' + studio.phone + '?text=' + encodeURIComponent(message);
const tg = message => 'https://t.me/+' + studio.phone + '?text=' + encodeURIComponent(message);

const niches = ['Все|Ҳама|All','Рестораны и кафе|Тарабхонаҳо ва қаҳвахонаҳо|Restaurants & cafés','Интернет-магазины|Мағозаҳои онлайн|Online stores','Медицина и бизнес|Тиб ва тиҷорат|Healthcare & business'];
const projects=[
 {name:'VELORA',host:'hiloli-sumka',img:'velora',color:'#ff4357'},
 {name:'FLOREA',host:'hiloli-florea',img:'florea',color:'#ef8db7'},
 {name:'AURUM JEWELS',host:'hiloli-uvelir',img:'aurum',color:'#e8b56d'},
 {name:'Шириниҳои Шафоат',host:'hiloli-fabric',img:'fabric',color:'#e58da5'},
 {name:'MERVE',host:'hiloli-resto',img:'merve',color:'#e7ac59'},
 {name:'DentaNur',host:'hiloli-denta-demo',img:'denta',desktop:'denta-preview.jpg',color:'#65ceff'},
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
const desktopImage = project => '/assets/' + (project.desktop ?? project.img + '.webp');


const plans = [
  [800,'Быстрый старт|Оғози зуд|Quick start','QR-меню или лендинг|QR-меню ё саҳифаи муаррифӣ|QR menu or landing page','Адаптация под телефон|Мутобиқ ба телефон|Mobile layout','Ориентир: 3–5 дней|Тахминан 3–5 рӯз|Typically 3–5 days'],
  [1500,'Бизнес|Тиҷорат|Business','Страницы услуг и о компании|Саҳифаҳои хизматрасонӣ ва ширкат|Service and company pages','Форма заявки и адаптив|Шакли дархост ва тарҳи мутобиқ|Enquiry form and responsive layout','Ориентир: 5–10 дней|Тахминан 5–10 рӯз|Typically 5–10 days'],
  [2500,'E-commerce|Мағозаи онлайн|E-commerce','Каталог и карточки товаров|Феҳрист ва саҳифаҳои мол|Catalogue and product pages','Корзина и оформление заказа|Сабад ва сабти фармоиш|Basket and order flow','Ориентир: 10–15 дней|Тахминан 10–15 рӯз|Typically 10–15 days']
];
const options = [
  [350,'Дополнительный язык|Забони иловагӣ|Additional language'],
  [500,'Расширенные анимации|Аниматсияи пешрафта|Advanced animations']
];

const serviceOffers = [
  [1000, 'Telegram-боты|Ботҳои Telegram|Telegram bots',
    'Принимают заявки, отвечают на частые вопросы и помогают обрабатывать обращения в Telegram.|Дар Telegram дархостҳоро қабул мекунанд, ба саволҳои маъмул ҷавоб медиҳанд ва дар коркарди муроҷиатҳо кумак мекунанд.|Collect enquiries, answer common questions and help you manage requests in Telegram.'],
  [1500, 'AI-ассистенты|Ёварони зеҳни сунъӣ|AI assistants',
    'Отвечают на вопросы по материалам вашей компании и помогают клиентам найти нужную информацию.|Дар асоси маводи ширкати шумо ба саволҳо ҷавоб медиҳанд ва ба муштариён дар ёфтани маълумоти зарурӣ кумак мекунанд.|Answer questions using your company’s materials and help customers find the information they need.']
];

const carePlans = [
  {name:'BASIC', monthly:250, hours:1, additions:['uptime','backup','security']},
  {name:'BUSINESS', monthly:500, hours:3, additions:['analytics'], recommended:true},
  {name:'PREMIUM', monthly:1000, hours:6, additions:['seo','priority']}
];
const careServices = {
  uptime:'Мониторинг доступности|Назорати дастрасии сомона|Uptime monitoring',
  backup:'Резервное копирование|Нусхабардории эҳтиётӣ|Backups',
  security:'Обновления безопасности|Навсозиҳои амниятӣ|Security updates',
  analytics:'Ежемесячный отчёт по аналитике|Ҳисоботи ҳармоҳаи таҳлилӣ|Monthly analytics report',
  seo:'Базовая SEO-оптимизация|Беҳсозии асосии SEO|Basic SEO optimisation',
  priority:'Приоритетная поддержка|Дастгирии афзалиятнок|Priority support'
};
const careContent = {
  1:'1 час изменений контента|1 соат барои тағйири муҳтаво|1 hour of content updates',
  3:'3 часа изменений контента вместо 1|3 соати тағйири муҳтаво ба ҷойи 1 соат|3 hours of content updates instead of 1',
  6:'6 часов изменений контента вместо 3|6 соати тағйири муҳтаво ба ҷойи 3 соат|6 hours of content updates instead of 3'
};

const workSteps = [
  ['Первый разговор|Суҳбати аввал|First conversation',
   'Бесплатно обсудим задачу, функции и бюджет|Вазифа, имконот ва буҷетро ройгон муҳокима мекунем|Discuss your goals, features and budget for free',
   'Покажем подходящие работы из портфолио|Корҳои мувофиқро аз портфолио нишон медиҳем|See relevant work from our portfolio'],
  ['Начало работы|Оғози кор|Starting work',
   'Согласуем объём работ, стоимость и сроки|Ҳаҷми кор, нарх ва муҳлатро мувофиқа мекунем|Agree on the scope, price and timeline',
   'Приступим после согласования и предоплаты|Пас аз мувофиқа ва пешпардохт ба кор шурӯъ мекунем|Work starts after approval and a deposit']
];
const team = [
  ['D/M','Дизайн и анимация|Дизайн ва аниматсия|Design & motion','Визуальная концепция, интерфейс и анимация сайта.|Консепсияи визуалӣ, интерфейс ва аниматсияи сомона.|Visual direction, interface design and motion.'],
  ['A/C','Архитектура и код|Меъморӣ ва код|Architecture & code','Адаптивная вёрстка, формы, интеграции и запуск.|Тарҳи мутобиқ, шаклҳо, ҳамгироӣ ва нашр.|Responsive development, forms, integrations and launch.']
];
const faq = [
  ['Когда будет готов сайт?|Сомона кай омода мешавад?|When will my website be ready?','Срок разработки зависит от объёма проекта и готовности материалов. Согласуем его до начала работ.|Муҳлати таҳия аз ҳаҷми лоиҳа ва омодагии мавод вобаста аст. Онро пеш аз оғози кор мувофиқа мекунем.|The timeline depends on the scope and how ready your materials are. We agree on it before work starts.'],
  ['Сколько правок входит?|Чанд даври ислоҳот дохил аст?|How many revisions are included?','Количество раундов и объём правок фиксируем в смете до старта платного этапа.|Шумора ва ҳаҷми ислоҳотро пеш аз марҳилаи пулакӣ дар ҳисоб сабт мекунем.|We agree the number and scope of revision rounds before paid work begins.'],
  ['Кто готовит тексты и фото?|Матн ва аксҳоро кӣ омода мекунад?|Who prepares copy and photos?','Можем использовать ваши материалы или отдельно согласовать помощь с контентом.|Маводи шуморо истифода мебарем ё кумак бо муҳтаворо алоҳида мувофиқа мекунем.|We can use your materials or agree on content support separately.'],
  ['Что с доменом и хостингом?|Домен ва хостинг чӣ гунаанд?|What about the domain and hosting?','Поможем подобрать и подключить. Расходы на домен, хостинг и сторонние сервисы согласуем отдельно.|Дар интихоб ва пайвасткунӣ кумак мекунем. Хароҷоти домен, хостинг ва хизматҳои дигарро алоҳида мувофиқа мекунем.|We help you choose and connect them. Domain, hosting and third-party costs are agreed separately.'],
  ['Кому достанутся код и доступы?|Код ва дастрасӣ ба кӣ дода мешаванд?|Who gets the code and access?','Передачу исходников, доступов и прав оговариваем в смете до оплаты. Условия сторонних сервисов и материалов действуют отдельно.|Супоридани код, дастрасӣ ва ҳуқуқҳоро пеш аз пардохт мувофиқа мекунем. Шартҳои хизматҳо ва маводи беруна алоҳида амал мекунанд.|We agree on source code, access and rights before payment. Third-party terms apply separately.'],
  ['Когда нужно платить?|Кай бояд пардохт кунам?|When do I pay?','Первый разговор бесплатный. Размер предоплаты согласуем вместе с объёмом работ, стоимостью и сроками. Начинаем работу после согласования и внесения предоплаты.|Суҳбати аввал ройгон аст. Маблағи пешпардохтро ҳамроҳ бо ҳаҷми кор, нарх ва муҳлат мувофиқа мекунем. Пас аз мувофиқа ва пешпардохт ба кор шурӯъ мекунем.|The first conversation is free. We agree on the deposit amount along with the scope, price and timeline. Work begins after approval and receipt of the deposit.']
];

export {studio, projects, projectURL, desktopImage, wa, tg, carePlans};

export function homeContent(lang) {
  const t = text => text.split('|')[languages.indexOf(lang)];
  const tr = key => t(copy[key]);
  const projectAlt = project => t('Превью сайта|Намуди сомона|Website preview') + ' ' + project.name;

  function projectCards(filter = 0) {
    const filters = niches.map((label, index) =>
      '<button type="button" data-filter="' + index + '" aria-pressed="' + (filter === index) + '">' + t(label) + '</button>'
    ).join('');
    const labels = ['Задача|Вазифа|Goal', 'Что сделали|Чӣ кардем|Our approach', 'Польза|Фоида|Value'];
    const cards = projects.map((project, index) => {
      const [category, ...details] = cases[index];
      if (filter && filter !== category) return '';
      const example = t('Здравствуйте! Хочу сайт в стиле проекта|Салом! Бо сабки ин лоиҳа сомона мехоҳам|Hi! I’d like a website inspired by') + ' ' + project.name + '.';
      const url = projectURL(project);
      return '<article class="project"><a class="preview" href="' + url + '" target="_blank" rel="noopener" style="--tint:' + project.color + '">' +
        '<img class="desktop" loading="lazy" decoding="async" src="' + desktopImage(project) + '" alt="' + projectAlt(project) + '">' +
        '<img class="mobile" loading="lazy" decoding="async" src="/assets/' + project.img + '-mobile.webp" alt="">' +
        '</a><section><small>' + t('Концепт|Намуна|Concept') + ' · ' + t(niches[category]) + '</small><h3>' + project.name + '</h3>' +
        '<details class="project-details"><summary>' + t('Подробнее|Муфассал|Details') + '</summary><dl>' +
        details.map((detail, i) => '<dt>' + t(labels[i]) + '</dt><dd>' + t(detail) + '</dd>').join('') +
        '</dl></details><div class="actions"><a class="btn ghost" href="' + url + '" target="_blank" rel="noopener">' + tr('open') +
        '</a><a class="textlink" href="' + wa(example) + '" target="_blank" rel="noopener">' + tr('similar') + ' →</a></div></section></article>';
    }).join('');
    return {filters, cards};
  }

  function list(items) {
    return '<ul>' + items.map(item => '<li>' + t(item) + '</li>').join('') + '</ul>';
  }
  function money(amount) {
    return new Intl.NumberFormat(localeCodes[lang]).format(amount) + ' TJS';
  }
  function pricing() {
    const packages = plans.map(([price, title, ...items], index) =>
      '<label class="plan"><input type="radio" name="plan" value="' + index + '"' + (index === 0 ? ' checked' : '') +
      '><b>' + t(title) + '</b><strong>' + t('от|аз|From') + ' ' + money(price) + '</strong>' + list(items) + '</label>'
    ).join('');
    const upgrades = options.map(([price, title], index) =>
      '<label><input type="checkbox" value="' + index + '"' +
      '>' + t(title) + '<b>+' + money(price) + '</b></label>'
    ).join('');
    return {packages, upgrades};
  }

  function quote(plan = 0, extras = new Set()) {
    const [base, title] = plans[plan];
    const selected = options.filter((_, index) => extras.has(index));
    const amount = base + selected.reduce((sum, [price]) => sum + price, 0);
    const message = [
      t('Здравствуйте! Хочу обсудить расчёт для сайта.|Салом! Мехоҳам ҳисобро барои сомона муҳокима кунам.|Hello! I’d like to discuss a website estimate.'),
      t('Пакет|Баста|Package') + ': ' + t(title) + ' · ' + money(base),
      ...selected.map(([price, label]) => t(label) + ' · +' + money(price)),
      tr('total') + ': ' + money(amount)
    ].join('\n');
    return {total:money(amount), whatsapp:wa(message), telegram:tg(message)};
  }

  function offers() {
    return serviceOffers.map(([price, label, description]) => {
      const name = t(label);
      const startingPrice = t('От|Аз|From') + ' ' + money(price);
      const message = [
        t('Здравствуйте! Хочу обсудить услугу.|Салом! Мехоҳам хизматро муҳокима кунам.|Hello! I’d like to discuss a service.'),
        name + ' · ' + startingPrice
      ].join('\n');
      return '<article class="panel service-offer"><h4>' + name + '</h4><strong>' + startingPrice + '</strong><p>' + t(description) + '</p>' +
        '<div class="quote-actions"><a class="btn ghost" href="' + wa(message) + '" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#chat"/></svg>WhatsApp</a>' +
        '<a class="btn ghost" href="' + tg(message) + '" target="_blank" rel="noopener">Telegram</a></div></article>';
    }).join('');
  }

  function carePrice({name, monthly}, yearly) {
    const period = tr(yearly ? 'careYear' : 'careMonth');
    const total = money(monthly * (yearly ? 10 : 1));
    const message = t('Здравствуйте! Хочу подключить обслуживание сайта.|Салом! Мехоҳам нигоҳдории сомонаро пайваст кунам.|Hello! I’d like to sign up for website maintenance.') +
      '\nSOMON CARE — ' + name + '\n' + total + ' ' + period;
    return {total, period, previous:money(monthly * 12), whatsapp:wa(message), telegram:tg(message)};
  }

  function care() {
    const cards = carePlans.map(({name, hours, additions, recommended}, index) => {
      const features = additions.map(key => careServices[key]);
      if (index) {
        const includes = 'Все услуги {plan}|Ҳамаи хизматҳои {plan}|All services from {plan}';
        features.unshift(includes.replaceAll('{plan}', carePlans[index - 1].name), careContent[hours]);
      } else {
        features.push(careContent[hours]);
      }
      const badge = recommended ? '<span class="care-badge">' + tr('careRecommended') + '</span>' : '';
      const {total, period, whatsapp, telegram} = carePrice(carePlans[index], false);
      const connect = tr('careConnect');
      return '<article class="panel care-card' + (recommended ? ' care-featured' : '') + '">' +
        '<div class="care-card-head"><h3>' + name + '</h3>' + badge + '</div>' +
        '<div class="care-price"><strong>' + total + '</strong><span>' + period + '</span><s hidden></s></div>' + list(features) +
        '<div class="care-links"><a class="btn ' + (recommended ? 'hot' : 'ghost') + '" href="' + whatsapp + '" target="_blank" rel="noopener" aria-label="' + connect + ' ' + name + ' — WhatsApp">' +
        '<svg aria-hidden="true"><use href="#chat"/></svg>' + connect + '</a>' +
        '<a class="btn ghost" href="' + telegram + '" target="_blank" rel="noopener" aria-label="Telegram — ' + connect + ' ' + name + '">Telegram</a></div></article>';
    }).join('');

    const included = t('Включено|Дохил аст|Included');
    const excluded = t('Не входит|Дохил нест|Not included');
    const heading = t('Услуга|Хизмат|Service');
    const hoursLabel = 'Изменения контента в месяц|Тағйири муҳтаво дар як моҳ|Content updates per month';
    const features = ['uptime','backup','security','hours','analytics','seo','priority'];
    const rows = features.map(key => {
      const from = carePlans.findIndex(({additions}) => additions.includes(key));
      const cells = carePlans.map(({hours}, index) => key === 'hours' ? hours + ' ' + t('ч.|соат|h') :
        index >= from ? '<span class="care-mark" aria-label="' + included + '" role="img">✓</span>' :
        '<span aria-label="' + excluded + '" role="img">—</span>');
      return '<tr><th scope="row">' + t(careServices[key] ?? hoursLabel) + '</th>' + cells.map(value => '<td>' + value + '</td>').join('') + '</tr>';
    }).join('');
    const table = '<table class="care-table"><thead><tr><th scope="col">' + heading + '</th>' +
      carePlans.map(({name}) => '<th scope="col">' + name + '</th>').join('') + '</tr></thead><tbody>' + rows + '</tbody></table>';
    return {cards, table};
  }

  function trust() {
    const compare = workSteps.map(([title, ...items]) =>
      '<article class="panel"><h3>' + t(title) + '</h3>' + list(items) + '</article>'
    ).join('');
    const people = team.map(([initials, title, desc], index) => {
      const photo = studio.photos[index];
      const avatar = photo ? '<img src="' + photo + '" alt="">' : '<div class="portrait" aria-hidden="true">' + initials + '</div>';
      return '<article class="panel role">' + avatar + '<div><h3>' + t(title) + '</h3><p>' + t(desc) + '</p></div></article>';
    }).join('');
    const questions = faq.map(([question, answer]) =>
      '<details><summary>' + t(question) + '</summary><p>' + t(answer) + '</p></details>'
    ).join('');
    return {compare, people, questions};
  }

  return {t, tr, projectAlt, projectCards, pricing, quote, offers, carePrice, care, trust};
}
