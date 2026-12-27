# Sellora API (PWS)

REST API Sellora untuk membantu penjual kecil mencatat produk, mengelola sesi live streaming, mencatat pesanan, memantau stok, dan melihat ringkasan omzet.

Project ini merupakan porting backend Sellora dari project Mobile App Development ke Node.js untuk memenuhi kebutuhan Project Akhir Pengembangan Web Service (PWS) 2026. Source PHP lama tetap dipertahankan di luar folder `node-api`.

## Informasi Project

| Item | Isi |
| --- | --- |
| Nama project | Sellora API |
| Pemilik | Bima Baraja |
| NIM | 20240140015 |
| Kelas | B |
| Repository | https://github.com/bimmbim/0015_Sellora_PWS |
| URL API production | https://0015-sellora-pws-mu.vercel.app/health |
| Web Tanya Sellora | https://0015-sellora-pws-mu.vercel.app |
| Swagger UI | https://0015-sellora-pws-mu.vercel.app/api-docs |
| Database | PostgreSQL melalui Supabase |

## Teknologi

| Kebutuhan | Teknologi |
| --- | --- |
| Server | Node.js, Express |
| Database | PostgreSQL, Supabase |
| ORM | Sequelize |
| Authentication | JWT access token dan refresh token |
| Password | bcryptjs |
| Validasi upload | Multer, MIME checking dan batas ukuran file |
| Penyimpanan foto | Supabase Storage |
| Chatbot | NVIDIA Nemotron melalui OpenAI-compatible API |
| Rate limiting | express-rate-limit |
| Dokumentasi | OpenAPI 3 dan Swagger UI |
| Frontend | HTML, CSS dan JavaScript tanpa framework |
| Testing | Node E2E test dan syntax check |
| Deployment | Vercel dan Supabase |

## Fitur Utama

### Autentikasi dan akun

- Register owner
- Login
- JWT access token
- Refresh token acak yang disimpan sebagai hash SHA-256
- Refresh token rotation
- Logout dan pencabutan refresh token
- Password disimpan menggunakan bcrypt

### Role

- `owner`: akses penuh ke resource dan rekap
- `staf`: dapat membaca kategori, produk dan sesi live, serta membuat/mengubah pesanan
- Staff tidak dapat mengelola master data, menghapus pesanan, mengelola staff, atau membuka rekap owner

### Resource utama

- Kategori
- Produk dan stok
- Sesi live TikTok atau Shopee
- Pesanan
- Staff
- Rekap omzet dan produk terlaris

### Chatbot dan web client

- `POST /api/chatbot` untuk Asisten Sellora
- Dilindungi JWT
- Model NVIDIA Nemotron
- Jawaban dibatasi pada konteks aplikasi Sellora
- Tidak melakukan operasi tulis ke database
- Rate limit 10 pesan per menit
- Input maksimal 2.000 karakter
- Timeout request 20 detik
- Proses berpikir dan jawaban akhir dikirim sebagai field terpisah
- Web Tanya Sellora tersedia dari folder `public/`
- Access token pada web hanya disimpan di memory

### Upload foto produk

- JPG atau PNG
- Maksimal 2 MB
- MIME diperiksa dari isi file
- File disimpan pada Supabase Storage
- Tidak menggunakan filesystem lokal agar aman pada Vercel

## Struktur Project

```text
node-api/
├── migrations/
│   └── 001-create-schema.sql
├── public/
│   ├── index.html
│   ├── chatbot.css
│   └── chatbot.js
├── src/
│   ├── app.js
│   ├── config.js
│   ├── models/
│   ├── middleware/
│   ├── routes/
│   └── utils/
├── tests/
│   └── e2e.js
├── .env.example
├── package.json
├── vercel.json
└── README.md
```

Alur request utama:

```text
Express app → middleware auth/rate limit → route → Sequelize model → PostgreSQL
```

## Menjalankan Secara Lokal

Prasyarat:

- Node.js versi LTS
- Database PostgreSQL baru atau project Supabase
- NVIDIA API key jika ingin menjalankan chatbot

Install dependency:

```powershell
cd node-api
npm install
Copy-Item .env.example .env
```

Isi `.env` secara lokal. Jangan commit file ini.

```env
NODE_ENV=development
PORT=3000
POSTGRES_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE
JWT_SECRET=ganti-dengan-secret-panjang
ACCESS_TOKEN_EXPIRE=15m
REFRESH_TOKEN_DAYS=7
NVIDIA_API_KEY=isi-di-lokal-saja
NVIDIA_MODEL=nvidia/nemotron-3.5-lightning-30b-a3b
CORS_ORIGIN=*
SUPABASE_URL=https://PROJECT.supabase.co
SUPABASE_SERVICE_ROLE_KEY=server-only-key
SUPABASE_STORAGE_BUCKET=produk
```

Migration dijalankan hanya pada database Supabase baru:

```powershell
node -e "require('dotenv').config(); const fs=require('fs'); const {Client}=require('pg'); (async()=>{const c=new Client({connectionString:process.env.POSTGRES_URL,ssl:{rejectUnauthorized:false}}); await c.connect(); await c.query(fs.readFileSync('migrations/001-create-schema.sql','utf8')); await c.end(); console.log('Migration selesai')})().catch(e=>{console.error(e.message);process.exit(1)})()"
```

Jalankan server:

```powershell
npm start
```

Alamat lokal:

```text
Web: http://localhost:3000
API: http://localhost:3000/api
Swagger: http://localhost:3000/api-docs
Health: http://localhost:3000/health
```

## Daftar Endpoint

### Auth publik

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| POST | `/api/auth/register` | Membuat owner |
| POST | `/api/auth/login` | Login dan memperoleh token |
| POST | `/api/auth/refresh` | Rotasi refresh token |
| POST | `/api/auth/logout` | Menghapus refresh token |

### Kategori

| Method | Endpoint | Akses |
| --- | --- | --- |
| GET | `/api/kategori?search=` | Owner/staf |
| GET | `/api/kategori/:id` | Owner/staf |
| POST | `/api/kategori` | Owner |
| PUT | `/api/kategori/:id` | Owner |
| DELETE | `/api/kategori/:id` | Owner |

### Produk

| Method | Endpoint | Akses |
| --- | --- | --- |
| GET | `/api/produk?search=&kategori_id=&page=&limit=` | Owner/staf |
| GET | `/api/produk/:id` | Owner/staf |
| POST | `/api/produk` | Owner |
| PUT | `/api/produk/:id` | Owner |
| DELETE | `/api/produk/:id` | Owner |
| POST | `/api/produk/:id/foto` | Owner |

Field upload foto adalah `foto` dengan format multipart form-data.

### Sesi live

| Method | Endpoint | Akses |
| --- | --- | --- |
| GET | `/api/sesi-live?search=&platform=&status=` | Owner/staf |
| GET | `/api/sesi-live/:id` | Owner/staf |
| POST | `/api/sesi-live` | Owner |
| PUT | `/api/sesi-live/:id` | Owner |
| DELETE | `/api/sesi-live/:id` | Owner |

### Pesanan

| Method | Endpoint | Akses |
| --- | --- | --- |
| GET | `/api/pesanan?search=&sesi_id=&page=&limit=` | Owner/staf |
| GET | `/api/pesanan/:id` | Owner/staf |
| POST | `/api/pesanan` | Owner/staf |
| PUT | `/api/pesanan/:id` | Owner/staf |
| DELETE | `/api/pesanan/:id` | Owner |

Saat order dibuat, produk dikunci menggunakan transaction, harga satuan disimpan, total dihitung, dan stok dikurangi. Order yang dibatalkan mengembalikan stok sesuai aturan bisnis.

### Staff

| Method | Endpoint | Akses |
| --- | --- | --- |
| GET | `/api/staf?search=` | Owner |
| GET | `/api/staf/:id` | Owner |
| POST | `/api/staf` | Owner |
| PUT | `/api/staf/:id` | Owner |
| DELETE | `/api/staf/:id` | Owner |

### Rekap

| Method | Endpoint | Akses |
| --- | --- | --- |
| GET | `/api/rekap/ringkasan` | Owner |
| GET | `/api/rekap/sesi` | Owner |
| GET | `/api/rekap/produk-terlaris` | Owner |

### Chatbot

| Method | Endpoint | Akses |
| --- | --- | --- |
| POST | `/api/chatbot` | Owner/staf dengan JWT |

Body:

```json
{
  "message": "Bagaimana cara membuat pesanan?"
}
```

Response chatbot menyediakan `reply` dan `thinking`. Web menampilkan `thinking` secara tertutup melalui tombol `+ Proses berpikir`.

## Format Response

Success:

```json
{
  "success": true,
  "message": "Berhasil",
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "message": "Pesan error"
}
```

Status yang digunakan meliputi `200`, `201`, `400`, `401`, `403`, `404`, `405`, `500`, `502` dan `503` sesuai kondisi endpoint.

## Swagger

Swagger UI tersedia pada:

```text
http://localhost:3000/api-docs
```

URL production:

```text
https://0015-sellora-pws-mu.vercel.app/api-docs
```

Swagger mendokumentasikan auth, resource CRUD, upload foto, rekap dan chatbot.

## Pengujian

Jalankan syntax check dan E2E test:

```powershell
npm test
node --check src/routes/chatbot.js
node --check public/chatbot.js
npm start
node tests/e2e.js
```

E2E test membuat data unik dan menguji:

- Register, login, refresh, logout dan reuse token lama
- CRUD dan search kategori, produk, sesi live, pesanan dan staff
- Update, cancel dan insufficient stock
- Dependency deletion
- JPG upload
- Owner, staff, no token dan invalid token
- Batas input chatbot

Test E2E membutuhkan database Supabase yang telah dimigrasikan. Test chatbot membutuhkan `NVIDIA_API_KEY`.

## Deployment Vercel

Project root Vercel adalah folder `node-api`. File `vercel.json` menunjuk ke `src/app.js`, yang mengekspor Express app.

Set environment variables berikut pada Vercel:

```text
POSTGRES_URL
JWT_SECRET
ACCESS_TOKEN_EXPIRE
REFRESH_TOKEN_DAYS
NVIDIA_API_KEY
NVIDIA_MODEL
SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY
SUPABASE_STORAGE_BUCKET
CORS_ORIGIN
```

PostgreSQL production menggunakan SSL. Upload produk menggunakan Supabase Storage karena filesystem Vercel tidak persistent.

## Progress Mingguan

- 14 Desember 2026: setup project Node.js, Express, Sequelize dan struktur API.
- 15 Desember 2026: autentikasi JWT, bcrypt, refresh token dan role owner/staf.
- 16 Desember 2026: kategori, produk dan sesi live dengan CRUD dan search.
- 17 Desember 2026: pesanan, transaction, penguncian stok dan pembatalan.
- 18 Desember 2026: rekap omzet dan pengecekan dependency.
- 19 Desember 2026: migration PostgreSQL dan Swagger.
- 20 Desember 2026: upload foto produk ke Supabase Storage.
- 21 Desember 2026: chatbot Nemotron, timeout dan rate limit.
- 22 Desember 2026: web Tanya Sellora.
- 23 Desember 2026: E2E test dan authorization matrix.
- 24 Desember 2026: response mapping dan perbaikan dependency checks.
- 25 Desember 2026: perbaikan koneksi PostgreSQL Vercel dan JPG upload.
- 26 Desember 2026: proses berpikir chatbot dan responsive UI.
- 27 Desember 2026: final testing, review UI dan dokumentasi.
