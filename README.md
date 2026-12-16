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

Do not run the migration until a separate Supabase project has been supplied. Never reuse the old MySQL database.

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

## Migration

`migrations/001-create-schema.sql` is prepared but intentionally not executed. Run it only against the new Supabase database after reviewing it.

## Progress log

- 2026-12-27: audited the PHP API and created the isolated Node.js project
- 2026-12-27: added Sequelize models, PostgreSQL migration, auth, CRUD routes and chatbot foundation
- 2026-12-27: added transactional order creation, pagination and project documentation
- 2026-12-27: moved product photos to Supabase Storage and verified a generated PNG upload through the API
- 2026-12-27: verified owner registration/login, category/product/live-session/order list routes, owner staff creation, staff rekap denial, Swagger and chatbot

## Diagrams

### ERD

```mermaid
erDiagram
  USERS ||--o{ REFRESH_TOKENS : owns
  USERS ||--o{ SESI_LIVE : creates
  USERS ||--o{ PESANAN : records
  KATEGORI ||--o{ PRODUK : contains
  PRODUK ||--o{ PESANAN : ordered
  SESI_LIVE ||--o{ PESANAN : contains
  USERS { int id string nama string email string role }
  KATEGORI { int id string nama_kategori }
  PRODUK { int id int kategori_id string nama int harga int stok }
  SESI_LIVE { int id int user_id string judul string platform date tanggal string status }
  PESANAN { int id int sesi_live_id int produk_id int user_id int jumlah int total_harga string status_pesanan }
  REFRESH_TOKENS { int id int user_id string token_hash datetime expires_at }
```

### Use Case

```mermaid
flowchart LR
  Owner[Owner] --> Auth[Register/Login/Refresh/Logout]
  Staff[Staff] --> Auth
  Owner --> Manage[Manage categories, products, live sessions and staff]
  Staff --> Read[Read catalog and live sessions]
  Owner --> Orders[Manage orders and stock]
  Staff --> Orders
  Owner --> Reports[View revenue reports]
  Owner --> Chat[Ask protected Sellora chatbot]
  Staff --> Chat
  Chat --> NVIDIA[NVIDIA Nemotron API]
```

## Testing

Current local tests are syntax and dependency checks. Full endpoint tests require the new Supabase database. Chatbot model invocation requires `NVIDIA_API_KEY`.

## Deployment

Configure the `node-api` directory as the Vercel project root, set the environment variables in Vercel, and use the Supabase pooler URL. Do not deploy until the database migration and endpoint smoke tests pass.
