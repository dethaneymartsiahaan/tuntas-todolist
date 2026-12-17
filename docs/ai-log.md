# AI Log (Ringkasan Pengembangan Bersama AI)

Dokumen ini merangkum hal-hal yang diperbaiki/ditinjau ulang selama pengembangan fitur di repositori Tuntas dengan bantuan AI (OpenHands/agent), sebagai bukti review manual.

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
