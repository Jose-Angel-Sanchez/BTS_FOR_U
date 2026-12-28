# BTS Backend API

API independiente con un feed guardado en KV. El sitio principal no depende de ella: usa `/api/bts-images`.

## Endpoints

- `GET /api/health`
- `GET /api/feed?page=0&size=36&member=jungkook`
- `POST /api/refresh` (o `GET /api/refresh` para cron)

## Variables de entorno (Vercel)

- `KV_REST_API_URL`
- `KV_REST_API_TOKEN`
- `KV_REST_API_READ_ONLY_TOKEN` (opcional)
- `CRON_SECRET` (recomendado para proteger `/api/refresh`)
- `API_REFRESH_TOKEN` (token alterno manual para refresh)

## Deploy en Vercel

1. Crea un proyecto nuevo en Vercel apuntando a esta carpeta: `backend_api`.
2. Configura las variables de entorno.
3. Verifica cron activo (`/api/refresh` una vez al día, el máximo del plan Hobby).

## Seguridad

`/api/refresh` requiere header:

- `Authorization: Bearer <CRON_SECRET o API_REFRESH_TOKEN>`

Vercel Cron enviará automáticamente el header con `CRON_SECRET`.
