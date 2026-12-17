# Tuntas (To-Do List Full-Stack)

Aplikasi to-do list multi-akun dengan autentikasi Supabase (email & kata sandi, plus Google OAuth) untuk GDGoC UNSRI (Soal 3). Frontend dibangun dengan React + Vite + Tailwind CSS, dan backend dibangun dengan Express + Node.js menggunakan Supabase Postgres (atau fallback file JSON atomik untuk pengembangan lokal).

**Live Production:** [https://tuntas-list.vercel.app](https://tuntas-list.vercel.app)

## Fitur Utama
- **Autentikasi Supabase:** daftar dan masuk dengan email & kata sandi atau Google OAuth, lengkap dengan verifikasi email, lupa kata sandi, dan isolasi data per akun (`user_id`).
- **CRUD Task:** tambah, tampilkan, ubah (judul, catatan, tenggat, prioritas, kategori, status selesai), dan hapus task dengan konfirmasi ringan (*Urungkan*).
- **Smart Quick-Add:** tambah cepat di client (`parseQuickAdd`) yang mendeteksi `!rendah`/`!sedang`/`!tinggi`, `#kategori` (`Kuliah`, `Organisasi`, `Pribadi`), serta tenggat `hari ini`/`besok`/`lusa`.
- **Cincin Progres Harian:** visualisasi persentase penyelesaian task hari ini pada halaman Hari Ini (`/`).
- **Mode Fokus Satu Hal Utama:** tandai satu task aktif sebagai prioritas utama hari ini.
- **Pilihan Kategori Siap Pencet:** tombol pilihan cepat `Kuliah`, `Organisasi`, dan `Pribadi` di form tambah/edit task, tetap mendukung input kategori kustom.
- **Tuntas Asisten (AI Assistant):** asisten chat berbasis Gemini untuk membantu meninjau prioritas, task terlambat, dan ritme kerja harian.
- **Tampilan Mobile-Responsive:** dirancang nyaman dari layar ponsel (`360px` sampai `430px`) hingga desktop, mendukung mode terang dan mode gelap.

## Tech Stack
**Frontend (`client/`)**
- React 19, Vite (rolldown-vite), React Router
- Tailwind CSS 4 (`@tailwindcss/vite`)
- TanStack Query, Vitest + Testing Library
- Supabase Auth (`@supabase/supabase-js`) untuk sesi dan Google OAuth

**Backend (`server/`)**
- Node.js, Express 5
- Validasi `zod`, CORS, Helmet, rate limit, Morgan
- Autentikasi Bearer token Supabase melalui middleware `requireAuth`
- Persistensi: Supabase Postgres (RLS + filter `user_id`) atau fallback file JSON atomik (`server/data/tasks.json`, seed dari `server/data/tasks.seed.json`)
- **AI Assistant (Tuntas Asisten):** endpoint `POST /api/v1/ai/chat` menggunakan Gemini REST API dengan model default `gemini-3.5-flash-lite` dan dukungan rotasi API key (`GEMINI_API_KEY`, `GEMINI_API_KEY_2`, `GEMINI_API_KEY_3`) saat terjadi rate limit (`429`)
- Dokumen API: OpenAPI di `server/openapi.yaml`, Swagger UI di `/api/docs`

## Struktur Folder (Ringkas)
```text
.
├── api/                    # Serverless entry untuk Vercel
├── client/                 # Aplikasi React
│   ├── public/             # Aset statis (logo-tuntas.png, ikon)
│   ├── src/                # api, components, contexts, hooks, lib, pages, styles, test
│   └── vite.config.js
├── server/                 # API Express
│   ├── data/               # tasks.seed.json (tracked), tasks.json (ignored)
│   ├── src/                # app.js, server.js, config, routes, controllers, services, repositories, validators, middlewares
│   ├── tests/              # Vitest + Supertest
│   └── openapi.yaml
├── docs/                   # PRD, ai-log, skema SQL, referensi desain
├── .env.example
└── README.md
```

## Variabel Lingkungan
Contoh konfigurasi tersedia di `.env.example` (root) dan `server/.env.example`. Salin ke `.env` sesuai kebutuhan.

**Server** (dibaca dari `server/.env`, root `.env`, atau environment sistem):
- `PORT` (default `3001`)
- `CLIENT_ORIGIN` (default `http://localhost:5173`) - origin yang diizinkan oleh CORS
- `DATA_FILE` (opsional) - path file data JSON lokal
- `SUPABASE_URL` - URL project Supabase
- `SUPABASE_SERVICE_ROLE_KEY` - kunci service role (khusus server, jangan diekspos ke client)
- `SUPABASE_ANON_KEY` (opsional) - fallback verifikasi token bila service role tidak diisi
- `GEMINI_API_KEY` - API key utama Gemini untuk Tuntas Asisten
- `GEMINI_API_KEY_2`, `GEMINI_API_KEY_3` (opsional) - API key cadangan untuk rotasi otomatis saat rate limit
- `GEMINI_MODEL` (default `gemini-3.5-flash-lite`) - model Gemini yang digunakan

**Client** (dibaca Vite dari `client/.env` atau environment sistem; diawali `VITE_`):
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Contoh ringkas:
```env
# server/.env
PORT=3001
CLIENT_ORIGIN=http://localhost:5173
SUPABASE_URL=https://<project>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
GEMINI_API_KEY=<gemini-api-key>
GEMINI_MODEL=gemini-3.5-flash-lite

# client/.env
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-key>
```

Untuk mode Supabase, jalankan SQL di `docs/supabase-schema.sql` pada SQL Editor Supabase agar tabel `tasks`, foreign key `user_id`, dan kebijakan RLS aktif.

> **Catatan keamanan:** jangan pernah commit file `.env` yang berisi rahasia. File `.env` sudah di-ignore oleh `.gitignore`, dan `SUPABASE_SERVICE_ROLE_KEY` hanya boleh digunakan di server.

## Menjalankan Secara Lokal
### Prasyarat
- Node.js 24+ direkomendasikan (lihat `engines` di `server/package.json` dan `client/package.json`).

### 1) Backend (`server/`)
```bash
cd server
npm install
npm run dev
```
- API base: `http://localhost:3001/api/v1`
- Swagger UI: `http://localhost:3001/api/docs`
- Health check: `GET http://localhost:3001/api/v1/health`

Jika `server/data/tasks.json` belum ada pada mode file lokal, data awal akan dibuat otomatis dari `server/data/tasks.seed.json`.

### 2) Frontend (`client/`)
Di terminal terpisah:
```bash
cd client
npm install
npm run dev
```
- Buka URL yang ditampilkan Vite (default `http://localhost:5173`).

Client menggunakan proxy Vite `/api` ke `http://localhost:3001` (lihat `client/vite.config.js`). Pastikan `CLIENT_ORIGIN` di server mengizinkan origin client.

## Pengujian & Kualitas Kode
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

## Ringkasan Endpoint API (Utama)
Base path: `/api/v1` (kecuali Swagger UI di `/api/docs`).

Seluruh endpoint `/api/v1/tasks*`, `/api/v1/stats*`, dan `/api/v1/ai*` wajib menyertakan header `Authorization: Bearer <access_token>` dari sesi Supabase. Client mengirimnya secara otomatis melalui `client/src/api/httpClient.js`.

- `GET /api/v1/health` - cek status server (publik)
- `GET /api/v1/tasks` - daftar task (mendukung query `status`, `priority`, `category`, `q`, `sort`, `dir`, `page`, `limit`, `date`)
- `GET /api/v1/tasks/:id` - detail task (ID harus UUID v4)
- `POST /api/v1/tasks` - buat task baru
- `PATCH /api/v1/tasks/:id` - perbarui sebagian field task (termasuk `isFocus`, `done`, dll.)
- `DELETE /api/v1/tasks/:id` - hapus task
- `GET /api/v1/stats/today?date=YYYY-MM-DD` - statistik progres hari ini
- `POST /api/v1/ai/chat` - kirim pesan ke Tuntas Asisten beserta riwayat percakapan

Format respons sukses: `{ "data": ..., "meta": ... }` (untuk daftar). Format error: `{ "error": { "code", "message", "details" } }`.

Dokumentasi API lengkap tersedia di `/api/docs` saat server berjalan.

## Catatan Deployment
- **Production URL:** [https://tuntas-list.vercel.app](https://tuntas-list.vercel.app)
- **Autentikasi & isolasi data:** setiap task terikat ke `user_id` milik akun Supabase. Server memverifikasi Bearer token dan repository memfilter seluruh operasi per akun.
- **Google OAuth & verifikasi email:** pastikan Redirect URL di Supabase Auth mengarah ke origin lokal (`http://localhost:5173`) dan domain produksi (`https://tuntas-list.vercel.app`).
- **Penyimpanan produksi:** gunakan Supabase Postgres + RLS untuk persistensi lintas instance. Jangan commit `.env` maupun `server/data/tasks.json`.
