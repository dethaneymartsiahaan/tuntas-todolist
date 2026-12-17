# Tuntas (To-Do List Full-Stack)

Aplikasi to-do list satu pengguna (tanpa autentikasi) untuk kebutuhan tugas/skripsi GDGoC UNSRI (Soal 3). Frontend React + Vite + Tailwind, backend Express + Node.js dengan persistensi JSON atomik.

## Deskripsi singkat
- CRUD task (judul, catatan, tenggat, prioritas, kategori, status selesai).
- Halaman Hari Ini (`/`) dengan progres harian, daftar Terlambat/Hari Ini, dan **Satu Hal Utama** (focus task, eksklusif).
- Quick Add pintar di client (`parseQuickAdd`) mendukung `!rendah/!sedang/!tinggi`, `#kategori` (dinormalisasi ke `Kuliah`, `Organisasi`, `Pribadi`), dan `hari ini/besok/lusa`.

## Tech stack
**Frontend (`client/`)**
- React 19, Vite (rolldown-vite), React Router
- Tailwind CSS 4 (`@tailwindcss/vite`)
- TanStack Query, Vitest + Testing Library

**Backend (`server/`)**
- Node.js, Express 5
- Validasi `zod`, CORS, Helmet, rate limit, Morgan
- Persistensi: file JSON (`server/data/tasks.json`) dengan penulisan atomik (seed dari `server/data/tasks.seed.json`)
- Dokumen API: OpenAPI di `server/openapi.yaml`, Swagger UI di `/api/docs`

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
Contoh ada di `.env.example` (root). Salin ke `.env` sesuai kebutuhan:

- `PORT` (server, default `3001`)
- `CLIENT_ORIGIN` (default `http://localhost:5173`)
- `DATA_FILE` (opsional; path file data JSON di server, default relatif ke `server`)

> **Catatan keamanan:** jangan commit file `.env` berisi rahasia. File `.env` sudah di-ignore.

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

- `GET /api/v1/health` — cek status
- `GET /api/v1/tasks` — daftar task (query: `status`, `priority`, `category`, `q`, `sort`, `dir`, `page`, `limit`, `date` sesuai implementasi)
- `GET /api/v1/tasks/:id` — detail task (ID harus UUID v4)
- `POST /api/v1/tasks` — buat task
- `PATCH /api/v1/tasks/:id` — update sebagian (termasuk `isFocus`, `done`, dll.)
- `DELETE /api/v1/tasks/:id` — hapus task
- `GET /api/v1/stats/today?date=YYYY-MM-DD` — statistik hari ini

Format respons sukses: `{ "data": ..., "meta": ... }` (untuk list). Format error: `{ "error": { "code, message, details? } }`.

Dokumentasi lengkap: buka `/api/docs` saat server berjalan.

## Catatan penting (deployment & penggunaan)
- **Penyimpanan sementara di Cloud Run / filesystem ephemeral:** file `server/data/tasks.json` dapat hilang/reset saat instance restart/redeploy. Untuk demo dapat diterima; untuk produksi disarankan migrasi ke DB/volume persist. Set **max instances = 1** jika tetap memakai file agar tidak inkonsisten antar instance.
- **Single-user, tanpa login:** siapa pun yang mengakses instance yang sama berbagi data yang sama.
- **Jangan commit** `.env` dan `server/data/tasks.json` (sudah di-ignore oleh `.gitignore`).
