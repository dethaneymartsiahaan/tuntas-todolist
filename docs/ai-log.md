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
