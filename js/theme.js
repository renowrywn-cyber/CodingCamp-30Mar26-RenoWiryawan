/**
 * theme.js — Modul pengelola dark/light mode
 * Beroperasi secara mandiri tanpa mengubah js/app.js
 */

// ─── Fungsi-fungsi Private ────────────────────────────────────────────────────

/**
 * Membaca preferensi tema yang tersimpan di localStorage.
 * Mengembalikan "dark", "light", atau null jika tidak ditemukan / tidak valid.
 */
function bacaPreferensi() {
  try {
    const nilai = localStorage.getItem("expense-tracker-theme");
    // Hanya terima nilai yang valid
    if (nilai === "dark" || nilai === "light") {
      return nilai;
    }
    return null;
  } catch (error) {
    // localStorage tidak tersedia (misalnya mode private / storage penuh)
    return null;
  }
}

/**
 * Membaca preferensi tema dari pengaturan sistem operasi pengguna.
 * Menggunakan media query prefers-color-scheme.
 * Mengembalikan "dark" atau "light" (default "light" jika tidak tersedia).
 */
function bacaPreferensiSistem() {
  try {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    if (mediaQuery && mediaQuery.matches) {
      return "dark";
    }
    return "light";
  } catch (error) {
    // window.matchMedia tidak tersedia di browser lama
    return "light";
  }
}

/**
 * Menyimpan preferensi tema ke localStorage.
 * @param {string} tema - Nilai tema: "dark" atau "light"
 */
function simpanPreferensi(tema) {
  try {
    localStorage.setItem("expense-tracker-theme", tema);
  } catch (error) {
    // Gagal menyimpan (misalnya storage penuh atau mode private) — lanjutkan saja
  }
}

/**
 * Menerapkan tema ke elemen <html> dengan mengatur atribut data-theme.
 * Dark mode: tambahkan data-theme="dark"
 * Light mode: hapus atribut data-theme
 * @param {string} tema - Nilai tema: "dark" atau "light"
 */
function terapkanTema(tema) {
  // Pastikan elemen <html> tersedia sebelum memodifikasi atribut
  if (!document.documentElement) return;

  if (tema === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
  } else {
    document.documentElement.removeAttribute("data-theme");
  }

  // Perbarui tampilan tombol toggle sesuai tema aktif
  perbaruiTombol(tema);
}

/**
 * Memperbarui ikon dan atribut aksesibilitas tombol toggle sesuai tema aktif.
 * - Dark mode aktif  → ikon ☀️, aria-pressed="true",  aria-label="Aktifkan light mode"
 * - Light mode aktif → ikon 🌙, aria-pressed="false", aria-label="Aktifkan dark mode"
 * @param {string} tema - Nilai tema: "dark" atau "light"
 */
function perbaruiTombol(tema) {
  const tombol = document.querySelector(".tombol-tema");
  // Jika tombol belum ada di DOM, tidak ada yang perlu diperbarui
  if (!tombol) return;

  if (tema === "dark") {
    // Saat dark mode aktif: tampilkan ikon matahari agar pengguna tahu bisa beralih ke light
    tombol.textContent = "☀️";
    tombol.setAttribute("aria-pressed", "true");
    tombol.setAttribute("aria-label", "Aktifkan light mode");
  } else {
    // Saat light mode aktif: tampilkan ikon bulan agar pengguna tahu bisa beralih ke dark
    tombol.textContent = "🌙";
    tombol.setAttribute("aria-pressed", "false");
    tombol.setAttribute("aria-label", "Aktifkan dark mode");
  }
}

/**
 * Mengembalikan tema yang sedang aktif berdasarkan atribut data-theme pada <html>.
 * @returns {"dark"|"light"} - Tema aktif saat ini
 */
export function dapatkanTemaAktif() {
  // Baca atribut data-theme dari elemen <html>
  const atribut = document.documentElement.getAttribute("data-theme");
  return atribut === "dark" ? "dark" : "light";
}

/**
 * Beralih tema dari mode aktif saat ini ke mode lainnya.
 * dark → light, atau light → dark.
 * Menerapkan tema baru ke DOM dan menyimpan preferensi ke localStorage.
 */
export function toggleTema() {
  // Baca tema yang sedang aktif, lalu balik ke tema lain
  const temaAktif = dapatkanTemaAktif();
  const temaBaru = temaAktif === "dark" ? "light" : "dark";

  // Terapkan tema baru ke DOM dan simpan ke localStorage
  terapkanTema(temaBaru);
  simpanPreferensi(temaBaru);
}

/**
 * Menginisialisasi sistem tema saat halaman dimuat.
 * Urutan prioritas: localStorage → prefers-color-scheme → light (default)
 * Membuat tombol toggle dan menerapkan tema yang sesuai.
 */
export function inisialisasiTema() {
  // Fungsi inti inisialisasi yang dijalankan setelah DOM siap
  function jalankanInisialisasi() {
    // Tentukan tema: coba baca dari localStorage, lalu sistem, lalu fallback ke "light"
    const temaDisimpan = bacaPreferensi();
    const tema = temaDisimpan !== null ? temaDisimpan : (bacaPreferensiSistem() || "light");

    // Buat tombol toggle lalu terapkan tema
    buatTombolToggle();
    terapkanTema(tema);
  }

  // Jika DOM sudah siap, jalankan langsung; jika belum, tunggu DOMContentLoaded
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", jalankanInisialisasi);
  } else {
    jalankanInisialisasi();
  }
}

// ─── Ekspor untuk keperluan pengujian (testing) ──────────────────────────────
// Fungsi-fungsi private ini diekspor agar dapat diuji secara langsung di test suite
export { terapkanTema, simpanPreferensi, bacaPreferensi };

/**
 * Membuat elemen tombol toggle dan menyisipkannya ke dalam document.body.
 * Tombol diberi kelas "tombol-tema", tabindex="0" agar dapat difokus via keyboard,
 * dan event listener klik yang memanggil toggleTema().
 */
function buatTombolToggle() {
  // Hindari membuat tombol duplikat jika fungsi dipanggil lebih dari sekali
  if (document.querySelector(".tombol-tema")) return;

  // Buat elemen tombol baru
  const tombol = document.createElement("button");
  tombol.className = "tombol-tema";
  tombol.setAttribute("tabindex", "0");

  // Daftarkan handler klik untuk beralih tema
  tombol.addEventListener("click", function () {
    toggleTema();
  });

  // Sisipkan tombol ke dalam body halaman
  document.body.appendChild(tombol);
}

// ─── Auto-inisialisasi saat modul dimuat di browser ──────────────────────────
// Panggil inisialisasiTema() secara otomatis ketika file ini dimuat sebagai modul
inisialisasiTema();
