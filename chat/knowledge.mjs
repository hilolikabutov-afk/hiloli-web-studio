export const languages = ['ru', 'tg', 'en'];
export const pick = (texts, lang) => texts.split('|')[languages.indexOf(lang)] ?? texts.split('|')[0];
export const services = {
  site: 'Заказать сайт|Фармоиши сомона|Order a website',
  bot: 'Telegram-бот|Боти Telegram|Telegram bot',
  app: 'Мобильное приложение|Барномаи мобилӣ|Mobile app',
  redesign: 'Доработка сайта|Такмили сомона|Improve a website',
  support: 'Поддержка и адаптация|Дастгирӣ ва мутобиқсозӣ|Maintenance and responsive design',
  automation: 'Автоматизация бизнеса|Худкорсозии тиҷорат|Business automation',
  other: 'Другая задача|Вазифаи дигар|Another project'
};
export const topics = {
  about: 'Somon Digital — независимая веб-студия из Душанбе. Работаем онлайн и общаемся с вами напрямую.|Somon Digital студияи мустақили веб аз Душанбе аст. Онлайн кор мекунем ва бевосита бо шумо суҳбат мекунем.|Somon Digital is an independent web studio in Dushanbe. We work remotely and you speak directly with the team.',
  site: 'Делаем лендинги, корпоративные сайты и интернет-магазины. Вам нужна страница для заявок, сайт компании или каталог с корзиной?|Саҳифаҳои фурӯш, сомонаҳои ширкат ва мағозаҳои онлайн месозем. Ба шумо саҳифаи дархост, сомонаи ширкат ё феҳрист бо сабад лозим аст?|We build landing pages, company sites and online shops. Do you need an enquiry page, a company site or a catalogue with a basket?',
  bot: 'Какую задачу должен решать бот: принимать заявки, отвечать на вопросы или работать с вашей системой? Опишем задачу для специалиста, который уточнит возможности и цену.|Бот бояд чӣ кор кунад: дархост гирад, ба саволҳо ҷавоб диҳад ё бо низоми шумо кор кунад? Мутахассис имконот ва нархро муайян мекунад.|What should the bot do: collect enquiries, answer questions or connect to your system? A specialist can confirm feasibility and pricing.',
  app: 'Расскажите, для кого приложение, какие функции нужны и для какой платформы: Android, iOS или обеих. Возможности и стоимость подтвердит специалист.|Гӯед, барнома барои кӣ аст, чӣ вазифаҳо дорад ва барои Android, iOS ё ҳар ду лозим аст. Имконот ва нархро мутахассис тасдиқ мекунад.|Who is the app for, what should it do, and should it run on Android, iOS or both? A specialist will confirm feasibility and cost.',
  redesign: 'Что хочется улучшить: дизайн, скорость, мобильную версию или форму заявок? Опишите текущую проблему, чтобы специалист мог оценить доработки.|Чиро беҳтар кардан мехоҳед: дизайн, суръат, версияи телефон ё шакли дархост? Мушкилиро шарҳ диҳед, то мутахассис корро арзёбӣ кунад.|What needs improvement: design, speed, the mobile layout or enquiry forms? Describe the issue so a specialist can scope the work.',
  process: 'На первом бесплатном разговоре уточняем задачу и бюджет. Затем согласуем объём работ, сроки, стоимость и предоплату. После согласования и предоплаты приступаем к работе.|Дар суҳбати аввалини ройгон вазифа ва буҷетро муайян мекунем. Баъд ҳаҷми кор, муҳлат, нарх ва пешпардохтро мувофиқа мекунем. Пас аз мувофиқа ва пешпардохт ба кор шурӯъ мекунем.|The first conversation is free. After we understand your brief and budget, we agree on the scope, timeline, price and deposit. Work starts after approval and receipt of the deposit.',
  terms: 'Первый разговор бесплатный. Обсудим задачу, объём работ, стоимость и сроки. К работе приступаем после согласования условий и внесения предоплаты.|Суҳбати аввал ройгон аст. Вазифа, ҳаҷми кор, нарх ва муҳлатро муҳокима мекунем. Пас аз мувофиқаи шартҳо ва пешпардохт ба кор шурӯъ мекунем.|The first conversation is free. We discuss your brief, scope, price and timeline. Work starts after we agree on the terms and receive a deposit.',
  price: 'Ориентиры с сайта: лендинг или QR-меню от 800 TJS, сайт компании от 1 500 TJS, магазин от 2 500 TJS. Итог зависит от функций. Цены для ботов, приложений и автоматизации уточняет специалист.|Нархҳои тахминӣ: саҳифаи фурӯш ё QR-меню аз 800 TJS, сомонаи ширкат аз 1 500 TJS, мағоза аз 2 500 TJS. Нарх ба вазифаҳо вобаста аст. Нархи бот, барнома ва худкорсозиро мутахассис муайян мекунад.|Website estimates: landing page or QR menu from 800 TJS, company website from 1,500 TJS, shop from 2,500 TJS. The total depends on features. Ask a specialist about bots, apps and automation.',
  portfolio: 'В портфолио есть VELORA, FLOREA, AURUM JEWELS, Шириниҳои Шафоат, MERVE, DentaNur, Аромат Coffee и SCISSORS. Откройте раздел «Проекты», чтобы посмотреть эти сайты.|Дар портфолио VELORA, FLOREA, AURUM JEWELS, Шириниҳои Шафоат, MERVE, DentaNur, Аромат Coffee ва SCISSORS ҳастанд. Ин сомонаҳоро дар бахши «Лоиҳаҳо» бинед.|Open our portfolio to see the websites for VELORA, FLOREA, AURUM JEWELS, Шириниҳои Шафоат, MERVE, DentaNur, Аромат Coffee and SCISSORS.',
  human: 'Напишите специалисту или оставьте заявку в чате. Уточним детали, стоимость и сроки.|Ба мутахассис нависед ё дар чат дархост гузоред. Ҷузъиёт, нарх ва муҳлатро муайян мекунем.|Message a specialist or leave an enquiry here. We’ll clarify the details, price and timeline.'
};
export function detectLanguage(text, preferred = 'auto', site = 'ru') {
  if (languages.includes(preferred)) return preferred;
  if (/[ғӣқӯҷҳ]/i.test(text) || /\b(salom|narx|somona)\b/i.test(text) || /салом|сомона|чанд пул|мехоҳам|ташаккур|нарх|пардохт|ройгон/i.test(text)) return 'tg';
  if (/[а-яё]/i.test(text)) return site === 'tg' && !/здравствуйте|сколько|привет|сайт|цена/i.test(text) ? 'tg' : 'ru';
  if (/[a-z]{2,}/i.test(text)) return 'en';
  return languages.includes(site) ? site : 'ru';
}
export function classify(text) {
  if (/предоплат|бесплатн|демо|когда.*(?:оплат|платит)|пешпардохт|ройгон|кай.*пардохт|24\s*[-–—]\s*48|\b(?:deposit|prepay\w*|free|demo|when\s+(?:do|should)\s+i\s+pay)\b/i.test(text)) return 'terms';
  if (/портфолио|лоиҳаҳо|portfolio|examples/i.test(text)) return 'portfolio';
  if (/стоим|цен[аыу]|сколько|нарх|price|cost|budget/i.test(text)) return 'price';
  if (/этап|срок|муҳлат|process|timeline/i.test(text)) return 'process';
  if (/бот|\bbot\b/i.test(text)) return 'bot';
  if (/приложени|барнома|android|\bios\b|\bapp\b/i.test(text)) return 'app';
  if (/доработ|редизайн|такмил|redesign|maintenance/i.test(text)) return 'redesign';
  if (/сайт|сомона|website|landing|магазин/i.test(text)) return 'site';
  if (/студи|studio|somon/i.test(text)) return 'about';
  return 'human';
}
