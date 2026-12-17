# AI Log (Ringkasan Pengembangan Bersama AI)

Dokumen ini merangkum hal-hal yang diperbaiki/ditinjau ulang selama pengembangan fitur di repositori Tuntas dengan bantuan AI (OpenHands/agent), sebagai bukti review manual.

## Fase 1-3 (Perencanaan, Desain UI & Setup Awal)
- **Fase 1 (PRD & Desain UI/UX):** Menyusun dokumen `PRD.md` untuk aplikasi to-do list full-stack Tuntas (React, Vite, Tailwind CSS, Express.js, penyimpanan JSON lokal/Supabase). Merancang antarmuka desktop dan mobile di Google Stitch menggunakan prompt bahasa Inggris dengan copy antarmuka Bahasa Indonesia.
- **Fase 2 (Implementasi Awal & Konfigurasi Lokal):** Membangun struktur `client/` dan `server/` menggunakan OpenCode di VS Code. Menyelesaikan kendala konfigurasi lokal termasuk konflik port `3000` (`EADDRINUSE`) dan penyesuaian `.env` agar backend berjalan berdampingan dengan frontend.
- **Fase 3 (Backend, Validasi & Deployment Awal):** Mengonfigurasi REST API Express + validasi Zod, penyimpanan JSON atomik untuk lokal, serta kesiapan deployment full-stack di Vercel (`vercel.json` dan `api/index.js`).

## Fase 4–5 (yang dicatat)
- **Seed task ID tidak valid (UUID):** data contoh `server/data/tasks.seed.json` semula memakai ID non-UUID (`seed-1`, dst.) sehingga request `PATCH/DELETE /api/v1/tasks/:id` bisa gagal validasi/dianggap tidak cocok; diperbaiki dengan mengganti ke UUID v4 valid dan mereset `server/data/tasks.json` agar diregenerasi dari seed yang benar.
- **Duplikasi kartu “Satu Hal Utama” di daftar:** di halaman Hari Ini, task yang menjadi fokus tidak lagi ditampilkan ganda di daftar “Terlambat”/“Hari Ini” (difilter saat ada `focusTask`).
- **Auto-unfocus saat task diselesaikan:** saat menandai task fokus menjadi selesai, client mengirim patch `done:true` sekaligus `isFocus:false` agar fokus tidak “terkunci” pada task yang sudah selesai; tampilan fokus hanya menampilkan task aktif (`!done`).
- **Eksklusivitas `isFocus`:** backend memastikan hanya satu task `isFocus=true` (service mengatur task lain jadi `false` saat create/update dengan `isFocus:true`). Ditambahkan/ditinjau tes Supertest untuk skenario POST dan PATCH.
- **Optimistic update fokus di client:** mutasi update menangani patch `isFocus` agar list cache meng-unset fokus task lain secara lokal untuk UX responsif, tetap di-`invalidate` setelah selesai.
- **Normalisasi kategori Quick Add:** `client/src/lib/parseQuickAdd.js` menormalisasi token `#kuliah/#organisasi/#pribadi` ke `Kuliah/Organisasi/Pribadi` agar konsisten dengan filter dan seed; ditambah uji Vitest terkait.
- **Aksesibilitas/UX kecil:** penyesuaian target sentuh pada chip preview Quick Add dan penyembunyian navigasi ke fitur Fase 6 (Minggu/Pengaturan) yang belum diimplementasikan agar tidak menampilkan menu fitur belum jadi.

## Catatan review manual
- Setiap perubahan besar diverifikasi dengan `npm run lint`, `npm test` (server & client), serta `npm run build` (client) sebelum dianggap selesai fase.

## 2026-12-17 - UI refresh frontend (commit `a629598`)
- File UI diubah: `client/src/styles/tokens.css`, `client/src/styles/index.css`, `client/src/components/layout/AppShell.jsx`, `client/src/components/tasks/QuickAdd.jsx`, `client/src/components/tasks/TaskItem.jsx`, `client/src/components/tasks/TaskFilters.jsx`, `client/src/pages/Today.jsx`, `client/src/pages/All.jsx`. Sesuaian tambahan: `client/src/components/tasks/TaskList.jsx` menerima dan meneruskan `onSnooze`, `QuickAdd.jsx` memperbaiki `aria-describedby` (hanya `quick-add-help` saat chip belum ada), dan `All.jsx` menghindari `setState` di dalam `useEffect` dengan turunan `effectiveFilters` dari `searchParams`.
- Keputusan desain: mempertahankan gaya visual yang ada, memperkuat tipografi dan kontras via token oklch, menjaga target sentuh dan fokus aksesibel, bahasa Indonesia natural.
- Aksesibilitas: perbaikan referensi deskripsi bantuan QuickAdd agar tidak menunjuk id yang tidak dirender.
- Verifikasi client: `npm run lint` lulus, `npm test` lulus (4 file, 11 test), `npm run build` lulus.

## 2026-12-17 - Sentuhan interaktif ringan (sort, shortcut N, detail rail)
- File diubah: `client/src/pages/All.jsx`, `client/src/pages/Today.jsx`, `client/src/styles/index.css`, `docs/ai-log.md`.
- `All.jsx`: dropdown urutkan (`Terbaru`, `Tenggat terdekat`, `Prioritas tertinggi`) mengubah `filters.sort`/`filters.dir`; shortcut keyboard `n`/`N` membuka modal tambah task lengkap dengan abaikan saat fokus di input/textarea/select/contentEditable atau modifier.
- `Today.jsx`: shortcut `n`/`N` sama seperti All; kartu `Kategori aktif` menampilkan dot warna kategori dan ikon `arrow_forward` dari `<Icon />`; kartu `Progres hari ini` menampilkan statistik `Prioritas tinggi aktif` dari data task ter-muat.
- Aksesibilitas dan gaya: label dropdown terhubung (`htmlFor`), `kbd-hint` disembunyikan di layar kecil, fokus dan target sentuh tetap dijaga via gaya global, teks Bahasa Indonesia natural, warna memakai token oklch yang sudah ada.
- Verifikasi client: `npm run lint` lulus, `npm test` lulus (4 file, 11 test), `npm run build` lulus.

## 2026-12-17 - Karakter visual sidebar dan ringkasan halaman Semua
- File diubah: `client/src/components/layout/AppShell.jsx`, `client/src/pages/All.jsx`, `client/src/styles/index.css`, `docs/ai-log.md`.
- Sidebar: gradasi vertikal + radial glow halus di belakang brand, indikator garis aksen kiri untuk menu aktif, badge jumlah task `Hari ini` (task jatuh tempo hari ini dari query aktif yang sudah ada), dan mini kartu "Ringkas hari ini" (bar tipis + teks `x/y selesai`, peringatan jika ada terlambat).
- Halaman Semua: strip ringkasan bento berisi segmented progress bar (Selesai/Aktif/Terlambat) + legenda; toolbar daftar task dirapikan (judul+jumlah di kiri, urutkan di kanan).
- Tetap responsif 360/768/1280+, sentuh `44px`, `:focus-visible`, dan `prefers-reduced-motion` dipertahankan; teks Bahasa Indonesia natural, warna via token oklch.
- Verifikasi client: `npm run lint` lulus, `npm test` lulus (4 file, 11 test), `npm run build` lulus.

## 2026-12-17 - Rapikan ringkasan dan heading halaman Semua
- File diubah: `client/src/pages/All.jsx`, `client/src/styles/index.css`, `docs/ai-log.md`.
- Hapus 4 kartu KPI di bawah "Sebaran status"; pindahkan `Prioritas tinggi {x}` ke legenda (dot `--warning`) di kartu ringkasan tersebut.
- Hapus duplikasi heading `Daftar task` di bawah toolbar; sisakan judul+jumlah di `.list-toolbar` dengan `id="all-tasks-heading"` (tetap merujuk dari `aria-labelledby`).
- CSS KPI yang tidak dipakai dihapus agar rapi.
- Verifikasi client: `npm run lint` lulus, `npm test` lulus (4 file, 11 test), `npm run build` lulus.

## 2026-12-17 - Tekstur background CSS untuk area utama
- File diubah: `client/src/styles/index.css`, `docs/ai-log.md`.
- `.app-shell` tambah pseudo-element `::before` `position: fixed; inset: 0; z-index: 0; pointer-events: none` berisi kombinasi dua radial gradient ambient glow (pakai `color-mix` + token `--primary`, `--organisasi`, opasitas rendah) dan dot grid tipis `radial-gradient` jarak ~24px.
- Konten shell diangkat ke atas dengan `z-index: 1` agar tidak mengganggu klik/scroll dan tetap terbaca di mode terang/.dark.
- Verifikasi client: `npm run lint` lulus, `npm test` lulus (4 file, 11 test), `npm run build` lulus.

## 2026-12-17 - Autentikasi Supabase multi-akun
- File utama diubah: `AGENTS.md`, `server/.env.example`, `docs/supabase-schema.sql`, backend auth/repository/service/controller/routes, client auth (`contexts/AuthContext.jsx`, `hooks/useAuth.js`, `lib/supabaseClient.js`, `pages/Login.jsx`, `pages/Register.jsx`, `App.jsx`, `main.jsx`, `httpClient.js`), UI sidebar profil logout, style auth/profil.
- Backend: tambah middleware auth Bearer Supabase, semua `/api/v1/tasks*` dan `/api/v1/stats*` memakai `req.user.id`, repository Supabase/filter user-aware dan skema SQL `user_id` + catatan RLS ditambahkan.
- Frontend: login/register serasi Tuntas, rute `/` dan `/semua` dilindungi, request otomatis kirim token Bearer, kartu profil + tombol keluar di sidebar.
- Verifikasi: `client` `npm run lint`, `npm test`, `npm run build` lulus; `server` `npm test` lulus (3 file, 19 test).

## 2026-12-17 - Perbaikan keamanan dan redesign auth
- Client: auth diubah ke halaman terpadu split sliding card (`pages/AuthPage.jsx`, route `/login` dan `/register`), tambah masuk Google (`signInWithOAuth`), lupa kata sandi (`resetPasswordForEmail`), toggle lihat/sembunyikan kata sandi, indikator kekuatan kata sandi minimal 8 karakter, penanganan error auth yang lebih spesifik (email belum terverifikasi, kredensial salah, rate limit), alur verifikasi email + tombol kirim ulang (`resend`).
- Server: `auth.js` sekarang hanya mengaktifkan bypass `x-test-user-id` saat `NODE_ENV === 'test'`; `app.js` menambahkan header keamanan tambahan, memperketat CORS ke `CLIENT_ORIGIN`, tetap memaksa JSON body limit kecil; `docs/supabase-schema.sql` ditulis ulang dengan `ENABLE ROW LEVEL SECURITY` dan policy `SELECT/INSERT/UPDATE/DELETE` berbasis `auth.uid() = user_id`.
- Verifikasi: `client` `npm run lint`, `npm test`, `npm run build` lulus; `server` `npm test` lulus.

## 2026-12-17 - Fitur Tuntas Asisten (Google AI Studio / Gemini REST API)
- Backend (`server/`):
  - `server/src/routes/ai.routes.js`, `server/src/controllers/aiController.js`, `server/src/services/aiService.js`, `server/src/validators/ai.schema.js`, `server/src/routes/index.js`: endpoint `POST /api/v1/ai/chat` diproteksi `requireAuth`, validasi Zod (`message` wajib maks 1000 karakter, `history` opsional maks 10 pesan), mengambil daftar task aktif milik `req.user.id` sebagai `systemInstruction` ke Gemini REST API (`generativelanguage.googleapis.com`) via `fetch` bawaan Node.js.
  - `server/src/config/env.js` & `server/.env.example`: konfigurasi `GEMINI_API_KEY` dan `GEMINI_MODEL` (default `gemini-2.5-flash`) dengan penanganan string kosong pada `.env` serta prioritas `process.env` saat pengujian.
  - Penanganan error berbahasa Indonesia untuk `GEMINI_API_KEY` belum diisi, rate limit `429`, respons gagal/kosong, dan gangguan koneksi.
  - `server/tests/ai.test.js`: 6 unit test dengan mock `fetch` (tanpa memanggil API Gemini asli).
- Frontend (`client/`):
  - `client/src/components/ai/AiChatWidget.jsx`, `client/src/components/layout/AppShell.jsx`, `client/src/styles/index.css`: widget Tuntas Asisten di pojok kanan bawah saat login (`/` dan `/semua`), memakai token `oklch` (terang & `.dark`), 3 chip pertanyaan cepat, indikator loading, tombol tutup & bersihkan chat, request lewat `httpClient` (Bearer token), target sentuh minimal `44x44px`, `:focus-visible`, dan menghormati `prefers-reduced-motion` (termasuk perilaku scroll).
- Verifikasi: `server` `npm run lint` & `npm test` lulus (4 file, 25 test); `client` `npm run lint` (0 error), `npm test` (4 file, 11 test), `npm run build` lulus.

## 2026-12-17 - Dukungan rotasi multi-API key Gemini (fallback 429)
- File diubah: `server/src/config/env.js`, `server/.env.example`, `server/src/services/aiService.js`, `server/tests/ai.test.js`, `docs/ai-log.md`.
- `env.js` & `.env.example`: menambahkan konfigurasi opsional `GEMINI_API_KEY_2` dan `GEMINI_API_KEY_3` dengan normalisasi string kosong seperti konfigurasi yang sudah ada.
- `aiService.js`:
  - Mengumpulkan daftar API key yang aktif/terisi dari `[GEMINI_API_KEY, GEMINI_API_KEY_2, GEMINI_API_KEY_3].filter(Boolean)`.
  - Saat menerima respons berstatus `429` (rate limit), otomatis mencoba key berikutnya di dalam daftar.
  - Jika seluruh key terkena `429`, mengembalikan pesan ramah kuota habis berbahasa Indonesia.
  - Untuk error non-429 (seperti `400` bad request), tidak mencoba key lain dan langsung merespons error.
  - Memastikan nilai API key tidak pernah dicatat ke log/konsol.
- Pengujian: unit test baru di `server/tests/ai.test.js` memverifikasi fallback ke `GEMINI_API_KEY_2` saat key pertama mengembalikan `429`, serta memastikan key berikutnya tidak dicoba saat error non-429.

## 2026-12-17 - Perbaikan responsif mobile & UX Tuntas Asisten
- File diubah: `client/src/components/layout/AppShell.jsx`, `client/src/components/ai/AiChatWidget.jsx`, `client/src/styles/index.css`, `docs/ai-log.md`.
- Layout & overflow (`360px`–`430px`):
  - Menambahkan `overflow-x: hidden; max-width: 100%;` pada `html`, `body`, `#root`, serta `min-width: 0; max-width: 100%;` pada container, card, dan kolom utama agar bebas dari *horizontal overflow*.
  - Merapikan `.page-top` di mobile dengan format tanggal ringkas (`.date-label-short`) serta tombol theme toggle & tombol keluar (`.mobile-logout-btn`) sejajar dengan target sentuh minimal `44x44px`.
  - Mengubah `.page-header` menjadi stack vertikal di mobile (`< 640px`), `.tabs` dengan scroll horizontal halus tanpa melebarkan halaman, `.sort-select` lebar penuh di mobile, serta `.task-item` memakai layout grid 2 kolom di mobile sehingga judul tugas dan chip metadata tidak terhimpit oleh tombol aksi (`44x44px`).
  - Merapikan padding dan tinggi `.accent-panel` serta `.auth-card`/`.auth-panel`/`.auth-text-btn` (`>= 44px`) pada halaman autentikasi agar nyaman di layar HP.
- Tuntas Asisten (`AiChatWidget.jsx` & `index.css`):
  - Merender tombol floating dan panel chat menggunakan React Portal (`createPortal(..., document.body)`) agar tidak terpotong oleh `overflow-x: hidden` atau stacking context `.app-shell`.
  - Memastikan tombol `.ai-fab` (`z-index: 60`) selalu terlihat dengan label `Tuntas Asisten` dan posisi aman di atas `.bottom-nav` + `env(safe-area-inset-bottom)`.
  - Pada layar `< 640px`, panel chat tampil sebagai bottom sheet (`left: 12px; right: 12px; bottom: calc(12px + env(safe-area-inset-bottom)); max-height: calc(100dvh - 5rem); z-index: 70`), dengan header (judul, tombol bersihkan & tutup), chip pertanyaan cepat, area pesan scrollable, dan composer tetap terlihat utuh saat keyboard HP terbuka.
- Verifikasi client: `npm run lint` lulus (0 error), `npm test` lulus (4 file, 11 test), `npm run build` lulus. Tidak ada perubahan di `server/` maupun `.env`.

## 2026-12-17 - Migrasi model Gemini 3.5 Flash Lite & perbaikan rotasi key
- File diubah: `server/src/services/aiService.js`.
- Masalah: endpoint `POST /api/v1/ai/chat` di production mengembalikan `502` karena `gemini-2.5-flash` / `gemini-2.5-flash-lite` sudah mengembalikan `404` ("no longer available to new users") untuk API key baru, dan rotasi key berhenti pada error non-429.
- Perbaikan: memverifikasi daftar model aktif menggunakan `curl`, memperbarui fallback default `GEMINI_MODEL` ke `gemini-3.5-flash-lite`, memperbarui loop rotasi `apiKeys` agar tetap mencoba key berikutnya saat error selain `429`, serta menambahkan `console.error` (status HTTP dan body error tanpa mencetak API key) agar error asli terlihat di Vercel Logs.

## 2026-12-17 - Logo baru, metadata link preview & perbaikan modal Tambah task mobile
- File diubah: `client/public/logo-tuntas.png`, `client/index.html`, `client/src/components/layout/AppShell.jsx`, `client/src/pages/AuthPage.jsx`, `client/src/pages/Login.jsx`, `client/src/pages/Register.jsx`, `client/src/components/ui/Modal.jsx`, `client/src/components/tasks/TaskForm.jsx`, `client/src/components/tasks/QuickAdd.jsx`, `client/src/components/tasks/TaskItem.jsx`, `client/src/styles/index.css`.
- Branding & SEO: mengganti ikon centang lama dengan logo baru `logo-tuntas.png` (tanpa teks), mengganti favicon default Vite, serta menambahkan meta tag Open Graph dan Twitter Card di `index.html` (bebas tanda em-dash).
- Perbaikan modal mobile: merender `Modal.jsx` via `createPortal` ke `document.body` dengan `.overlay` `z-index: 80` (di atas `.ai-fab` `z-index: 40`, `.ai-panel` `z-index: 50`, dan `.bottom-nav` `z-index: 30`), mengunci scroll `body`, serta memakai flex column (`max-height: 90dvh`) agar form bisa di-scroll dengan `padding-bottom` aman (`env(safe-area-inset-bottom)`).
- Polishing mobile (`360px`-`430px`): merapatkan skala teks, padding card, dan jarak vertikal di `QuickAdd`, `TaskItem`, dan card `Progres Hari Ini`; memperbaiki grid dan tinggi input `Tenggat` + `Prioritas` agar sejajar di iOS Safari; serta menambahkan pilihan kategori siap pencet (`Kuliah`, `Organisasi`, `Pribadi`) di `TaskForm.jsx`.
- Verifikasi client: `npm run lint` lulus (0 error), `npm test` lulus (4 file, 11 test), `npm run build` lulus.

## 2026-12-17 - Audit keamanan & finalisasi dokumentasi
- Audit repo public: `git ls-files` memastikan hanya `.env.example` dan `server/.env.example` yang ter-track (tanpa `.env` asli), pemindaian secret tidak menemukan API key ter-hardcode di `api/`, `client/`, `server/`, `docs/`, maupun `README.md`, dan `.gitignore` sudah benar.
- Dokumentasi final: menghapus `AGENTS.md` (instruksi internal AI agent) serta memperbarui `README.md` dengan URL live `https://tuntas-list.vercel.app`, model default `gemini-3.5-flash-lite`, rotasi multi-key Gemini, dan daftar fitur terbaru tanpa tanda em-dash.
