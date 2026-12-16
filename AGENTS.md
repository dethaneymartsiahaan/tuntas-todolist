# AGENTS.md — Panduan Pengembangan Aplikasi "Tuntas"

Dokumen ini adalah acuan wajib untuk setiap sesi pengembangan di repositori `Tuntas`. Baca `docs/PRD.md` dan `docs/design-reference/tuntas_design_system.md` sebelum membuat atau mengubah kode.

## 1. Gambaran Proyek & Tech Stack
Aplikasi To-Do List full-stack satu pengguna (tanpa autentikasi) untuk GDGoC UNSRI Soal 3.
- **Frontend (`client/`):** React 19, Vite, Tailwind CSS 4, TanStack Query, React Router (`/`, `/semua`, `/minggu`, `/pengaturan`), `dnd-kit`, `framer-motion`.
- **Backend (`server/`):** Node.js, Express 5, validasi `zod`, persistensi JSON atomik (`server/data/tasks.json` dari `tasks.seed.json`), dokumentasi OpenAPI/Swagger UI di `/api/docs`, middleware keamanan (`helmet`, `cors`, `express-rate-limit`, `morgan`).
- **Pengujian:** Vitest + Supertest (`server/`), Vitest + Testing Library (`client/`).

## 2. Struktur Direktori Wajib
- `client/src/`: `api/`, `components/` (`ui/`, `tasks/`, `layout/`), `features/` (`tasks/`, `focus/`, `week/`), `hooks/`, `lib/` (`parseQuickAdd.js`, `date.js`), `pages/` (`Today.jsx`, `All.jsx`, `Week.jsx`, `Settings.jsx`), `styles/tokens.css`.
- `server/src/`: `config/env.js`, `routes/`, `controllers/`, `services/`, `repositories/taskRepository.js`, `middlewares/` (`errorHandler.js`, `validate.js`, `notFound.js`), `validators/task.schema.js`, `app.js`, `server.js`.
- `server/data/`: `tasks.seed.json` (data awal dengan tanggal relatif terhadap hari ini), `tasks.json` (wajib di-`.gitignore`).

## 3. Kontrak Backend & Kualitas API
- Base path seluruh endpoint: `/api/v1` (kecuali `/api/docs`).
- Format respons sukses: `{ "data": ... }` (tambahkan `"meta": ...` untuk daftar paginasi/filter).
- Format respons error seragam: `{ "error": { "code": "...", "message": "...", "details": [...] } }` dengan status HTTP tepat (`400`, `404`, `413`, `422`, `429`, `500`).
- Arsitektur berlapis ketat: `route -> controller -> service -> repository`. Controller dilarang menyentuh filesystem; service dilarang bergantung pada objek `req`/`res` Express.
- Daftarkan `PATCH /api/v1/tasks/reorder` sebelum `PATCH /api/v1/tasks/:id`.
- Penulisan `tasks.json` wajib atomik (tulis ke file sementara lalu `rename` dengan antrean tulis berurutan).

## 4. Standar UI/UX, Desain & Aksesibilitas
- Referensi visual utama ada di `docs/design-reference/` (khususnya `tuntas_design_system.md` dan file `code.html` tiap layar).
- **Bahasa:** Seluruh teks antarmuka, label, validasi, toast, dan pesan error wajib berbahasa Indonesia yang natural.
- **Token Warna:** Gunakan CSS variables di `tokens.css` untuk mode terang (`--bg: #F6F8FC`, `--surface: #FFFFFF`, `--primary: #1A73E8`) dan mode gelap (`--bg: #0F1218`, `--surface: #171B24`, `--primary: #8AB4F8`).
- **Kategori Default:** `Kuliah`, `Organisasi`, `Pribadi`.
- **Aksesibilitas:** HTML semantik (`header`, `nav`, `main`, `ul/li`, `button`), target sentuh minimal `44x44px`, cincin fokus `2px` `--primary` (`outline-offset: 2px`), serta menghormati `prefers-reduced-motion`.

## 5. Standar Kode & Alur Kerja Agent
- Komponen React memakai `PascalCase.jsx` (maksimal ~150 baris per file); modul/utilitas memakai `camelCase.js`.
- Pisahkan logika bisnis ke `hooks/` atau `lib/`, jangan menumpuk di komponen UI.
- Jalankan `npm run lint` dan `npm test` setelah setiap fitur selesai; jangan lanjut ke fase berikutnya sebelum pengujian fase saat ini hijau.
- Jangan menampilkan tombol atau menu untuk fitur yang belum diimplementasikan.
- Kerjakan bertahap sesuai urutan fase pada `docs/PRD.md` bagian 9 (Fase 1 Fondasi -> Fase 2 Backend Inti -> Fase 3 Frontend Inti -> Fase 4 Fitur Pembeda -> Fase 5 Penyelesaian Wajib -> Fase 6 Fitur Tambahan).
