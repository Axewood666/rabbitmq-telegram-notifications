# Быстрый старт (Docker)

```bash
# 1. Скопировать конфиг и заменить telegram token
cp .env.example .env

# 3. Запустить
docker compose up --build

# Сервисы:
#   Producer API:        http://localhost:3000
#   Swagger UI:          http://localhost:3000/api/docs
#   Producer health:     http://localhost:3000/health
#   Consumer health:     http://localhost:3001/health
```

## API — Producer

### POST /api/v1/notifications

Принимает событие уведомления и публикует в RabbitMQ.

**Request:**
```bash
curl -X POST http://localhost:3000/api/v1/notifications \
  -H "Content-Type: application/json" \
  -d '{
    "chatId": "123456789",
    "text": "Hello from notification service!",
    "metadata": { "source": "order-service", "orderId": "ORD-001" }
  }'
```

**Response `202 Accepted`:**
```json
{ "id": "550e8400-e29b-41d4-a716-446655440000", "status": "accepted" }
```

**Swagger UI:** `http://localhost:3000/api/docs`

## Конфиги

| Переменная | По умолчанию | Описание |
|---|---|---|
| `RABBITMQ_URI` | — | URI подключения к RabbitMQ (обязательно) |
| `TELEGRAM_BOT_TOKEN` | — | Токен бота Telegram (обязательно для consumer) |
| `TELEGRAM_API_BASE_URL` | `https://api.telegram.org` | Базовый URL Telegram API |
| `HTTP_PORT` | 3000 / 3001 | Порт HTTP-сервера |
| `PUBLISH_RETRY_ATTEMPTS` | 3 | Кол-во попыток публикации при ошибке |
| `PUBLISH_RETRY_BACKOFF_MS` | 200 | Начальная задержка backoff (мс) |
| `MAX_RETRY_COUNT` | 3 | Макс. ретраев доставки сообщения |
| `RETRY_TTL_MS` | 5000 | Задержка перед повтором доставки (мс) |
| `IDEMPOTENCY_TTL_MS` | 3600000 | TTL кэша идемпотентности (мс) |
| `PREFETCH_COUNT` | 10 | Prefetch consumer канала |
| `LOG_LEVEL` | info | Уровень логов (trace/debug/info/warn/error) |
| `NODE_ENV` | production | Окружение (development — pretty logs) |