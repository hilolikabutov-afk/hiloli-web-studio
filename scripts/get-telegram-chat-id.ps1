#Requires -Version 7.0
[CmdletBinding()]
param(
    [string] $MatchText
)

$ErrorActionPreference = 'Stop'
$VerbosePreference = 'SilentlyContinue'
$DebugPreference = 'SilentlyContinue'
$ProgressPreference = 'SilentlyContinue'

function Select-SomonTelegramChat {
    param([object[]] $Updates, [string] $ExactText)

    $seen = [System.Collections.Generic.HashSet[long]]::new()
    foreach ($update in $Updates) {
        foreach ($message in @($update.message, $update.channel_post)) {
            if ($null -eq $message.chat) { continue }
            if ($ExactText -and $message.text -cne $ExactText) { continue }
            [long] $id = 0
            if (-not [long]::TryParse([string] $message.chat.id, [ref] $id) -or $id -eq 0) { continue }
            if (-not $seen.Add($id)) { continue }
            $type = switch ($message.chat.type) {
                'private'    { 'личный чат' }
                'group'      { 'группа' }
                'supergroup' { 'супергруппа' }
                'channel'    { 'канал' }
                default      { 'чат' }
            }
            [pscustomobject] @{ Id = $id; Type = $type }
        }
    }
}

$secureToken = $null
$tokenPointer = [IntPtr]::Zero
$token = $null
$uri = $null
$http = $null
$handler = $null
$form = $null
$response = $null
$payload = $null
try {
    $secureToken = Read-Host 'Введите токен Telegram-бота (скрытый ввод)' -AsSecureString
    $tokenPointer = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureToken)
    $token = [System.Runtime.InteropServices.Marshal]::PtrToStringBSTR($tokenPointer).Trim()
    if ($token -cnotmatch '\A[0-9]{3,20}:[A-Za-z0-9_-]{20,128}\z') {
        Write-Warning 'Формат токена неверный. Скопируйте токен целиком из BotFather.'
        exit 1
    }

    # Bot API requires the token in the HTTPS URL path. Never print this URI or the raw response.
    $uri = [uri]::new('https://api.telegram.org/bot' + $token + '/getUpdates')
    $handler = [System.Net.Http.HttpClientHandler]::new()
    $handler.AllowAutoRedirect = $false
    $http = [System.Net.Http.HttpClient]::new($handler)
    $http.Timeout = [TimeSpan]::FromSeconds(15)
    # Omit offset and allowed_updates so the script neither acknowledges updates nor changes subscriptions.
    $form = [System.Net.Http.StringContent]::new('limit=100&timeout=0',
        [System.Text.Encoding]::UTF8, 'application/x-www-form-urlencoded')
    $response = $http.PostAsync($uri, $form).GetAwaiter().GetResult()
    $code = [int] $response.StatusCode
    if (-not $response.IsSuccessStatusCode) {
        switch ($code) {
            401 { Write-Warning 'Telegram отклонил токен. Проверьте токен в BotFather.' }
            404 { Write-Warning 'Telegram отклонил запрос. Проверьте, что токен скопирован целиком.' }
            409 { Write-Warning 'Конфликт getUpdates. У бота может быть активный webhook или другой процесс, который читает обновления.' }
            429 { Write-Warning 'Telegram временно ограничил запросы. Повторите попытку позже.' }
            default { Write-Warning "Telegram вернул HTTP $code. Повторите попытку позже." }
        }
        exit 1
    }

    $payload = $response.Content.ReadAsStringAsync().GetAwaiter().GetResult() | ConvertFrom-Json
    if ($payload.ok -ne $true) {
        Write-Warning 'Telegram не подтвердил запрос getUpdates.'
        exit 1
    }
    $chats = @(Select-SomonTelegramChat -Updates $payload.result -ExactText $MatchText)
    if ($chats.Count -eq 0) {
        Write-Warning 'Подходящих обновлений нет. Отправьте боту свежее сообщение из нужного чата и запустите скрипт снова.'
        exit 2
    }
    if ($chats.Count -gt 1) {
        Write-Warning 'Найдено несколько чатов. Для точного выбора отправьте уникальный текст из нужного чата и повторите запуск с -MatchText.'
    }
    foreach ($chat in $chats) {
        Write-Output ('TELEGRAM_CHAT_ID={0} ({1})' -f $chat.Id, $chat.Type)
    }
}
catch {
    Write-Warning 'Не удалось получить ответ Telegram. Проверьте интернет и повторите попытку. Технические детали запроса скрыты.'
    exit 1
}
finally {
    if ($response) { $response.Dispose() }
    if ($form) { $form.Dispose() }
    if ($http) { $http.Dispose() } elseif ($handler) { $handler.Dispose() }
    if ($tokenPointer -ne [IntPtr]::Zero) {
        [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($tokenPointer)
    }
    if ($secureToken) { $secureToken.Dispose() }
    $token = $null
    $uri = $null
    $payload = $null
}
