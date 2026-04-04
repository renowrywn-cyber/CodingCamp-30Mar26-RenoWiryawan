# Requirements Document

## Introduction

Fitur Dark/Light Mode Toggle memungkinkan pengguna aplikasi Expense & Budget Visualizer untuk beralih antara tampilan terang (light mode) dan tampilan gelap (dark mode). Preferensi tampilan pengguna akan disimpan secara otomatis sehingga tidak perlu diatur ulang setiap kali membuka aplikasi.

Fitur ini diimplementasikan **tanpa mengubah kode yang sudah ada** — hanya menambahkan file baru (`js/theme.js` dan `css/theme.css`) serta satu baris `<link>` dan satu baris `<script>` di `index.html`. Kode ditulis dengan gaya yang mudah dipahami pemula.

## Glossary

- **Theme_Manager**: Modul JavaScript baru (`js/theme.js`) yang bertanggung jawab mengelola logika dark/light mode.
- **Toggle_Button**: Tombol antarmuka yang ditampilkan di pojok kanan atas halaman untuk beralih mode.
- **Dark_Mode**: Tampilan dengan latar belakang gelap dan teks terang, cocok untuk kondisi cahaya rendah.
- **Light_Mode**: Tampilan default dengan latar belakang terang dan teks gelap.
- **Theme_Preference**: Nilai `"dark"` atau `"light"` yang disimpan di `localStorage` dengan kunci `expense-tracker-theme`.
- **CSS_Variable**: Variabel CSS (contoh: `--bg-color`) yang nilainya berubah tergantung mode aktif.
- **Transition**: Animasi perpindahan warna yang halus saat mode berganti.
- **System_Preference**: Preferensi tampilan yang diatur di sistem operasi pengguna (`prefers-color-scheme`).

---

## Requirements

### Requirement 1: Toggle Button

**User Story:** Sebagai pengguna, saya ingin melihat tombol toggle yang jelas di halaman, sehingga saya bisa dengan mudah beralih antara dark mode dan light mode kapan saja.

#### Acceptance Criteria

1. THE Toggle_Button SHALL ditampilkan di pojok kanan atas halaman pada semua ukuran layar.
2. THE Toggle_Button SHALL menampilkan ikon matahari (☀️) saat dark mode aktif dan ikon bulan (🌙) saat light mode aktif.
3. THE Toggle_Button SHALL memiliki label teks aksesibel (`aria-label`) yang mendeskripsikan aksi yang akan dilakukan (contoh: "Switch to light mode").
4. WHEN pengguna mengklik Toggle_Button, THE Theme_Manager SHALL beralih mode dari light ke dark atau dari dark ke light.
5. WHEN mode berganti, THE Toggle_Button SHALL memperbarui ikon dan `aria-label`-nya secara langsung tanpa memuat ulang halaman.

---

### Requirement 2: Penerapan Tema Visual

**User Story:** Sebagai pengguna, saya ingin seluruh tampilan aplikasi berubah saat saya mengaktifkan dark mode, sehingga pengalaman visual saya konsisten di semua bagian halaman.

#### Acceptance Criteria

1. WHEN dark mode diaktifkan, THE Theme_Manager SHALL menambahkan atribut `data-theme="dark"` pada elemen `<html>`.
2. WHEN light mode diaktifkan, THE Theme_Manager SHALL menghapus atribut `data-theme` dari elemen `<html>` (atau menetapkannya ke `"light"`).
3. THE CSS_Variable SHALL mendefinisikan warna latar belakang, warna teks, warna kartu/section, warna border, dan warna aksen untuk kedua mode.
4. WHILE dark mode aktif, THE CSS_Variable untuk latar belakang halaman SHALL bernilai warna gelap (contoh: `#0f172a`).
5. WHILE light mode aktif, THE CSS_Variable untuk latar belakang halaman SHALL bernilai warna terang (contoh: `#f5f5f5`).
6. THE Transition SHALL berlangsung selama 300ms dengan fungsi `ease` pada properti `color`, `background-color`, dan `border-color` di seluruh elemen.

---

### Requirement 3: Penyimpanan Preferensi

**User Story:** Sebagai pengguna, saya ingin preferensi mode saya tersimpan secara otomatis, sehingga saya tidak perlu mengatur ulang setiap kali membuka aplikasi.

#### Acceptance Criteria

1. WHEN pengguna beralih mode, THE Theme_Manager SHALL menyimpan nilai `"dark"` atau `"light"` ke `localStorage` dengan kunci `expense-tracker-theme`.
2. WHEN halaman dimuat, THE Theme_Manager SHALL membaca Theme_Preference dari `localStorage` dan menerapkan mode yang tersimpan sebelum halaman ditampilkan.
3. IF Theme_Preference tidak ditemukan di `localStorage`, THEN THE Theme_Manager SHALL membaca System_Preference dari `prefers-color-scheme` media query.
4. IF System_Preference tidak tersedia, THEN THE Theme_Manager SHALL menerapkan light mode sebagai default.
5. THE Theme_Manager SHALL menyimpan Theme_Preference hanya menggunakan kunci `expense-tracker-theme` agar tidak konflik dengan kunci `expense-tracker-transactions` milik aplikasi utama.

---

### Requirement 4: Tidak Mengubah Kode yang Sudah Ada

**User Story:** Sebagai developer pemula, saya ingin fitur baru ditambahkan tanpa menyentuh file yang sudah ada, sehingga saya tidak perlu khawatir merusak fungsionalitas yang sudah berjalan.

#### Acceptance Criteria

1. THE Theme_Manager SHALL diimplementasikan sepenuhnya dalam file baru `js/theme.js` tanpa memodifikasi `js/app.js`.
2. THE CSS_Variable untuk dark/light mode SHALL didefinisikan dalam file baru `css/theme.css` tanpa memodifikasi `css/styles.css`.
3. THE Toggle_Button SHALL ditambahkan ke `index.html` hanya dengan menyisipkan elemen baru, tanpa mengubah elemen HTML yang sudah ada.
4. WHEN `js/theme.js` dimuat, THE Theme_Manager SHALL beroperasi secara independen tanpa mengimpor atau memodifikasi fungsi dari `js/app.js`.

---

### Requirement 5: Aksesibilitas dan Kemudahan Penggunaan

**User Story:** Sebagai pengguna dengan kebutuhan aksesibilitas, saya ingin toggle button dapat digunakan dengan keyboard dan screen reader, sehingga semua pengguna dapat menikmati fitur ini.

#### Acceptance Criteria

1. THE Toggle_Button SHALL dapat difokus dan diaktifkan menggunakan tombol keyboard (Enter dan Space).
2. THE Toggle_Button SHALL memiliki atribut `aria-pressed` yang bernilai `"true"` saat dark mode aktif dan `"false"` saat light mode aktif.
3. WHEN Toggle_Button mendapat fokus keyboard, THE Toggle_Button SHALL menampilkan indikator fokus yang terlihat jelas (focus ring).
4. THE Toggle_Button SHALL memiliki ukuran area klik minimal 44×44 piksel sesuai panduan aksesibilitas WCAG 2.1.

---

### Requirement 6: Kode Ramah Pemula

**User Story:** Sebagai developer pemula, saya ingin kode fitur ini mudah dibaca dan dipahami, sehingga saya bisa belajar dari kode tersebut.

#### Acceptance Criteria

1. THE Theme_Manager SHALL ditulis menggunakan JavaScript vanilla (ES Modules) tanpa library eksternal.
2. THE Theme_Manager SHALL menyertakan komentar penjelasan dalam Bahasa Indonesia di setiap fungsi dan blok logika penting.
3. THE Theme_Manager SHALL menggunakan nama variabel dan fungsi yang deskriptif dan mudah dipahami (contoh: `aktifkanDarkMode`, `simpanPreferensi`).
4. THE CSS_Variable SHALL menggunakan nama yang jelas dan konsisten (contoh: `--warna-latar`, `--warna-teks`).
