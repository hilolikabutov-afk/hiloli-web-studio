# Somon Digital AI

Консультант для существующего сайта на Cloudflare Pages. Интерфейс на RU, TJ и EN. HTML, CSS и ES-модули без фронтенд-зависимостей. Тяжёлые части виджета загружаются при первом открытии, а Turnstile — только при открытии формы заявки. Основная форма сайта через Formspree работает отдельно.

## Локальный запуск

Нужен Node.js 24 с npm. Запустите команды из корня репозитория в PowerShell.

```powershell
node --test
node scripts/build-chat.mjs
Copy-Item wrangler.local.example.jsonc wrangler.local.jsonc
Copy-Item .dev.vars.example .dev.vars
npx wrangler d1 migrations apply DB --local --config wrangler.local.jsonc
npx wrangler pages dev --config wrangler.local.jsonc
```

Откройте адрес localhost, который выведет Wrangler. Пересоберите `dist` после изменения фронтенда. При локальном запуске по умолчанию сообщения обслуживает явно отмеченная справка. Тестовые ключи Turnstile из примера годятся только для localhost и 127.0.0.1. Для автономных тестов не требуется сеть, аккаунт Cloudflare или токен бота. Они выполняют настоящие SQL-запросы в SQLite и заменяют внешние вызовы заглушками **только внутри тестов**.

`dist` содержит только публичные файлы. `functions/` лежит в корне проекта, вне `dist`. Миграции, секреты и очередь не публикуются как статика.

Сборка формирует 21 страницу: главные `/`, `/tj/`, `/en/` и по шесть страниц услуг в каждом языке. Для локального просмотра откройте собранный `dist` через HTTP или запустите Pages через Wrangler, как описано выше. Главные используют шаблон `index.html` и общий модуль `home-content.mjs`, а тексты услуг находятся в `scripts/service-content.mjs`.

`dist/sitemap.xml` включает только канонические URL. `dist/_redirects` возвращает 301 со старых таджикских адресов `/tg/` и `/tg/services/…/` на `/tj/`. `_routes.json` направляет в Pages Functions только API консультанта. `robots.txt` и `404.html` остаются статическими файлами.

## Cloudflare Pages и D1

1. В **Workers & Pages** откройте существующий Pages-проект с доменом `somondigital.com`. В **Settings → Build → Branch control** проверьте, какая ветка назначена Production. Разрешите Preview для отдельной ветки `chat-preview`. Перед первым тестовым push при необходимости выключите **Enable automatic production branch deployments**. Тесты проводите по адресу ветки `chat-preview.<имя-проекта>.pages.dev`. Имя проекта и адрес ветки сверяйте в Dashboard. [Управление ветками Pages](https://developers.cloudflare.com/pages/configuration/branch-build-controls/)
2. В Cloudflare откройте **Storage & databases → D1** и создайте базу `somon-consult-preview`. Скопируйте её Database ID. В PowerShell из корня проекта выполните `npx wrangler login` и `Copy-Item wrangler.local.example.jsonc wrangler.preview.jsonc`. В `wrangler.preview.jsonc` поставьте `database_name` равным `somon-consult-preview`, замените фиктивный `database_id` фактическим ID этой Preview-базы и сохраните. Файл исключён из Git.
3. Примените миграцию к выбранной базе и проверьте список миграций.

   ```powershell
   npx wrangler d1 migrations apply DB --remote --config wrangler.preview.jsonc
   npx wrangler d1 migrations list DB --remote --config wrangler.preview.jsonc
   ```

4. В Pages-проекте в **Settings → Bindings** выберите **Preview**. Добавьте **D1 database** с именем binding `DB` и выберите `somon-consult-preview`. Добавьте **Workers AI** с именем binding `AI`. Код вызывает [Qwen 3.8 27B](https://developers.cloudflare.com/workers-ai/models/qwen3.8-27b/) с сервера. Токен для AI в этом проекте не нужен.
5. В **Turnstile → Add widget** создайте отдельный виджет **Managed** для Preview. Укажите хост ветки `chat-preview.<имя-проекта>.pages.dev` без `https://` и пути. Открывайте тестовый сайт с этого адреса. Если будете проверять хешированный URL деплоя, отдельно разрешите его hostname. Приложение сверяет хост ответа Turnstile с хостом запроса.
6. В **Settings → Variables and Secrets** в окружении **Preview** добавьте значения из таблицы ниже. Для Telegram используйте полученный Chat ID и токен этого же бота. У секрета выберите тип **Secret** или **Encrypt**, в зависимости от интерфейса. По возможности используйте отдельного тестового бота или закрытый тестовый чат.
7. Настройте **Build settings** в Pages. Выберите **Framework preset: None**, задайте **Build command** `node scripts/build-chat.mjs`, **Build output directory** `dist`, а **Root directory** оставьте корнем репозитория. Эти настройки сборки относятся к проекту целиком. Проверьте Branch control перед изменениями и запускайте сборку только после согласования push в отдельную Preview-ветку. По завершении Preview откройте `/api/consult/config` на её адресе. Должен прийти JSON с `leads: true` и публичным ключом Turnstile. Затем выполните проверку ниже.
8. После успешной проверки Preview и отдельного согласования Production повторите настройку с отдельной D1, например `somon-consult`, виджетом Turnstile для `somondigital.com`, Production bindings и Production secrets. Миграцию выполняйте с конфигом, в котором указан ID именно Production-базы. Затем согласуйте запуск сборки основной ветки. Данные и настройки Preview автоматически в Production не переносятся.

[Bindings для Cloudflare Pages](https://developers.cloudflare.com/pages/functions/bindings/) · [Тарифы Workers AI](https://developers.cloudflare.com/workers-ai/platform/pricing/) · [Проверка Turnstile на сервере](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)

| Имя | Где задать | Назначение |
| --- | --- | --- |
| RATE_LIMIT_SECRET | Pages → Secret | Длинная случайная строка для ежедневных псевдонимов IP в счётчиках. Можно сгенерировать командой `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` |
| AI_DAILY_LIMIT | Pages → Variable, необязательно | Глобальный лимит вызовов модели в сутки по UTC. По умолчанию 60, допустимый диапазон 1–150. Это лимит вызовов, а не денежный бюджет |
| TURNSTILE_SITE_KEY | Pages → Variable | Публичный ключ Turnstile |
| TURNSTILE_SECRET | Pages → Secret | Серверный ключ Turnstile |
| TELEGRAM_BOT_TOKEN | Pages и Worker очереди → Secret | Токен приватного бота |
| TELEGRAM_CHAT_ID | Pages и Worker очереди → Secret | ID личного чата администратора или закрытой группы |

Секреты для Functions задаются как runtime secrets, не как переменные публичной сборки. Для локального режима используйте `.dev.vars`, который исключён из Git. Сохраняйте бесплатный тариф Cloudflare, если платные услуги не согласованы. При исчерпании квоты AI клиент увидит ответы из справки. У приложения нет собственных попыток повторить запрос к модели.

## Telegram и повторные попытки

1. В Telegram откройте официального **@BotFather**, отправьте `/newbot` и получите токен. Напишите новому боту `/start` из чата администратора. Для закрытой группы добавьте бота и отправьте команду, адресованную ему.
2. Из корня проекта запустите [локальный PowerShell-скрипт](scripts/get-telegram-chat-id.ps1). Он запрашивает токен скрытым вводом, обращается к [getUpdates](https://core.telegram.org/bots/api#getupdates) по HTTPS и выводит только найденные ID и типы чатов. Введите токен в приглашении скрипта. Для `TELEGRAM_CHAT_ID` скопируйте только число, включая минус для группового чата.

   ```powershell
   Set-Location -LiteralPath 'C:\Users\user\Desktop\SomonDigital'
   pwsh -NoProfile -File .\scripts\get-telegram-chat-id.ps1
   ```

   Если скрипт нашёл несколько чатов, отправьте из нужного чата уникальный текст, например `somon-id-5831`, и повторите команду с `-MatchText 'somon-id-5831'`. Если обновлений нет, отправьте свежее сообщение боту. Telegram хранит обновления до 24 часов. При HTTP 409 проверьте активный webhook и другие процессы, которые читают обновления для этого бота. Скрипт не меняет webhook, не подтверждает обновления через `offset` и не сохраняет токен. Не передавайте токен в аргументах, в URL браузера или через чат.
3. Задайте токен и ID как секреты Pages для выбранного окружения. Сразу после записи в D1 функция пробует отправить уведомление. Клиенту показывается ID сохранённой заявки, доставка уведомления не блокирует её приём.
4. Для повторов, обработки очереди после рестарта и очистки данных нужен отдельный Worker с cron. Скопируйте `worker/wrangler.example.jsonc` в `worker/wrangler.jsonc`, укажите Database ID и имя **той же** базы. Для Preview задайте Worker имя `somon-consult-queue-preview`. После согласования отдельного деплоя Worker выполните команды. Если Worker создаётся впервые, первый деплой создаёт его. Пока Telegram-секреты отсутствуют, он не отправляет накопленные уведомления.

   ```powershell
   npx wrangler deploy --config worker/wrangler.jsonc
   npx wrangler secret put TELEGRAM_BOT_TOKEN --config worker/wrangler.jsonc
   npx wrangler secret put TELEGRAM_CHAT_ID --config worker/wrangler.jsonc
   ```

   Этот Worker не имеет публичного HTTP-маршрута. Cron запускается каждые 10 минут. Telegram 429 с `retry_after` и подтверждённые временные отказы повторяются не более пяти попыток. Повтор клика и параллельный запуск не отправляют одно и то же уведомление дважды.
5. Если сеть оборвалась после возможной доставки, запись получает статус `uncertain`. Telegram Bot API не предоставляет ключ идемпотентности для `sendMessage`, поэтому такая попытка не повторяется автоматически. В закрытом D1 Dashboard проверяйте `failed` и `uncertain` по ID. Сверьте ID в Telegram. Если сообщения точно нет и причина устранена, верните конкретную запись в очередь через подготовленную SQL-команду ниже, подставив проверенный ID заявки. Для `sent` это действие не предусмотрено.

   ```sql
   UPDATE consult_leads SET notification='pending', attempts=0, next_attempt=0
   WHERE id='UUID_ПРОВЕРЕННОЙ_ЗАЯВКИ' AND notification IN ('failed','uncertain');
   ```

Для `failed` проверьте токен, ID и доступ бота к чату. После создания Worker секреты можно обновить командами `secret put`. Preview и Production настраиваются и проверяются отдельно.

## Проверка в Preview перед Production

- Откройте сайт на компьютере и телефоне. Проверьте загрузку виджета, семь быстрых действий, сворачивание, закрытие по Escape, возврат фокуса и три языка.
- Введите вопросы на русском, таджикском и английском. С binding `AI` проверьте в Network, что `/api/consult/chat` возвращает `mode: "ai"` и осмысленный ответ. Без binding или при ошибке должен быть `mode: "faq"`. Проверьте актуальность ответов о ценах и качестве таджикского языка до запуска.
- Обновите страницу, проверьте историю, затем очистите и обновите ещё раз. Отправьте одну тестовую заявку без бюджета и срока. Проверьте соответствие ID в интерфейсе, D1 и Telegram. Убедитесь, что запись имеет `notification = 'sent'`.
- Проверьте ошибки Turnstile, обрыв сети и вид основного сайта. При отказе AI кнопки заявки, портфолио и связи должны работать независимо. Пробу доставки Telegram проводите с отдельным тестовым ботом.
- После проверки дайте отдельное подтверждение на Production. Push сам может запустить деплой связанного проекта.

## Данные и доступ

- В базе хранятся только поля заявки, версия согласия, технический ID и статусы. Cron удаляет записи старше 90 дней и истёкшие счётчики. Сообщения в чате администратора Telegram очищаются отдельно. Ограничьте доступ к этому чату и Cloudflare Dashboard.
- Переписка сохраняется в браузере на 24 часа с последнего сообщения и может быть удалена кнопкой. Отдельной копии истории в D1 нет. Последние шесть сообщений отправляются в Workers AI как контекст при обращении к модели. Поля заявки к модели не передаются.
- API записи принимает только JSON с того же origin, ограничивает размер и частоту POST, проверяет Turnstile для лидов и использует параметризованные операции D1. Публичного чтения заявок нет. Widget выводит ответы как текст. Модель не получает секретов, инструментов и административных привилегий. Инструкции ограничивают её предметной областью, но ответы модели остаются вероятностными.
- Актуализируйте услуги, ориентиры и портфолио в [chat/knowledge.mjs](chat/knowledge.mjs) при изменении сайта. Поддержка ботов, приложений и автоматизации обсуждается с человеком без обещаний цены или сроков.
