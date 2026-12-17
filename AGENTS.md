# AGENTS.md — Panduan Pengembangan Aplikasi "Tuntas"

Dokumen ini adalah acuan wajib untuk setiap sesi pengembangan di repositori `Tuntas`. Baca `docs/PRD.md` dan `docs/design-reference/tuntas_design_system.md` sebelum membuat atau mengubah kode.

## 1. Gambaran Proyek & Tech Stack
Aplikasi To-Do List full-stack multi-akun berbasis **Supabase Auth** (email dan kata sandi) untuk GDGoC UNSRI Soal 3. Task terisolasi per pengguna (`user_id`).

- **Frontend (`client/`):** React 19, Vite, Tailwind CSS 4, TanStack Query, React Router (`/login`, `/register`, `/`, `/semua`, `/minggu`, `/pengaturan`), `dnd-kit`, `framer-motion`.
- **Backend (`server/`):** Node.js, Express 5, validasi `zod`, middleware autentikasi Supabase (verifikasi Bearer token), persistensi via Supabase Postgres (`taskRepository.supabase`) atau fallback file JSON atomik untuk pengembangan lokal, dokumentasi OpenAPI/Swagger UI di `/api/docs`, middleware keamanan (`helmet`, `cors`, `express-rate-limit`, `morgan`).
- **Pengujian:** Vitest + Supertest (`server/`), Vitest + Testing Library (`client/`).

## 2. Struktur Direktori Wajib
- `client/src/`: `api/`, `components/` (`ui/`, `tasks/`, `layout/`), `features/`, `hooks/`, `lib/` (`parseQuickAdd.js`, `date.js`), `pages/` (`Login.jsx`, `Register.jsx`, `Today.jsx`, `All.jsx`, `Week.jsx`, `Settings.jsx`), `styles/tokens.css`, serta `contexts/` atau `hooks/` untuk auth (mis. `AuthContext.jsx`).
- `server/src/`: `config/env.js`, `routes/`, `controllers/`, `services/`, `repositories/` (`taskRepository.js`, `taskRepository.file.js`, `taskRepository.supabase.js`), `middlewares/` (`auth.js`, `errorHandler.js`, `validate.js`, `notFound.js`), `validators/task.schema.js`, `app.js`, `server.js`.
- `server/data/`: `tasks.seed.json` (data awal), `tasks.json` (wajib di-`.gitignore`), `server/supabase-schema.sql` (catatan skema SQL + RLS).

## 3. Kontrak Backend & Kualitas API
- Base path seluruh endpoint: `/api/v1` (kecuali `/api/docs`).
- **Autentikasi (wajib):** seluruh endpoint `/api/v1/tasks*` dan `/api/v1/stats*` memerlukan header `Authorization: Bearer <access_token>` dari Supabase Auth. Middleware auth memverifikasi token lalu menempelkan `req.user` (`id`, `email`, `name`). Response `401` bila token hilang/invalid dengan body `{ "error": { "code": "UNAUTHORIZED", "message": "...", "details": [] } }`.
- Format respons sukses: `{ "data": ... }` (tambahkan `"meta": ...` untuk daftar paginasi/filter).
- Format respons error seragam: `{ "error": { "code": "...", "message": "...", "details": [...] } }` dengan status HTTP tepat (`400`, `401`, `404`, `413`, `422`, `429`, `500`).
- Arsitektur berlapis ketat: `route -> controller -> service -> repository`. Controller dilarang menyentuh filesystem; service dilarang bergantung pada objek `req`/`res` Express.
- Repository Supabase **wajib** memfilter semua operasi (`list`, `getById`, `create`, `update`, `remove`, dan agregasi stats) berdasarkan `user_id = req.user.id`. Kolom `user_id` adalah foreign key ke `auth.users(id)` dengan `on delete cascade`.
- Daftarkan `PATCH /api/v1/tasks/reorder` sebelum `PATCH /api/v1/tasks/:id` jika rute itu ada.
- Penulisan `tasks.json` (fallback file) tetap atomik (tulis file sementara lalu `rename` dengan antrean tulis berurutan).

## 3b. Arsitektur Auth (ringkas)
- Client mengambil sesi dari Supabase Auth (email dan kata sandi), menyimpan sesi di klien, lalu mengirim `Authorization: Bearer <access_token>` pada setiap request ke `/api/v1` melalui `client/src/api/httpClient.js`.
- Server memverifikasi token menggunakan konfigurasi Supabase server (lihat `.env.example`). Kredensial Supabase hanya di `.env`/variabel lingkungan, sudah di-`.gitignore`, **tidak pernah** di-commit atau diekspos ke frontend. Jangan pernah mengekspos service role key ke frontend.

## 4. Standar UI/UX, Desain & Aksesibilitas
- Referensi visual utama ada di `docs/design-reference/` (khususnya `tuntas_design_system.md` dan file `code.html` tiap layar).
- **Bahasa:** Seluruh teks antarmuka, label, validasi, toast, dan pesan error wajib berbahasa Indonesia yang natural.
- **Token Warna:** Gunakan CSS variables di `tokens.css` untuk mode terang dan mode gelap (`.dark`). Halaman auth (`/login`, `/register`) wajib serasi: token `oklch`, background tekstur dot grid + ambient glow (konsisten dengan shell), dukung mode terang dan gelap.
- **Kategori Default:** `Kuliah`, `Organisasi`, `Pribadi`.
- **Aksesibilitas:** HTML semantik, target sentuh minimal `44x44px`, cincin fokus terlihat (`:focus-visible`), serta menghormati `prefers-reduced-motion`.

## 5. Standar Kode & Alur Kerja Agent
- Komponen React memakai `PascalCase.jsx`; modul/utilitas memakai `camelCase.js`. Pisahkan logika bisnis ke `hooks/` atau `lib/`.
- Kredensial Supabase hanya di `.env` / variabel lingkungan, sudah di-`.gitignore`, **tidak boleh** ditulis ke repo atau log publik.
- Jalankan `npm run lint` dan `npm test` di `client/` dan/atau `server/` sesuai cakupan perubahan; pastikan lint dan test lulus sebelum menyimpulkan selesai.
- Jangan menampilkan tombol atau menu untuk fitur yang belum diimplementasikan.