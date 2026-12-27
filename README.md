# Sellora Node API

Node.js/Express/PostgreSQL/Sequelize port of the existing Sellora PHP API. The PHP source remains untouched.

## Features

- Owner registration and login
- JWT access tokens and hashed rotating refresh tokens
- Owner/staff authorization
- CRUD and search for categories, products, live sessions, staff and orders
- Order stock reservation and transactional creation
- Rekap revenue and order data
- NVIDIA Nemotron chatbot at `POST /api/chatbot`
- Swagger UI at `/api-docs`
- PostgreSQL migration for Supabase

## Setup

```powershell
cd node-api
npm install
Copy-Item .env.example .env
npm start
```

The migration has been run only against the configured new Supabase database. Never run it against the old MySQL database.

## Environment variables

- `PORT`: HTTP port, default 3000
- `POSTGRES_URL`: Supabase pooler PostgreSQL URL
- `JWT_SECRET`: long random secret
- `ACCESS_TOKEN_EXPIRE`: access-token lifetime, default `15m`
- `REFRESH_TOKEN_DAYS`: refresh-token lifetime, default `7`
- `NVIDIA_API_KEY`: server-only NVIDIA API key
- `NVIDIA_MODEL`: for example `nvidia/nemotron-3.5-lightning-30b-a3b`
- `CORS_ORIGIN`: allowed origin
- `SUPABASE_URL`: Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY`: server-only service-role key; never expose it to clients
- `SUPABASE_STORAGE_BUCKET`: private/public Storage bucket name, default `produk`

Production PostgreSQL SSL is enabled automatically when `NODE_ENV=production`.

## API usage

Register and login through `/api/auth/register` and `/api/auth/login`. Send the returned access token as `Authorization: Bearer <token>`. Refresh and logout accept `{ "refresh_token": "..." }`. The chatbot accepts `{ "message": "..." }` and never writes application data.

All responses use `{ success, message, data }`; errors use `{ success: false, message }`.

## Endpoint list

Public authentication endpoints:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`

Protected resource endpoints:

- `GET|POST /api/kategori`
- `GET|PUT|DELETE /api/kategori/:id`
- `GET|POST /api/produk`
- `GET|PUT|DELETE /api/produk/:id`
- `POST /api/produk/:id/foto`
- `GET|POST /api/sesi-live`
- `GET|PUT|DELETE /api/sesi-live/:id`
- `GET|POST /api/pesanan`
- `GET|PUT|DELETE /api/pesanan/:id`
- `GET|POST /api/staf` (owner only)
- `GET|PUT|DELETE /api/staf/:id` (owner only)
- `GET /api/rekap/ringkasan` (owner only)
- `GET /api/rekap/sesi` (owner only)
- `GET /api/rekap/produk-terlaris` (owner only)
- `POST /api/chatbot`

The browser client is the Indonesian `Tanya Sellora` chatbot in `public/`. It uses only login, logout and chatbot API calls, keeps tokens in memory, and renders model output as text.

## Migration

`migrations/001-create-schema.sql` defines the six Sellora tables and was executed against the new Supabase database. Review the migration before using another database.

## Progress log

- 2026-12-14: setup project Node.js, Express, Sequelize dan struktur API
- 2026-12-15: porting autentikasi, JWT, refresh token dan role owner/staf
- 2026-12-16: porting kategori, produk dan sesi live dengan CRUD dan search
- 2026-12-17: porting pesanan dengan transaksi dan aturan stok
- 2026-12-18: menambahkan rekap dan pengecekan dependency
- 2026-12-19: menambahkan Swagger dan migration PostgreSQL
- 2026-12-20: memindahkan upload foto produk ke Supabase Storage
- 2026-12-21: menambahkan chatbot NVIDIA Nemotron dengan rate limit dan timeout
- 2026-12-22: membuat halaman Tanya Sellora
- 2026-12-23: menambahkan E2E test untuk CRUD, role, stok dan chatbot
- 2026-12-24: memperbaiki response mapping dan authorization
- 2026-12-25: memperbaiki koneksi PostgreSQL Vercel dan upload JPG
- 2026-12-26: menyelesaikan UI chatbot dan proses berpikir terpisah
- 2026-12-27: final testing, responsive review dan dokumentasi

## Testing

Run the full local E2E test against the configured Supabase database:

```powershell
npm start
node tests/e2e.js
```

The test creates uniquely named owner, staff, category, product, session and order records. It covers CRUD and search for the five resources, order update/cancel/insufficient-stock behavior, dependency deletion errors, JPG upload, no-token and invalid-token checks, and staff authorization. It prints the response body when a request fails. Chatbot model invocation requires `NVIDIA_API_KEY`.

## Vercel

`vercel.json` points Vercel to `src/app.js`, which exports the Express app. Static chatbot assets are in `public/` and `/api-docs` is served by the same function. Product files use Supabase Storage because Vercel filesystem storage is not persistent. Configure `POSTGRES_URL`, `JWT_SECRET`, `NVIDIA_API_KEY`, `NVIDIA_MODEL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET`, and `CORS_ORIGIN` in the Vercel project.

## Links

- Repository: https://github.com/bimmbim/0015_Sellora_PWS
- Production URL: [ISI_URL_VERCEL_SETELAH_DEPLOY]
- API documentation: [ISI_URL_VERCEL_SETELAH_DEPLOY]/api-docs
- Supabase project: [ISI_LINK_SUPABASE_PROJECT]

## Deployment

Configure the `node-api` directory as the Vercel project root, set the environment variables in Vercel, and use the Supabase pooler URL. Do not deploy until the database migration and endpoint smoke tests pass.
