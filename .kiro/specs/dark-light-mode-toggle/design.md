# Design Document: Dark/Light Mode Toggle

## Overview

Fitur Dark/Light Mode Toggle menambahkan kemampuan bagi pengguna untuk beralih antara tampilan terang dan gelap pada aplikasi Expense & Budget Visualizer. Implementasi dilakukan **sepenuhnya melalui file baru** (`js/theme.js` dan `css/theme.css`) tanpa menyentuh kode yang sudah ada.

Pendekatan utama:
- CSS Custom Properties (variabel CSS) digunakan untuk mendefinisikan palet warna kedua mode
- Atribut `data-theme="dark"` pada elemen `<html>` menjadi selektor CSS untuk mengaktifkan dark mode
- `localStorage` menyimpan preferensi pengguna dengan kunci `expense-tracker-theme`
- `prefers-color-scheme` media query digunakan sebagai fallback jika belum ada preferensi tersimpan
- Semua logika JavaScript ditulis dalam `js/theme.js` sebagai ES Module mandiri

---

## Architecture

```mermaid
graph TD
    A[index.html] -->|memuat| B[css/theme.css]
    A -->|memuat| C[js/theme.js]
    A -->|memuat| D[css/styles.css]
    A -->|memuat| E[js/app.js]

    C -->|membaca/menulis| F[localStorage\nkunci: expense-tracker-theme]
    C -->|membaca| G[prefers-color-scheme\nmedia query]
    C -->|memodifikasi atribut| H[html element\ndata-theme]
    H -->|mengaktifkan variabel CSS| B
    B -->|menimpa warna| D

    subgraph "File Baru (tidak mengubah yang lama)"
        B
        C
    end

    subgraph "File Lama (tidak diubah)"
        D
        E
    end
```

### Alur Inisialisasi

```mermaid
sequenceDiagram
    participant Browser
    participant theme.js
    participant localStorage
    participant OS as System Preference

    Browser->>theme.js: Halaman dimuat (DOMContentLoaded)
    theme.js->>localStorage: Baca "expense-tracker-theme"
    alt Preferensi tersimpan
        localStorage-->>theme.js: "dark" atau "light"
        theme.js->>Browser: Terapkan tema tersimpan
    else Tidak ada preferensi
        theme.js->>OS: Cek prefers-color-scheme
        alt OS dark mode
            OS-->>theme.js: dark
            theme.js->>Browser: Terapkan dark mode
        else OS light mode atau tidak tersedia
            theme.js->>Browser: Terapkan light mode (default)
        end
    end
    theme.js->>Browser: Render toggle button
```

### Alur Toggle

```mermaid
sequenceDiagram
    participant User
    participant Button as Toggle Button
    participant theme.js
    participant localStorage

    User->>Button: Klik / tekan Enter / Space
    Button->>theme.js: panggil toggleTema()
    theme.js->>theme.js: Cek tema aktif saat ini
    theme.js->>Browser: Set/hapus data-theme="dark" pada <html>
    theme.js->>Button: Perbarui ikon & aria-label & aria-pressed
    theme.js->>localStorage: Simpan preferensi baru
```

---

## Components and Interfaces

### 1. `js/theme.js` — Theme Manager Module

Module JavaScript mandiri yang diekspor sebagai ES Module. Tidak mengimpor apapun dari `js/app.js`.

```javascript
// Fungsi-fungsi yang diekspor (public API)
export function inisialisasiTema()   // Dipanggil saat halaman dimuat
export function toggleTema()         // Dipanggil saat tombol diklik
export function dapatkanTemaAktif()  // Mengembalikan "dark" atau "light"

// Fungsi internal (private, tidak diekspor)
function terapkanTema(tema)          // Menerapkan tema ke DOM
function simpanPreferensi(tema)      // Menyimpan ke localStorage
function bacaPreferensi()            // Membaca dari localStorage
function bacaPreferensiSistem()      // Membaca prefers-color-scheme
function buatTombolToggle()          // Membuat elemen tombol di DOM
function perbaruiTombol(tema)        // Memperbarui ikon & aria attributes
```

### 2. `css/theme.css` — Theme Stylesheet

File CSS yang mendefinisikan CSS Custom Properties untuk kedua mode dan styling tombol toggle.

Struktur:
- `:root` — variabel default (light mode)
- `[data-theme="dark"]` — override variabel untuk dark mode
- `.tombol-tema` — styling tombol toggle
- `.tombol-tema:focus-visible` — focus ring aksesibel
- `* { transition: ... }` — animasi perpindahan warna

### 3. Modifikasi `index.html` (penambahan saja)

Dua baris ditambahkan tanpa mengubah elemen yang ada:
- `<link rel="stylesheet" href="css/theme.css" />` di dalam `<head>`
- `<script type="module" src="js/theme.js"></script>` sebelum `</body>`

Tombol toggle dibuat secara programatik oleh `js/theme.js` dan disisipkan ke DOM, sehingga tidak perlu mengubah HTML secara manual.

---

## Data Models

### Theme Preference (localStorage)

```
Kunci  : "expense-tracker-theme"
Nilai  : "dark" | "light"
Tipe   : string
Contoh : localStorage.setItem("expense-tracker-theme", "dark")
```

Kunci ini berbeda dari kunci aplikasi utama (`"expense-tracker-transactions"`) sehingga tidak ada konflik.

### DOM State

```
Elemen : <html>
Atribut: data-theme
Nilai  : "dark" (dark mode aktif) | tidak ada atribut (light mode aktif)
```

### Toggle Button State

```javascript
{
  "aria-pressed": "true" | "false",   // true = dark mode aktif
  "aria-label"  : string,             // "Aktifkan light mode" | "Aktifkan dark mode"
  "textContent" : "☀️" | "🌙"        // ☀️ = sedang dark, 🌙 = sedang light
}
```

### CSS Custom Properties

| Variabel CSS         | Light Mode  | Dark Mode   | Keterangan              |
|----------------------|-------------|-------------|-------------------------|
| `--warna-latar`      | `#f5f5f5`   | `#0f172a`   | Latar belakang halaman  |
| `--warna-teks`       | `#1a1a1a`   | `#e2e8f0`   | Warna teks utama        |
| `--warna-kartu`      | `#ffffff`   | `#1e293b`   | Latar belakang section  |
| `--warna-border`     | `#e5e7eb`   | `#334155`   | Warna garis border      |
| `--warna-aksen`      | `#2563eb`   | `#60a5fa`   | Warna aksen/tombol      |
| `--warna-teks-redup` | `#666666`   | `#94a3b8`   | Teks sekunder/meta      |
| `--warna-input-bg`   | `#ffffff`   | `#1e293b`   | Latar input form        |
| `--warna-input-border`| `#cccccc`  | `#475569`   | Border input form       |


---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Ikon tombol mencerminkan mode aktif

*For any* state tema (dark atau light), ikon yang ditampilkan pada Toggle_Button harus selalu mencerminkan mode yang sedang aktif — ikon matahari (☀️) saat dark mode aktif, ikon bulan (🌙) saat light mode aktif.

**Validates: Requirements 1.2, 1.5**

---

### Property 2: Atribut aksesibilitas mencerminkan state tema

*For any* state tema, atribut `aria-pressed` pada Toggle_Button harus bernilai `"true"` ketika dark mode aktif dan `"false"` ketika light mode aktif, dan `aria-label` harus selalu berisi string non-kosong yang mendeskripsikan aksi.

**Validates: Requirements 1.3, 5.2**

---

### Property 3: Toggle adalah operasi round-trip

*For any* state tema awal, memanggil `toggleTema()` dua kali berturut-turut harus mengembalikan tema ke state semula — baik dari light→dark→light maupun dari dark→light→dark.

**Validates: Requirements 1.4**

---

### Property 4: Atribut DOM mencerminkan mode aktif

*For any* pemanggilan fungsi yang mengaktifkan dark mode, elemen `<html>` harus memiliki atribut `data-theme="dark"`. *For any* pemanggilan fungsi yang mengaktifkan light mode, elemen `<html>` tidak boleh memiliki `data-theme="dark"`.

**Validates: Requirements 2.1, 2.2**

---

### Property 5: Preferensi tersimpan dan terbaca kembali dengan benar

*For any* nilai tema ("dark" atau "light"), setelah tema diterapkan dan preferensi disimpan, memanggil fungsi inisialisasi ulang harus menerapkan tema yang sama persis dengan yang disimpan sebelumnya.

**Validates: Requirements 3.1, 3.2**

---

### Property 6: Isolasi kunci localStorage

*For any* urutan operasi toggle, `js/theme.js` hanya boleh membaca dan menulis ke kunci `"expense-tracker-theme"` di localStorage — tidak boleh membuat, mengubah, atau menghapus kunci lain.

**Validates: Requirements 3.5**

---

## Error Handling

### Kasus-kasus Error yang Ditangani

| Situasi | Penanganan |
|---------|-----------|
| `localStorage` tidak tersedia (private browsing, storage penuh) | Tangkap exception dengan `try/catch`, lanjutkan tanpa menyimpan preferensi |
| `localStorage` berisi nilai tidak valid (bukan "dark"/"light") | Abaikan nilai, gunakan fallback ke `prefers-color-scheme` atau light mode |
| Elemen `<html>` tidak ditemukan di DOM | Guard clause: cek `document.documentElement` sebelum memodifikasi atribut |
| `prefers-color-scheme` tidak didukung browser | Tangkap dengan `try/catch` atau cek `window.matchMedia`, fallback ke light mode |
| Script dimuat sebelum DOM siap | Gunakan event `DOMContentLoaded` untuk memastikan DOM sudah tersedia |

### Strategi Fallback

```
localStorage ada & valid → gunakan nilai tersimpan
    ↓ (tidak ada / tidak valid)
prefers-color-scheme tersedia → gunakan preferensi sistem
    ↓ (tidak tersedia)
Default: light mode
```

---

## Testing Strategy

### Pendekatan Dual Testing

Fitur ini menggunakan dua pendekatan pengujian yang saling melengkapi:

1. **Unit Tests** — memverifikasi contoh spesifik, edge case, dan kondisi error
2. **Property-Based Tests** — memverifikasi properti universal yang berlaku untuk semua input

### Library yang Digunakan

- **Test runner**: Vitest (sudah ada di project)
- **Property-based testing**: `fast-check` (library PBT untuk JavaScript/TypeScript)
  - Install: `npm install --save-dev fast-check`
  - Setiap property test dijalankan minimum **100 iterasi**

### Unit Tests (tests/theme.test.js)

Unit test fokus pada contoh konkret dan edge case:

```javascript
// Contoh unit test
describe('inisialisasiTema', () => {
  it('menerapkan light mode saat tidak ada preferensi tersimpan dan tidak ada system preference', () => { ... })
  it('menerapkan dark mode saat localStorage berisi "dark"', () => { ... })
  it('menerapkan light mode saat localStorage berisi "light"', () => { ... })
  it('menggunakan system preference dark saat localStorage kosong', () => { ... })
  it('menangani localStorage yang tidak tersedia tanpa error', () => { ... })
  it('mengabaikan nilai localStorage yang tidak valid', () => { ... })
})

describe('buatTombolToggle', () => {
  it('tombol ada di DOM setelah inisialisasi', () => { ... })
  it('tombol dapat difokus dengan keyboard (tabindex)', () => { ... })
})
```

### Property-Based Tests (tests/theme.test.js)

Setiap property dari design document diimplementasikan sebagai satu property-based test:

```javascript
import fc from 'fast-check'

// Feature: dark-light-mode-toggle, Property 1: Ikon tombol mencerminkan mode aktif
test('P1: ikon selalu mencerminkan mode aktif', () => {
  fc.assert(fc.property(
    fc.constantFrom('dark', 'light'),
    (tema) => {
      terapkanTema(tema)
      const ikon = document.querySelector('.tombol-tema').textContent
      if (tema === 'dark') return ikon === '☀️'
      else return ikon === '🌙'
    }
  ), { numRuns: 100 })
})

// Feature: dark-light-mode-toggle, Property 2: Atribut aksesibilitas mencerminkan state tema
test('P2: aria-pressed dan aria-label selalu valid', () => {
  fc.assert(fc.property(
    fc.constantFrom('dark', 'light'),
    (tema) => {
      terapkanTema(tema)
      const btn = document.querySelector('.tombol-tema')
      const ariaPressed = btn.getAttribute('aria-pressed')
      const ariaLabel = btn.getAttribute('aria-label')
      const pressedBenar = tema === 'dark' ? ariaPressed === 'true' : ariaPressed === 'false'
      return pressedBenar && ariaLabel && ariaLabel.length > 0
    }
  ), { numRuns: 100 })
})

// Feature: dark-light-mode-toggle, Property 3: Toggle adalah operasi round-trip
test('P3: dua kali toggle mengembalikan ke state semula', () => {
  fc.assert(fc.property(
    fc.constantFrom('dark', 'light'),
    (temaAwal) => {
      terapkanTema(temaAwal)
      toggleTema()
      toggleTema()
      return dapatkanTemaAktif() === temaAwal
    }
  ), { numRuns: 100 })
})

// Feature: dark-light-mode-toggle, Property 4: Atribut DOM mencerminkan mode aktif
test('P4: data-theme pada <html> mencerminkan mode aktif', () => {
  fc.assert(fc.property(
    fc.constantFrom('dark', 'light'),
    (tema) => {
      terapkanTema(tema)
      const atribut = document.documentElement.getAttribute('data-theme')
      if (tema === 'dark') return atribut === 'dark'
      else return atribut !== 'dark'
    }
  ), { numRuns: 100 })
})

// Feature: dark-light-mode-toggle, Property 5: Preferensi tersimpan dan terbaca kembali
test('P5: preferensi tersimpan dan terbaca dengan benar', () => {
  fc.assert(fc.property(
    fc.constantFrom('dark', 'light'),
    (tema) => {
      terapkanTema(tema)
      simpanPreferensi(tema)
      // Reset DOM, lalu inisialisasi ulang
      document.documentElement.removeAttribute('data-theme')
      inisialisasiTema()
      return dapatkanTemaAktif() === tema
    }
  ), { numRuns: 100 })
})

// Feature: dark-light-mode-toggle, Property 6: Isolasi kunci localStorage
test('P6: hanya kunci expense-tracker-theme yang digunakan', () => {
  fc.assert(fc.property(
    fc.array(fc.constantFrom('toggle', 'setDark', 'setLight'), { minLength: 1, maxLength: 10 }),
    (operasi) => {
      const kunciSebelum = Object.keys(localStorage).filter(k => k !== 'expense-tracker-theme')
      operasi.forEach(op => {
        if (op === 'toggle') toggleTema()
        else if (op === 'setDark') terapkanTema('dark')
        else terapkanTema('light')
      })
      const kunciBaruDibuat = Object.keys(localStorage)
        .filter(k => k !== 'expense-tracker-theme' && !kunciSebelum.includes(k))
      return kunciBaruDibuat.length === 0
    }
  ), { numRuns: 100 })
})
```

### Keseimbangan Unit Test vs Property Test

- **Unit tests**: fokus pada edge case (localStorage tidak tersedia, nilai tidak valid, fallback behavior) dan contoh spesifik (keberadaan tombol di DOM, keyboard accessibility)
- **Property tests**: fokus pada invariant yang berlaku untuk semua state (ikon, aria attributes, round-trip, DOM state, localStorage isolation)
- Hindari duplikasi: jika property test sudah mencakup suatu behavior, tidak perlu unit test terpisah untuk behavior yang sama
