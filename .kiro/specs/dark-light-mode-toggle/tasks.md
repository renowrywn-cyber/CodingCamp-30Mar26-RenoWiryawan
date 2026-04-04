# Implementation Plan: Dark/Light Mode Toggle

## Overview

Implementasi dark/light mode toggle menggunakan file baru `js/theme.js` dan `css/theme.css` tanpa menyentuh `js/app.js` atau `css/styles.css`. Tombol toggle dibuat secara programatik dan disisipkan ke DOM. Preferensi disimpan di `localStorage` dengan fallback ke `prefers-color-scheme`.

## Tasks

- [x] 1. Buat file `css/theme.css` dengan CSS Custom Properties
  - Definisikan variabel warna di `:root` untuk light mode (default)
  - Definisikan override variabel di `[data-theme="dark"]` untuk dark mode
  - Tambahkan styling `.tombol-tema` (posisi pojok kanan atas, ukuran minimal 44×44px)
  - Tambahkan `transition: color, background-color, border-color 300ms ease` pada semua elemen
  - Tambahkan focus ring pada `.tombol-tema:focus-visible`
  - Sertakan komentar Bahasa Indonesia di setiap blok
  - _Requirements: 2.3, 2.4, 2.5, 2.6, 5.3, 5.4, 6.4_

- [x] 2. Buat file `js/theme.js` — fungsi inti tema
  - [x] 2.1 Implementasikan fungsi-fungsi private: `bacaPreferensi()`, `bacaPreferensiSistem()`, `simpanPreferensi(tema)`, `terapkanTema(tema)`
    - `bacaPreferensi()`: baca `localStorage["expense-tracker-theme"]`, tangkap error dengan try/catch
    - `bacaPreferensiSistem()`: baca `window.matchMedia("(prefers-color-scheme: dark)")`, fallback ke light
    - `simpanPreferensi(tema)`: tulis ke `localStorage["expense-tracker-theme"]`, tangkap error
    - `terapkanTema(tema)`: set/hapus `data-theme="dark"` pada `document.documentElement`, panggil `perbaruiTombol(tema)`
    - Sertakan komentar Bahasa Indonesia di setiap fungsi
    - _Requirements: 2.1, 2.2, 3.1, 3.5, 4.1, 4.4, 6.2, 6.3_

  - [ ]* 2.2 Tulis property test P4: Atribut DOM mencerminkan mode aktif
    - **Property 4: Atribut DOM mencerminkan mode aktif**
    - **Validates: Requirements 2.1, 2.2**

  - [x] 2.3 Implementasikan fungsi `buatTombolToggle()` dan `perbaruiTombol(tema)`
    - `buatTombolToggle()`: buat elemen `<button class="tombol-tema">`, set `tabindex="0"`, sisipkan ke `document.body`
    - `perbaruiTombol(tema)`: set `textContent` (☀️/🌙), `aria-pressed` ("true"/"false"), `aria-label` (string non-kosong)
    - _Requirements: 1.1, 1.2, 1.3, 1.5, 5.1, 5.2, 5.4, 6.2, 6.3_

  - [ ]* 2.4 Tulis property test P1: Ikon tombol mencerminkan mode aktif
    - **Property 1: Ikon tombol mencerminkan mode aktif**
    - **Validates: Requirements 1.2, 1.5**

  - [ ]* 2.5 Tulis property test P2: Atribut aksesibilitas mencerminkan state tema
    - **Property 2: Atribut aksesibilitas mencerminkan state tema**
    - **Validates: Requirements 1.3, 5.2**

- [x] 3. Implementasikan fungsi publik `js/theme.js`
  - [x] 3.1 Implementasikan `toggleTema()` dan `inisialisasiTema()`
    - `toggleTema()`: baca tema aktif via `dapatkanTemaAktif()`, balik ke tema lain, panggil `terapkanTema()` dan `simpanPreferensi()`
    - `inisialisasiTema()`: panggil `bacaPreferensi()` → fallback `bacaPreferensiSistem()` → fallback `"light"`, panggil `buatTombolToggle()` lalu `terapkanTema()`, daftarkan event listener `DOMContentLoaded`
    - Export `inisialisasiTema`, `toggleTema`, `dapatkanTemaAktif`
    - _Requirements: 1.4, 3.2, 3.3, 3.4, 4.1, 6.1_

  - [ ]* 3.2 Tulis property test P3: Toggle adalah operasi round-trip
    - **Property 3: Toggle adalah operasi round-trip**
    - **Validates: Requirements 1.4**

  - [ ]* 3.3 Tulis property test P5: Preferensi tersimpan dan terbaca kembali
    - **Property 5: Preferensi tersimpan dan terbaca kembali dengan benar**
    - **Validates: Requirements 3.1, 3.2**

  - [ ]* 3.4 Tulis property test P6: Isolasi kunci localStorage
    - **Property 6: Isolasi kunci localStorage**
    - **Validates: Requirements 3.5**

- [x] 4. Checkpoint — Pastikan semua tests lulus
  - Pastikan semua tests lulus, tanyakan ke user jika ada pertanyaan.

- [x] 5. Buat file `tests/theme.test.js` dengan unit tests
  - Install `fast-check` sebagai dev dependency: `npm install --save-dev fast-check`
  - Setup mock `localStorage` dan `window.matchMedia` menggunakan `vi.fn()`
  - Setup DOM minimal dengan `document.body.innerHTML` di `beforeEach`
  - Tulis unit tests untuk `inisialisasiTema`: light mode default, dark dari localStorage, light dari localStorage, system preference dark, localStorage tidak tersedia, nilai localStorage tidak valid
  - Tulis unit tests untuk tombol: tombol ada di DOM setelah inisialisasi, tombol dapat difokus (tabindex)
  - Tulis semua 6 property-based tests (P1–P6) menggunakan `fc.assert` + `fc.property` + `fc.constantFrom`
  - Setiap property test dijalankan minimum 100 iterasi (`numRuns: 100`)
  - _Requirements: 1.2, 1.3, 1.4, 2.1, 2.2, 3.1, 3.2, 3.5, 5.1, 5.2_

- [x] 6. Modifikasi minimal `index.html`
  - Tambahkan `<link rel="stylesheet" href="css/theme.css" />` di dalam `<head>` setelah baris `styles.css`
  - Tambahkan `<script type="module" src="js/theme.js"></script>` sebelum `</body>`
  - Tidak mengubah elemen HTML yang sudah ada
  - _Requirements: 4.2, 4.3_

- [x] 7. Final checkpoint — Pastikan semua tests lulus
  - Pastikan semua tests lulus, tanyakan ke user jika ada pertanyaan.

## Notes

- Tasks bertanda `*` bersifat opsional dan bisa dilewati untuk MVP yang lebih cepat
- Setiap task mereferensikan requirements spesifik untuk keterlacakan
- `js/app.js` dan `css/styles.css` **tidak boleh diubah sama sekali**
- Property tests memvalidasi invariant universal; unit tests memvalidasi contoh spesifik dan edge case
- Komentar kode ditulis dalam Bahasa Indonesia agar ramah pemula
