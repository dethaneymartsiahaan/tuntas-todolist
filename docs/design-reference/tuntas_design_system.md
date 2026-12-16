---
name: "Tuntas — Design System"
description: "Sistem desain bersih, hangat, dan bertenaga untuk aplikasi to-do list mahasiswa Tuntas."
---

## Overview

Tuntas adalah aplikasi manajemen tugas harian yang dirancang khusus untuk mahasiswa. Sistem desain ini mengusung gaya **bersih, hangat, dan bertenaga** dengan kepadatan sedang agar pengguna dapat memindai prioritas kuliah, organisasi, dan urusan pribadi tanpa terasa terbebani. Antarmuka menggunakan latar terang yang tenang, permukaan kartu putih yang tegas dengan garis batas tipis 1px, serta aksen biru cerah yang membangkitkan fokus pagi hari.

Semua teks antarmuka menggunakan Bahasa Indonesia yang lugas, ramah, dan berorientasi tindakan. Status tidak pernah disampaikan hanya lewat warna—setiap status wajib dipasangkan dengan ikon atau label teks yang jelas, serta menjaga rasio kontras teks minimal 4,5:1.

## Colors

Palet warna Tuntas bertumpu pada latar biru-abu lembut (`#F6F8FC`) dan kartu putih bersih (`#FFFFFF`) agar konten tugas tetap menjadi pusat perhatian. Biru primer (`#1A73E8`) dipakai secara hemat untuk satu aksi utama per layar dan penanda fokus aktif, sementara warna semantik (`sukses`, `peringatan`, `bahaya`) hanya digunakan untuk status tugas dan tenggat.

- **Latar & Permukaan:** `surface` (`#F6F8FC`) untuk kanvas aplikasi dan `surface-card` (`#FFFFFF`) untuk kartu tugas serta sidebar.
- **Teks & Garis:** `on-surface` (`#1F2430`) untuk judul dan isi utama, `on-surface-secondary` (`#5F6877`) untuk metadata, dan `outline` (`#E3E6EE`) untuk garis pemisah 1px.
- **Primer:** `primary` (`#1A73E8`) untuk tombol aksi utama dan status aktif; `primary-soft` (`#E8F0FE`) untuk sorotan halus dan menu aktif.
- **Semantik:** `success` (`#1E8E3E`) untuk penyelesaian, `warning` (`#B06000`) untuk prioritas tinggi atau pengingat, dan `danger` (`#D93025`) untuk tugas terlambat serta aksi hapus.

```yaml
colors:
  surface: "#F6F8FC"
  surface-card: "#FFFFFF"
  on-surface: "#1F2430"
  on-surface-secondary: "#5F6877"
  outline: "#E3E6EE"
  primary: "#1A73E8"
  on-primary: "#FFFFFF"
  primary-soft: "#E8F0FE"
  on-primary-soft: "#004493"
  success: "#1E8E3E"
  on-success: "#101010"
  success-soft: "#E6F4EA"
  on-success-soft: "#137333"
  warning: "#B06000"
  on-warning: "#FFFFFF"
  warning-soft: "#FEF7E0"
  on-warning-soft: "#AB5E00"
  danger: "#D93025"
  on-danger: "#FFFFFF"
  danger-soft: "#FCE8E6"
  on-danger-soft: "#B31412"
  morning-start: "#E8F0FE"
  morning-end: "#F6F9FF"
  warm-start: "#FEF7E0"
  warm-end: "#FFFDF5"
  complete-start: "#E6F4EA"
  complete-end: "#F4FBF6"
```

## Typography

Tipografi memadukan **Outfit** (bobot 600) untuk judul halaman, sapaan, dan angka progres besar dengan **Inter** (bobot 400, 500, 600) untuk isi teks, metadata, dan label kontrol. Skala ukuran mengikuti deret tetap `12 / 14 / 16 / 20 / 28 / 40px`. Angka progres dan hitungan tugas selalu memakai `tabular-nums`.

Ikon menggunakan **Material Symbols Rounded** berukuran standar `20px` dengan ketebalan seragam.

Icons: Material Symbols Rounded

```yaml
typography:
  display-lg:
    fontFamily: "Outfit"
    fontSize: 40px
    fontWeight: 600
    lineHeight: 48px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Outfit"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Outfit"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Outfit"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.15px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 24px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
  label-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
  caption:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
```

## Layout & Spacing

Tata letak desktop (1440px) memakai struktur dua kolom: sidebar navigasi tetap selebar `260px` di kiri dan area konten utama yang terpusat dengan lebar maksimal `720px` di kanan. Seluruh jarak menggunakan kelipatan `4px`. Kartu tugas memiliki padding seragam `16px` dan jarak antar kartu `8px` untuk menjaga ritme pemindaian yang nyaman.

```yaml
spacing:
  space-1: 4px
  space-2: 8px
  space-3: 12px
  space-4: 16px
  space-5: 20px
  space-6: 24px
  space-8: 32px
  space-10: 40px
  space-12: 48px
```

## Elevation & Depth

Tuntas menggunakan **elevasi garis 1px** (`border: 1px solid #E3E6EE`) tanpa bayangan jatuh pada kartu, input, maupun sidebar agar tampilan tetap ringan dan fokus. Bayangan lembut (`0 12px 32px -8px rgba(31, 36, 48, 0.12)`) dicadangkan khusus untuk modal dan drawer yang mengambang di atas konten.

## Shapes

Sudut membulat `12px` diterapkan secara konsisten pada kartu tugas, banner progres, dan kolom input. Seluruh chip kategori, lencana prioritas, serta kotak centang tugas menggunakan radius penuh (`9999px`) agar mudah dibedakan dari wadah konten.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  card: 12px
  input: 12px
  full: 9999px
```

## Motion & Micro-interaction

Gerakan terasa sigap dan hangat tanpa animasi dekoratif yang berlebihan. Perubahan status centang dan tombol aksi saat hover berlangsung cepat dalam 150ms, sedangkan cincin progres bertransisi halus dalam 400ms saat persentase penyelesaian berubah.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  progress-ring:
    duration: 400ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Nada bicara:** Hangat, ringkas, dan menyemangati mahasiswa tanpa terasa menggurui ("Selamat pagi!", "3 dari 5 selesai").
- **Kapitalisasi:** Sentence case untuk judul tugas, tombol, dan label menu ("Semua task", "Tunda ke besok", "Satu hal utama").
- **Label aksi:** Selalu gunakan frasa kata kerja yang jelas ("Tunda ke besok", "Tambah task", "Edit task", "Hapus task"). Satu layar hanya memiliki satu tombol primer (`bg-primary`).
- **Status aksesibel:** Setiap status (Terlambat, Prioritas tinggi, Kategori, Selesai) wajib menyertakan ikon atau label teks eksplisit—tidak pernah mengandalkan warna semata.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
