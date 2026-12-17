# Tuntas (To-Do List Full-Stack)

Aplikasi to-do list multi-akun dengan autentikasi Supabase (email & kata sandi, plus Google OAuth) untuk kebutuhan tugas/skripsi GDGoC UNSRI (Soal 3). Frontend React + Vite + Tailwind, backend Express + Node.js dengan Supabase Postgres atau fallback JSON atomik untuk lokal.

## Deskripsi singkat
- CRUD task (judul, catatan, tenggat, prioritas, kategori, status selesai).
- Halaman Hari Ini (`/`) dengan progres harian, daftar Terlambat/Hari Ini, dan **Satu Hal Utama** (focus task, eksklusif).
- Quick Add pintar di client (`parseQuickAdd`) mendukung `!rendah/!sedang/!tinggi`, `#kategori` (dinormalisasi ke `Kuliah`, `Organisasi`, `Pribadi`), dan `hari ini/besok/lusa`.

## Tech stack
**Frontend (`client/`)**
- React 19, Vite (rolldown-vite), React Router
- Tailwind CSS 4 (`@tailwindcss/vite`)
- TanStack Query, Vitest + Testing Library
- Supabase Auth (`@supabase/supabase-js`) untuk sesi dan OAuth

**Backend (`server/`)**
- Node.js, Express 5
- Validasi `zod`, CORS, Helmet, rate limit, Morgan
- Autentikasi Bearer Supabase middleware, `req.user` dipakai untuk isolasi data per akun
- Persistensi: Supabase Postgres (RLS + filter `user_id`) atau fallback file JSON atomik (`server/data/tasks.json`, seed dari `server/data/tasks.seed.json`)
- Dokumen API: OpenAPI di `server/openapi.yaml`, Swagger UI di `/api/docs`
- Contoh env: `.env.example` di root dan `server/.env.example`

## Struktur folder (ringkas)
```
.
├── client/                 # Aplikasi React
│   ├── src/api, components, hooks, lib, pages, styles, test
│   └── vite.config.js
├── server/                 # API Express
│   ├── data/               # tasks.seed.json (tracked), tasks.json (ignored)
│   ├── src/                # app.js, server.js, routes/controllers/services/repositories/validators/middlewares
│   ├── tests/              # Vitest + Supertest
│   └── openapi.yaml
├── docs/                   # PRD, ai-log, desain
├── .env.example
└── README.md
```

## Variabel lingkungan
Contoh ada di `.env.example` (root) dan `server/.env.example`. Salin ke `.env` sesuai kebutuhan.

**Server** (dibaca dari `server/.env`, root `.env`, atau process env):
- `PORT` (default `3001`)
- `CLIENT_ORIGIN` (default `http://localhost:5173`) - dipakai CORS
- `DATA_FILE` (opsional; path file data JSON, default relatif ke `server`)
- `SUPABASE_URL` - URL project Supabase
- `SUPABASE_SERVICE_ROLE_KEY` - kunci service role (server-only, jangan diekspos ke client)
- `SUPABASE_ANON_KEY` (opsional) - dipakai sebagai fallback verifikasi token bila service role tidak diisi

**Client** (dibaca Vite dari `client/.env` atau process env; harus diawali `VITE_`):
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Contoh ringkas:
```env
# server/.env
PORT=3001
CLIENT_ORIGIN=http://localhost:5173
SUPABASE_URL=https://<project>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>

# client/.env
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-key>
```

Untuk mode Supabase, jalankan SQL di `docs/supabase-schema.sql` di SQL Editor Supabase agar tabel `tasks`, foreign key `user_id`, dan RLS policy aktif.

> **Catatan keamanan:** jangan commit file `.env` berisi rahasia. File `.env` sudah di-ignore. Service role key hanya untuk server.

## Menjalankan secara lokal (dari nol)
### Prasyarat
- Node.js 24+ direkomendasikan (lihat `engines` di `server/package.json` / `client/package.json`).

### 1) Backend (server)
```bash
cd server
npm install
# opsional: salin env
# cp ../.env.example ../.env  (atau buat .env di root)
npm run dev
```
- API base: `http://localhost:3001/api/v1`
- Swagger UI: `http://localhost:3001/api/docs`
- Health: `GET http://localhost:3001/api/v1/health`

Pada pertama kali jalan (jika `server/data/tasks.json` belum ada), data di-seed dari `server/data/tasks.seed.json`.

### 2) Frontend (client)
Di terminal lain:
```bash
cd client
npm install
npm run dev
```
- Buka URL yang ditampilkan Vite (default `http://localhost:5173`).

Client memakai proxy Vite `/api` ke `http://localhost:3001` (lihat `client/vite.config.js`). Pastikan `CLIENT_ORIGIN` di server mengizinkan origin client.

## Perintah pengujian & kualitas
**Server**
```bash
cd server
npm run lint
npm test
```

**Client**
```bash
cd client
npm run lint
npm test
npm run build
```

## Ringkasan endpoint API (utama)
Base path: `/api/v1` (kecuali Swagger di `/api/docs`).

Semua endpoint `/api/v1/tasks*` dan `/api/v1/stats*` wajib menyertakan header `Authorization: Bearer <access_token>` dari sesi Supabase. Client mengirimnya otomatis lewat `client/src/api/httpClient.js`.

- `GET /api/v1/health` — cek status (publik)
- `GET /api/v1/tasks` — daftar task (query: `status`, `priority`, `category`, `q`, `sort`, `dir`, `page`, `limit`, `date` sesuai implementasi)
- `GET /api/v1/tasks/:id` — detail task (ID harus UUID v4)
- `POST /api/v1/tasks` — buat task
- `PATCH /api/v1/tasks/:id` — update sebagian (termasuk `isFocus`, `done`, dll.)
- `DELETE /api/v1/tasks/:id` — hapus task
- `GET /api/v1/stats/today?date=YYYY-MM-DD` — statistik hari ini

Format respons sukses: `{ "data": ..., "meta": ... }` (untuk list). Format error: `{ "error": { "code, message, details? } }`.

Dokumentasi lengkap: buka `/api/docs` saat server berjalan.

## Catatan penting (deployment & penggunaan)
- **Autentikasi & isolasi data:** setiap task dimiliki oleh `user_id` dari akun Supabase. Server memverifikasi Bearer token dan repository memfilter data per akun.
- **Penyimpanan sementara di Cloud Run / filesystem ephemeral:** file `server/data/tasks.json` dapat hilang/reset saat instance restart/redeploy. Untuk demo dapat diterima; untuk produksi pakai Supabase Postgres + RLS. Set **max instances = 1** jika tetap memakai file agar tidak inkonsisten antar instance.
- **Google OAuth & verifikasi email:** atur redirect URL di Supabase Auth agar mengarah ke origin client (`http://localhost:5173` untuk lokal) dan domain produksi Anda.
- **Jangan commit** `.env` dan `server/data/tasks.json` (sudah di-ignore oleh `.gitignore`). Service role key hanya di server.
