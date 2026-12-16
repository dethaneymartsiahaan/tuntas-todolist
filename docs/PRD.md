# PRD Aplikasi To-Do List (GDGoC UNSRI Soal 3)

Dec 16, 2026 · @Dethan

## 1. Ringkasan dan kepatuhan soal

**Tuntas** (nama kerja) adalah aplikasi to-do list full-stack dengan frontend React dan backend Express buatan sendiri (Pendekatan B pada Soal 3), dirancang agar CRUD berjalan tanpa bug dan terasa seperti produk nyata, bukan sekadar latihan. Aplikasi ini untuk satu pengguna tanpa login; autentikasi sengaja di luar scope agar waktu terpakai untuk kualitas CRUD, API, dan UI.

**Tujuan**

- Semua operasi CRUD berfungsi penuh, divalidasi di klien dan server.
- API REST yang rapi: kode status benar, format error konsisten, validasi, dan dokumentasi.
- UI bersih, cepat dipakai, responsif di desktop dan mobile.
- Struktur proyek dan kode mudah dibaca oleh penilai.
- Riwayat penggunaan AI terdokumentasi sesuai ketentuan soal.

**Pemetaan ketentuan soal**

| Ketentuan soal | Cara dipenuhi |
| --- | --- |
| CRUD: tambah, tampilkan, ubah (nama dan status selesai), hapus | Seluruhnya fitur wajib (bagian 3.1), satu endpoint REST per operasi |
| Frontend wajib ekosistem JavaScript | React 19 + Vite + Tailwind CSS |
| Backend sendiri dengan Node.js/Express atau Go | Node.js + Express, penyimpanan berkas `tasks.json` lewat lapisan repository |
| Teknologi Google diutamakan | Google Fonts, Material Symbols, deploy ke Firebase Hosting (klien) dan Cloud Run (server) |
| Responsif desktop dan mobile | Mobile-first, tiga breakpoint, target sentuh minimal 44 px |
| Pengumpulan ZIP, repo GitHub publik, `github.txt`, `deployment.txt`, `README.md`, `PenggunaanAi.txt` atau folder `ScreenshotPenggunaanAgents` | Daftar lengkap di bagian 10 |

Batas waktu pengumpulan: Dec 20, 2026, pukul 23.59.

## 2. Persona dan alur pengguna

**Persona utama: Raka, mahasiswa semester 5.** Jadwalnya padat: kuliah, tugas, organisasi. Ia ingin mencatat tugas dalam hitungan detik, melihat apa yang mendesak hari ini, dan merasa progresnya terlihat. Ia memakai ponsel di kampus dan laptop di kos.

**Alur utama**

1. Buka aplikasi dan langsung melihat tampilan *Hari ini*: sapaan, progres harian, dan task yang jatuh tempo.
2. Tambah task lewat kolom cepat di atas daftar (ketik judul, Enter) atau lewat form lengkap (tenggat, prioritas, kategori, catatan).
3. Centang task untuk menandai selesai; progres harian bertambah.
4. Edit task langsung di tempat (klik dua kali judul) atau lewat panel detail.
5. Hapus task; muncul toast dengan tombol *Urungkan* selama 5 detik.
6. Filter, cari, atau urutkan untuk menemukan task tertentu.

**Kondisi tepi yang harus ditangani**

- Daftar kosong, hasil pencarian kosong, dan semua task selesai: masing-masing punya ilustrasi dan teks sendiri.
- Server mati atau jaringan putus: pesan error ramah dengan tombol *Coba lagi*, data di layar tidak hilang.
- Judul kosong atau lebih dari 120 karakter: ditolak dengan pesan di bawah kolom.
- Dua tab membuka aplikasi yang sama: data disegarkan saat tab kembali fokus.

## 3. Fitur

Fitur dibagi tiga tingkat. Tingkat 1 wajib selesai dan menjamin nilai CRUD. Tingkat 2 membuat aplikasi nyaman dipakai. Tingkat 3 adalah fitur pembeda; kerjakan dari atas ke bawah sesuai urutan fase di bagian 9, dan tidak ada fitur tingkat 3 yang boleh mengganggu tingkat 1.

### 3.1 Tingkat 1: inti CRUD (wajib)

| Kode | Fitur | Perilaku |
| --- | --- | --- |
| F1 | Create | Tambah task dengan judul wajib (1–120 karakter); id dan waktu dibuat server |
| F2 | Read | Tampilkan seluruh task, terbaru di atas; ada indikator loading dan keadaan kosong |
| F3 | Update judul | Edit judul dan field lain; perubahan disimpan lewat `PATCH` |
| F4 | Update status | Centang atau batal centang; status `selesai` tersimpan dan terlihat setelah refresh |
| F5 | Delete | Hapus satu task dengan konfirmasi ringan (urungkan), bukan dialog pop-up yang mengganggu |

### 3.2 Tingkat 2: kenyamanan pakai

| Kode | Fitur | Perilaku |
| --- | --- | --- |
| F6 | Tenggat | Tanggal opsional; lencana *Hari ini*, *Besok*, atau *Terlambat* berwarna |
| F7 | Prioritas | Rendah, Sedang, Tinggi; ditandai warna dan ikon, bukan warna saja |
| F8 | Kategori | Label bebas (mis. Kuliah, Organisasi, Pribadi) dengan chip berwarna |
| F9 | Filter dan tab | Semua, Aktif, Selesai; filter kategori dan prioritas |
| F10 | Pencarian | Cari judul dan catatan, dengan jeda 250 ms agar tidak membebani server |
| F11 | Urutkan | Terbaru, tenggat terdekat, prioritas tertinggi |
| F12 | Catatan | Deskripsi opsional hingga 500 karakter |
| F13 | Toast dan urungkan | Umpan balik setiap aksi; hapus dapat diurungkan 5 detik |
| F14 | Mode gelap | Mengikuti sistem, dapat diganti manual, pilihan tersimpan |

### 3.3 Tingkat 3: fitur pembeda (kreatif)

| Kode | Fitur | Perilaku |
| --- | --- | --- |
| F15 | Tambah cepat cerdas | Ketik `Laporan PKK besok !tinggi #kuliah`; parser mengisi tenggat, prioritas, dan kategori, dengan pratinjau chip sebelum Enter |
| F16 | Cincin progres harian | Cincin animasi menunjukkan persentase task hari ini yang selesai; ucapan singkat saat 100% |
| F17 | Subtugas | Daftar centang di dalam task; progres subtugas tampil sebagai bar tipis pada kartu |
| F18 | Seret dan lepas | Ubah urutan task secara manual (dnd-kit), ikut tersimpan di server |
| F19 | Mode fokus | Tombol *Fokus* pada task membuka timer Pomodoro 25/5 menit; sesi selesai dicatat pada task |
| F20 | Pintasan keyboard | `N` tambah, `/` cari, `Enter` simpan, `Esc` batal, `Ctrl+Z` urungkan hapus |
| F21 | Aksi massal | Pilih beberapa task: selesaikan, hapus, atau pindahkan kategori |
| F22 | Tampilan Minggu | Papan tujuh hari dengan task per tenggat; pindahkan antar hari untuk mengubah tenggat |
| F23 | Ekspor dan impor | Unduh semua task sebagai JSON; unggah untuk memulihkan |
| F24 | Efek perayaan | Confetti halus saat task prioritas tinggi selesai; dapat dimatikan, menghormati *reduced motion* |
| F25 | Instalasi PWA | Dapat dipasang di layar ponsel, shell tetap terbuka saat offline |

| F26 | Satu Hal Utama | Pilih satu task sebagai fokus hari ini; tampil sebagai kartu besar di atas daftar |
| F27 | Tunda ke besok | Satu tombol pada task terlambat untuk memindahkan tenggat, dengan *Urungkan* |
| F28 | Radar beban | Tujuh titik hari; ukuran titik menunjukkan jumlah task yang jatuh tempo |

**Rekomendasi urutan tingkat 3:** F15, F16, F26, F17, F20, F27, lalu sisanya.

## 4. Panduan desain

Arah visual: **bersih, hangat, dan bertenaga**. Latar terang kebiruan lembut, kartu putih berlapis tipis, satu warna aksi (biru Google), dan warna status yang konsisten. Kepadatan sedang: cukup lega untuk layar sentuh, cukup rapat untuk melihat 8–10 task tanpa scroll di laptop. Palet di bawah adalah usulan; semuanya dipakai lewat token, jadi mengganti palet cukup mengubah nilai token.

### 4.1 Token warna

| Token | Terang | Gelap | Dipakai untuk |
| --- | --- | --- | --- |
| `--bg` | `#F6F8FC` | `#0F1218` | Latar halaman |
| `--surface` | `#FFFFFF` | `#171B24` | Kartu, panel, modal |
| `--text` | `#1F2430` | `#E8EAF0` | Teks utama |
| `--muted` | `#5F6877` | `#9AA3B2` | Teks sekunder, placeholder |
| `--border` | `#E3E6EE` | `#2A3040` | Garis kartu dan input |
| `--primary` | `#1A73E8` | `#8AB4F8` | Aksi utama, fokus, tautan |
| `--primary-soft` | `#E8F0FE` | `#1E2B45` | Latar item aktif, chip terpilih |
| `--success` | `#1E8E3E` | `#81C995` | Selesai, prioritas rendah |
| `--warning` | `#B06000` | `#FDD663` | Mendekati tenggat, prioritas sedang |
| `--danger` | `#D93025` | `#F28B82` | Terlambat, hapus, prioritas tinggi |

Aturan pakai: satu tombol primer per layar; status tidak pernah disampaikan dengan warna saja (selalu ada ikon atau teks); rasio kontras teks minimal 4,5:1, diperiksa di kedua tema.

### 4.2 Tipografi, bentuk, dan jarak

- **Font (Google Fonts):** Outfit 600 untuk judul dan angka besar, Inter 400/500/600 untuk isi, JetBrains Mono untuk timer fokus.
- **Skala:** 12 / 14 / 16 (isi) / 20 / 28 / 40 px; tinggi baris 1,5 untuk isi.
- **Jarak:** kelipatan 4 px; padding kartu 16 px; jarak antar kartu 8 px.
- **Radius:** 12 px untuk kartu dan input, 999 px untuk chip dan lencana.
- **Elevasi:** hanya dua tingkat: garis 1 px (`--border`) dan bayangan lembut untuk modal dan drawer.
- **Ikon:** Material Symbols Rounded, bobot 400, ukuran 20 px.

### 4.3 Daftar layar

| Layar | Isi utama | Desktop | Mobile |
| --- | --- | --- | --- |
| Hari ini (beranda) | Sapaan, cincin progres, kolom tambah cepat, task jatuh tempo dan terlambat | Sidebar 260 px + konten maksimal 720 px | Satu kolom, navigasi bawah |
| Semua task | Tab status, filter, pencarian, urutan, daftar | Filter di bar atas | Filter dalam bottom sheet |
| Minggu | Tujuh kolom hari, kartu dapat diseret | Tujuh kolom | Satu hari per layar, geser horizontal |
| Detail task | Judul, catatan, tenggat, prioritas, kategori, subtugas, riwayat waktu | Drawer kanan 400 px | Bottom sheet penuh |
| Form tambah | Semua field task | Modal tengah | Bottom sheet |
| Mode fokus | Timer besar, judul task, tombol jeda dan selesai | Layar penuh dengan latar redup | Layar penuh |
| Pengaturan | Tema, ekspor dan impor, efek perayaan, pintasan | Halaman biasa | Halaman biasa |

### 4.4 Komponen yang perlu dirancang

- **Kartu task:** kotak centang bulat, judul, baris meta (tenggat, kategori, prioritas, bar subtugas), tombol aksi muncul saat hover atau selalu terlihat di mobile.
- **Kolom tambah cepat:** input lebar penuh dengan pratinjau chip hasil parsing di bawahnya.
- **Chip dan lencana:** kategori, prioritas, tenggat (variasi netral, peringatan, bahaya).
- **Cincin progres:** lingkaran SVG dengan angka di tengah dan keterangan "3 dari 5 selesai".
- **Toast:** kiri-bawah di desktop, atas di mobile; mendukung tombol *Urungkan*.
- **Keadaan kosong:** tiga ilustrasi sederhana (belum ada task, hasil pencarian kosong, semua selesai).
- **Skeleton loading:** tiga kartu abu berdenyut saat data dimuat.
- **Banner error:** pesan, ikon, tombol *Coba lagi*.

### 4.5 Keadaan setiap komponen interaktif

Setiap tombol, input, dan kartu harus punya desain untuk: normal, hover, fokus (cincin 2 px `--primary` berjarak 2 px), ditekan, nonaktif, dan error (khusus input). Kartu task juga punya: selesai (judul dicoret, opasitas 60%), terlambat (garis kiri merah), dan sedang diseret (bayangan, sedikit miring).

### 4.6 Gerak

- Durasi 150–250 ms, easing *ease-out*; tidak ada animasi yang lebih dari 400 ms kecuali cincin progres (600 ms).
- Centang menggambar tanda ceklis, lalu kartu bergeser ke bagian selesai dengan animasi tata letak.
- Task baru masuk dari atas; task terhapus mengecil dan memudar.
- Saat pengguna memilih *reduced motion*, semua animasi diganti perubahan instan dan confetti dimatikan.

### 4.7 Responsif dan aksesibilitas

| Breakpoint | Lebar | Tata letak |
| --- | --- | --- |
| Mobile | di bawah 640 px | Satu kolom, navigasi bawah, sheet menggantikan modal dan drawer |
| Tablet | 640–1023 px | Satu kolom lebih lebar, navigasi samping ikon saja |
| Desktop | 1024 px ke atas | Sidebar penuh, drawer detail di kanan |

- Target sentuh minimal 44 × 44 px.
- HTML semantik: `header`, `nav`, `main`, daftar sebagai `ul/li`, tombol sebagai `button`, setiap input berlabel.
- Toast memakai `aria-live="polite"`; fokus dikembalikan ke pemicu setelah modal atau drawer ditutup.
- Seluruh fungsi dapat dipakai hanya dengan keyboard.

### 4.8 Brief siap tempel untuk alat desain

```markdown
Rancang aplikasi to-do list "Tuntas" untuk mahasiswa. Gaya bersih, hangat, kartu putih
di atas latar biru sangat muda, satu warna aksi biru (#1A73E8), radius 12px,
font Outfit untuk judul dan Inter untuk isi. Buat layar: Hari ini (sapaan + cincin
progres + kolom tambah cepat + daftar task), Semua task (tab status + filter +
pencarian), Minggu (7 kolom), Detail task (drawer kanan), Mode fokus (timer Pomodoro).
Setiap task punya kotak centang bulat, judul, chip kategori, lencana tenggat, ikon
prioritas. Sertakan versi mobile (navigasi bawah, bottom sheet), mode gelap, dan
keadaan kosong, loading, serta error.
```

## 5. Arsitektur, tech stack, dan data

Klien React berbicara dengan server Express lewat REST JSON; server menyimpan data di berkas JSON melalui lapisan repository sehingga penyimpanan dapat diganti (SQLite atau Firestore) tanpa menyentuh logika bisnis.

### 5.1 Tech stack

| Lapisan | Pilihan | Alasan |
| --- | --- | --- |
| Klien | React 19, Vite, Tailwind CSS 4 | Cepat dibangun, sesuai syarat ekosistem JavaScript |
| State server | TanStack Query | Cache, pembaruan optimistis, dan *refetch* saat fokus tanpa kode berulang |
| Routing | React Router | Rute `/`, `/semua`, `/minggu`, `/pengaturan` |
| Seret dan lepas | dnd-kit | Aksesibel dan mendukung keyboard |
| Animasi | Framer Motion | Animasi tata letak daftar |
| Server | Node.js 24 LTS, Express 5 | Sesuai Pendekatan B |
| Validasi | Zod (dipakai di server; skema dibagikan ke klien bila waktu cukup) | Satu sumber aturan |
| Keamanan server | helmet, cors (daftar asal), express-rate-limit | Praktik standar |
| Log | morgan | Jejak permintaan |
| Uji | Vitest + Supertest (server), Vitest + Testing Library (klien) | Bukti tanpa bug |
| Dokumentasi API | OpenAPI 3 + Swagger UI di `/api/docs` | Nilai tambah kualitas backend |
| Deploy | Firebase Hosting (klien), Cloud Run (server) | Teknologi Google diutamakan |

**Catatan penyimpanan:** disk Cloud Run bersifat sementara, sehingga `tasks.json` kembali ke data awal saat instance dimulai ulang. Untuk demo ini dapat diterima dan wajib dicatat di README; bila ingin permanen, ganti repository ke Firestore atau SQLite pada hosting yang punya volume. Atur *maximum instances* = 1 agar data tidak berbeda antar instance. Tanpa login, semua pengunjung berbagi daftar yang sama; tulis ini di README. Deploy ke Cloud Run memerlukan akun penagihan Google Cloud, jadi cek di awal pengerjaan; bila tidak ada, pakai Render untuk server.

### 5.2 Model data Task

| Field | Tipe | Aturan | Bawaan |
| --- | --- | --- | --- |
| `id` | string UUID | Dibuat server, tidak dapat diubah |  |
| `title` | string | Wajib, 1–120 karakter setelah di-*trim* |  |
| `notes` | string | Maksimal 500 karakter | `""` |
| `done` | boolean |  | `false` |
| `priority` | `low`, `medium`, `high` |  | `medium` |
| `category` | string atau null | Maksimal 30 karakter | `null` |
| `dueDate` | string `YYYY-MM-DD` atau null | Tanggal valid | `null` |
| `subtasks` | array `{id, title, done}` | Maksimal 20 item | `[]` |
| `order` | number | Posisi manual dalam daftar | akhir daftar |
| `pomodoros` | integer | Jumlah sesi fokus selesai | `0` |
| `createdAt`, `updatedAt` | string ISO 8601 | Diatur server | waktu saat ini |
| `completedAt` | string ISO 8601 atau null | Terisi saat `done` menjadi `true` | `null` |

## 6. Desain REST API

Basis URL `/api/v1`. Semua body dan respons berupa JSON UTF-8. Respons sukses membungkus data dalam `data`; daftar menambah `meta`.

### 6.1 Endpoint

| Metode | Path | Fungsi | Sukses | Error umum |
| --- | --- | --- | --- | --- |
| GET | `/tasks` | Daftar task dengan filter, urutan, halaman | 200 | 400 parameter query tidak valid |
| GET | `/tasks/:id` | Satu task | 200 | 404 |
| POST | `/tasks` | Buat task | 201 + header `Location` | 422 |
| PATCH | `/tasks/:id` | Ubah sebagian field (judul, `done`, dan lainnya) | 200 | 404, 422 |
| DELETE | `/tasks/:id` | Hapus task | 204 | 404 |
| POST | `/tasks/bulk` | Aksi massal: `complete`, `delete`, `setCategory` | 200 | 422 |
| PATCH | `/tasks/reorder` | Simpan urutan manual (`ids` berurutan) | 200 | 422 |
| GET | `/stats/today` | Total, selesai, persen, terlambat untuk hari ini | 200 |  |
| GET | `/export` | Seluruh task sebagai berkas JSON | 200 |  |
| POST | `/import` | Pulihkan dari JSON hasil ekspor | 200 | 422 |
| GET | `/health` | Pemeriksaan hidup untuk Cloud Run | 200 |  |

**Parameter query `GET /tasks`:** `status` (`all`, `active`, `done`), `priority`, `category`, `q` (cari judul dan catatan), `sort` (`createdAt`, `dueDate`, `priority`, `order`), `dir` (`asc`, `desc`), `page` (mulai 1), `limit` (1–100, bawaan 50).

**Catatan implementasi**

- Daftarkan `PATCH /tasks/reorder` sebelum `PATCH /tasks/:id` agar `reorder` tidak terbaca sebagai `id`.
- Hapus dengan *Urungkan*: task disembunyikan di klien, `DELETE` dikirim setelah 5 detik. Bila halaman ditutup sebelum itu, kirim segera pada event `pagehide` memakai `fetch` dengan `keepalive: true`.
- "Hari ini" mengikuti zona waktu pengguna: klien mengirim `?date=YYYY-MM-DD` ke `/stats/today`, karena jam server bisa UTC.
- F26 menambah field boolean `isFocus` (bawaan `false`) pada model Task; hanya satu task yang boleh bernilai `true`.

### 6.2 Contoh

```json
POST /api/v1/tasks
{ "title": "Laporan PKK", "priority": "high", "category": "Kuliah", "dueDate": "2026-12-18" }

201 Created
{ "data": { "id": "7c1e…", "title": "Laporan PKK", "done": false, "priority": "high",
           "category": "Kuliah", "dueDate": "2026-12-18", "subtasks": [],
           "createdAt": "2026-12-16T16:30:00.000Z" } }
```

### 6.3 Format error seragam

```json
422 Unprocessable Entity
{ "error": { "code": "VALIDATION_ERROR", "message": "Data tidak valid",
            "details": [ { "field": "title", "message": "Judul wajib diisi" } ] } }
```

| Status | Kode | Kapan |
| --- | --- | --- |
| 400 | `BAD_REQUEST` | JSON rusak atau parameter query tidak dikenal |
| 404 | `NOT_FOUND` | Task atau rute tidak ada |
| 413 | `PAYLOAD_TOO_LARGE` | Body lebih dari 100 KB (impor: 1 MB) |
| 422 | `VALIDATION_ERROR` | Field melanggar aturan model |
| 429 | `RATE_LIMITED` | Lebih dari 100 permintaan per menit per IP |
| 500 | `INTERNAL_ERROR` | Kesalahan tak terduga; detail hanya di log, tidak dikirim ke klien |

### 6.4 Standar kualitas backend

- **Berlapis:** route → controller → service → repository; controller tidak menyentuh berkas, service tidak mengenal Express.
- **Penanganan error terpusat:** satu middleware error (Express 5 sudah meneruskan error dari handler `async`), kelas `AppError` dengan status dan kode.
- **Penulisan berkas aman:** tulis ke berkas sementara lalu `rename` (atomik) dan antrean tulis satu per satu agar permintaan bersamaan tidak merusak data.
- **Konfigurasi lewat `.env`** yang divalidasi saat start; `.env.example` ikut di repo.
- **Uji otomatis** untuk setiap endpoint (jalur sukses, 404, 422) dan untuk parser tambah cepat di klien.
- **Idempoten dan aman:** `PATCH` hanya mengubah field yang dikirim; field tak dikenal ditolak, bukan diabaikan diam-diam.

## 7. Struktur folder dan standar kode

Satu repositori monorepo sederhana dengan dua paket terpisah, masing-masing dapat dijalankan sendiri.

```text
tuntas/
├─ client/
│  ├─ src/
│  │  ├─ api/            # httpClient.js, tasksApi.js
│  │  ├─ components/     # ui/ (Button, Chip, Toast), tasks/, layout/
│  │  ├─ features/       # tasks/, focus/, week/
│  │  ├─ hooks/          # useTasks, useDebounce, useHotkeys
│  │  ├─ lib/            # parseQuickAdd.js, date.js
│  │  ├─ pages/          # Today, All, Week, Settings
│  │  ├─ styles/         # tokens.css (variabel warna dan jarak)
│  │  └─ main.jsx
│  ├─ index.html
│  └─ vite.config.js
├─ server/
│  ├─ src/
│  │  ├─ config/          # env.js
│  │  ├─ routes/          # tasks.routes.js, stats.routes.js
│  │  ├─ controllers/
│  │  ├─ services/
│  │  ├─ repositories/    # taskRepository.js (JSON file)
│  │  ├─ middlewares/     # errorHandler, validate, notFound
│  │  ├─ validators/      # task.schema.js (Zod)
│  │  ├─ app.js
│  │  └─ server.js
│  ├─ data/               # tasks.seed.json (tasks.json diabaikan git)
│  ├─ tests/
│  └─ openapi.yaml
├─ docs/                  # PRD, tangkapan layar desain
├─ README.md
├─ .gitignore
└─ .env.example
```

**Standar kode**

- ESLint + Prettier di klien dan server; satu perintah `npm run lint` dan `npm test` di masing-masing.
- Nama berkas komponen `PascalCase.jsx`, selain itu `camelCase.js`; satu komponen satu berkas, maksimal sekitar 150 baris.
- Tidak ada logika bisnis di komponen tampilan; ditaruh di hook atau `lib/`.
- Semua teks antarmuka dalam bahasa Indonesia, terpusat di satu berkas agar mudah diubah.
- Pesan commit gaya *Conventional Commits* (`feat:`, `fix:`, `docs:`) dengan riwayat yang bermakna, karena penilai melihat repositori.
- Tidak ada rahasia di repo: `.env` masuk `.gitignore`, `.env.example` disertakan.

## 8. Kriteria penerimaan dan pemetaan ke rubrik

Setiap poin penilaian soal punya bukti yang dapat diperiksa sebelum mengumpulkan.

| Poin penilaian | Bukti yang harus ada | Cara memeriksa |
| --- | --- | --- |
| Fungsionalitas CRUD | F1–F5 berjalan; data bertahan setelah refresh dan setelah server dimulai ulang lokal | Skenario uji manual di bawah + tes API hijau |
| Clean code dan struktur proyek | Struktur seperti bagian 7; lint tanpa error; tidak ada kode mati | `npm run lint`, baca ulang tiap berkas sebelum commit |
| UI/UX | Semua layar bagian 4.3; keadaan kosong, loading, error; pintasan keyboard | Telusuri seluruh alur sebagai orang yang baru pertama memakai |
| Responsif | Tidak ada scroll horizontal; semua tombol terjangkau jempol | Uji di lebar 360, 768, dan 1280 px (mode perangkat di browser) |
| Kualitas backend | Berlapis, error seragam, validasi, OpenAPI, uji otomatis | `npm test`, buka `/api/docs`, coba input tidak valid lewat Postman atau `curl` |
| Penggunaan AI | Log sesi, tangkapan layar atau tautan chat, catatan koreksi | Folder dan berkas pada bagian 10 |

**Skenario uji manual CRUD** (centang saat lolos)

- [ ] Tambah task dengan judul valid muncul di daftar tanpa refresh.
- [ ] Tambah task dengan judul kosong atau 121 karakter ditolak dengan pesan jelas.
- [ ] Refresh halaman: seluruh task tetap ada.
- [ ] Edit judul lalu refresh: judul baru tetap.
- [ ] Centang selesai lalu refresh: status tetap; batal centang berfungsi.
- [ ] Hapus task: hilang dari daftar, *Urungkan* mengembalikannya, dan setelah 5 detik benar-benar terhapus di server.
- [ ] Matikan server: aplikasi menampilkan pesan error, tidak layar kosong; nyalakan lagi lalu *Coba lagi* berhasil.
- [ ] Buka dua tab, ubah di satu tab: tab lain mutakhir saat difokuskan.
- [ ] Ulangi lima poin pertama di lebar 360 px.

## 9. Urutan pengerjaan dan alur dengan OpenHands (dulu OpenDevin)

Dikerjakan secepatnya, tanpa jadwal per jam dan tanpa target satu hari. Satu-satunya tanggal tetap adalah batas pengumpulan: **20 Desember 2026, pukul 23.59 WIB**. Pekerjaan diatur lewat urutan fase dan kriteria selesai, bukan lewat jam. Agent tidak boleh membuat atau menebak tanggal target, estimasi durasi, atau jadwal lain yang tidak tertulis di PRD ini.

| Fase | Isi | Selesai bila |
| --- | --- | --- |
| 1. Fondasi | Token warna dan desain layar Hari ini serta Semua task (bagian 4 dan 11); repositori, `docs/PRD.md`, `AGENTS.md`, commit pertama, mulai dokumentasi AI | Desain desktop dan mobile disetujui sendiri; commit pertama dan screenshot pertama ada |
| 2. Backend inti | F1–F5, filter, pencarian, format error seragam, tes API | `npm test` hijau |
| 3. Frontend inti | F1–F10 dan F13 | Skenario uji CRUD bagian 8 lolos |
| 4. Fitur pembeda | F15, F16, F26 | Tidak ada tes yang rusak |
| 5. Penyelesaian (wajib) | Uji responsif, perbaiki bug, deploy, README, `deployment.txt`, `github.txt`, uji clone ulang, ZIP | Checklist bagian 10 lengkap |
| 6. Tambahan (opsional) | F11, F12, F14, F17, F20, F27, lalu F18, F19, F21–F25, F28 beserta endpoint `bulk`, `reorder`, `export`, `import` dan rute `/minggu` | Setiap fitur lolos lint dan tes, lalu deploy ulang |

**Aturan urutan**

- Jangan pindah ke fase berikutnya sebelum kriteria selesai fase sebelumnya terpenuhi.
- Bila CRUD (fase 3) belum lolos uji, lewati fase 4 dan perbaiki CRUD lebih dulu.
- Fase 5 selalu dikerjakan sebelum fase 6, supaya berkas pengumpulan siap kapan saja.
- Fase 6 dikerjakan satu fitur per sesi, dan hanya bila fase 5 sudah lolos.
- Jangan tampilkan menu atau tombol untuk fitur yang belum jadi.

### 9.1 Cara bekerja dengan OpenHands

Penilai menilai *cara* memakai AI, bukan hanya hasilnya: AI sebagai asisten, hasilnya ditinjau ulang.

1. Simpan PRD ini sebagai `docs/PRD.md` dan buat `AGENTS.md` berisi stack, struktur folder, standar kode, serta perintah `lint` dan `test`. Minta agent membacanya di awal setiap sesi.
2. Satu sesi satu fitur kecil (misalnya "F1 Create: endpoint dan tesnya"), bukan "buat seluruh aplikasi".
3. Minta rencana singkat lebih dulu; setujui atau koreksi, baru minta kode.
4. Setelah setiap sesi: baca diff, jalankan `npm test` dan `npm run lint`, coba di browser, baru commit.
5. Catat dua atau tiga hal yang kamu koreksi dari hasil agent (bug, celah keamanan, gaya kode) di `docs/ai-log.md`. Ini bukti kamu tidak langsung percaya pada hasil AI.
6. Tangkapan layar fullscreen dari pesan pertama sampai terakhir, disimpan berurutan di `ScreenshotPenggunaanAgents/`. Mulai mengambilnya dari sesi pertama, jangan menunggu akhir.

**Urutan perintah awal ke agent** (sesuaikan kata-katanya)

```text
1. Baca docs/PRD.md dan AGENTS.md. Ringkas dulu pemahamanmu, jangan menulis kode.
2. Buat kerangka server/ (Express, struktur bagian 7) dengan GET /health dan penanganan error terpusat.
3. Implementasikan F1–F5 di server: validasi Zod, repository JSON dengan penulisan atomik, plus tes Supertest.
4. Buat kerangka client/ (Vite, React, Tailwind, token warna dari PRD bagian 4.1) dan halaman Semua task dengan F1–F5.
5. Tambahkan F6–F14 satu per satu; setelah tiap fitur jalankan lint dan tes.
6. Tambahkan fitur tingkat 3 sesuai urutan di PRD bagian 3.3.
```

## 10. Checklist pengumpulan

Isi folder Soal 3, dikompres sebagai `WebDev_ToDoList_[NamaAnda].ZIP` (contoh dari soal: `WebDev_ToDoList_M. Atala Daffa Alfaris.ZIP`).

- [ ] `github.txt`: URL repositori GitHub publik.
- [ ] `deployment.txt`: URL aplikasi yang sudah di-deploy (klien dan dokumentasi API).
- [ ] `README.md`: cara menjalankan klien dan server, variabel `.env`, cara menjalankan tes, catatan penyimpanan di Cloud Run.
- [ ] File `.env` atau kredensial lain yang masuk `.gitignore` (jika ada).
- [ ] `PenggunaanAi.txt`: tautan publik chat dengan AI, **termasuk percakapan penyusunan PRD ini** (wajib karena AI Chat dipakai).
- [ ] Folder `ScreenshotPenggunaanAgents/`: tangkapan layar fullscreen sesi OpenHands dari awal sampai akhir.
- [ ] Repositori publik: commit bermakna, tanpa rahasia, README terbaca dari nol.
- [ ] Uji akhir: clone repositori ke folder baru, ikuti README, dan pastikan aplikasi berjalan.

**Perlu dipastikan:** soal meminta tiga folder (Soal 1, 2, 3) dikompres menjadi `WebDev_SubmissionMember_[NamaAnda].ZIP`, sementara Soal 3 sendiri meminta ZIP bernama `WebDev_ToDoList_[NamaAnda].ZIP`. Asumsi PRD ini: ZIP Soal 3 diletakkan di dalam folder Soal 3 pada ZIP utama; konfirmasikan ke panitia bila ragu.

Untuk Soal 3, ketentuan wajib atau opsional bergantung pada portofolio Soal 2: portofolio lama (dibuat sebelum 20 September 2026) membuat Soal 3 wajib, sedangkan portofolio baru atau yang dibuat dalam tiga bulan terakhir membuatnya opsional.

## 11. Pelengkap perancangan desain

### 11.1 Ciri khas visual: "Langit Hari Ini"

Header beranda berupa gradasi yang berubah mengikuti progres: biru pagi saat 0%, kuning hangat di tengah jalan, hijau lembut saat semua selesai. Cukup CSS gradient, tanpa gambar. Teks di atasnya harus tetap lolos kontras 4,5:1. Ini satu-satunya elemen dekoratif; bagian lain tetap tenang.

**Logo:** tanda centang yang ujung kanannya naik seperti matahari terbit, di samping tulisan *Tuntas* (Outfit 600).

### 11.2 Wireframe beranda

```text
DESKTOP
+----------------+-------------------------------------------+
| Tuntas         |  Selamat pagi!                   ( 60% )  |
|                |  3 dari 5 selesai                         |
| > Hari ini     |  [ + Tambah task... !tinggi #kuliah     ] |
|   Semua task   |                                           |
|                |  SATU HAL UTAMA                           |
|                |  [ ( ) Laporan PKK        Besok  Tinggi ] |
| Kategori       |                                           |
|  # Kuliah      |  TERLAMBAT                                |
|  # Organisasi  |  | ( ) Kumpulkan absensi   Tunda ke besok |
|                |  HARI INI                                 |
|                |    ( ) Baca materi Basis Data   # Kuliah  |
+----------------+-------------------------------------------+

MOBILE (360 px)
+--------------------------+
| Selamat pagi!    ( 60% ) |
| [ + Tambah task...     ] |
| [ Satu hal utama       ] |
| ( ) Kumpulkan absensi    |
| ( ) Baca materi          |
+--------------------------+
|   Hari ini  |  Semua     |
+--------------------------+
```

### 11.3 Teks antarmuka

| Situasi | Teks |
| --- | --- |
| Belum ada task | "Belum ada yang perlu dikerjakan. Tulis satu hal dulu." |
| Semua selesai | "Tuntas! Waktunya istirahat." |
| Pencarian kosong | "Tidak ada task yang cocok. Coba kata lain." |
| Server tidak terjangkau | "Belum bisa terhubung ke server." + tombol *Coba lagi* |
| Task dihapus | "Task dihapus." + tombol *Urungkan* |
| Judul kosong | "Isi judul task dulu." |

### 11.4 Aturan parser tambah cepat (F15)

| Ketikan | Hasil |
| --- | --- |
| `!rendah`, `!sedang`, `!tinggi` | Prioritas |
| `#nama` | Kategori |
| `hari ini`, `besok`, `lusa` di akhir judul (sebelum penanda) | Tenggat |

Kata yang tidak cocok tetap menjadi bagian judul. Setiap chip pratinjau bisa dihapus bila parser salah menebak.

### 11.5 Data contoh untuk desain dan `tasks.seed.json`

| Judul | Kategori | Prioritas | Tenggat | Status |
| --- | --- | --- | --- | --- |
| Laporan PKK | Kuliah | Tinggi | Besok | Aktif |
| Kumpulkan absensi panitia | Organisasi | Sedang | Kemarin | Aktif |
| Baca materi Basis Data | Kuliah | Sedang | Hari ini | Aktif |
| Cuci sepatu | Pribadi | Rendah | Tanpa tenggat | Selesai |

Tanggal di berkas seed dihitung relatif terhadap hari server pertama kali dijalankan, agar demo tidak terlihat basi.
