/**
 * tests/theme.test.js
 * Vitest + jsdom test suite untuk fitur Dark/Light Mode Toggle.
 * Property-based tests menggunakan fast-check.
 */

import { describe, it, test, expect, beforeEach, vi } from 'vitest';
import fc from 'fast-check';
import {
  inisialisasiTema,
  toggleTema,
  dapatkanTemaAktif,
  terapkanTema,
  simpanPreferensi,
  bacaPreferensi,
} from '../js/theme.js';

// ---------------------------------------------------------------------------
// localStorage mock — mendukung Object.keys(localStorage) untuk P6
// ---------------------------------------------------------------------------
const localStorageMock = (() => {
  let store = {};
  return {
    getItem: vi.fn((key) => (key in store ? store[key] : null)),
    setItem: vi.fn((key, value) => { store[key] = String(value); }),
    removeItem: vi.fn((key) => { delete store[key]; }),
    clear: vi.fn(() => { store = {}; }),
    get length() { return Object.keys(store).length; },
    key: vi.fn((i) => Object.keys(store)[i] ?? null),
    // Mendukung Object.keys(localStorage) untuk P6
    [Symbol.iterator]: function* () { yield* Object.keys(store); },
  };
})();

Object.defineProperty(globalThis, 'localStorage', {
  value: localStorageMock,
  writable: true,
  configurable: true,
});

// ---------------------------------------------------------------------------
// window.matchMedia mock — default: tidak ada system preference dark
// ---------------------------------------------------------------------------
Object.defineProperty(globalThis, 'matchMedia', {
  writable: true,
  configurable: true,
  value: vi.fn((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Pastikan window.matchMedia juga tersedia
if (typeof window !== 'undefined') {
  window.matchMedia = globalThis.matchMedia;
}

// ---------------------------------------------------------------------------
// Helper: reset state DOM dan localStorage sebelum setiap test
// ---------------------------------------------------------------------------
function resetState() {
  // Reset localStorage
  localStorageMock.clear();
  localStorageMock.getItem.mockClear();
  localStorageMock.setItem.mockClear();
  localStorageMock.removeItem.mockClear();

  // Reset atribut data-theme pada <html>
  document.documentElement.removeAttribute('data-theme');

  // Reset body — hapus tombol lama, buat body minimal
  document.body.innerHTML = '';
}

// ---------------------------------------------------------------------------
// beforeEach — jalankan reset sebelum setiap test
// ---------------------------------------------------------------------------
beforeEach(() => {
  resetState();
});

// ---------------------------------------------------------------------------
// Unit Tests: inisialisasiTema
// ---------------------------------------------------------------------------
describe('inisialisasiTema', () => {
  it('menerapkan light mode saat tidak ada preferensi tersimpan dan tidak ada system preference', () => {
    // localStorage kosong, matchMedia.matches = false (default)
    localStorageMock.getItem.mockReturnValue(null);
    window.matchMedia = vi.fn(() => ({ matches: false }));

    inisialisasiTema();

    expect(dapatkanTemaAktif()).toBe('light');
  });

  it('menerapkan dark mode saat localStorage berisi "dark"', () => {
    localStorageMock.getItem.mockImplementation((key) =>
      key === 'expense-tracker-theme' ? 'dark' : null
    );

    inisialisasiTema();

    expect(dapatkanTemaAktif()).toBe('dark');
  });

  it('menerapkan light mode saat localStorage berisi "light"', () => {
    localStorageMock.getItem.mockImplementation((key) =>
      key === 'expense-tracker-theme' ? 'light' : null
    );

    inisialisasiTema();

    expect(dapatkanTemaAktif()).toBe('light');
  });

  it('menggunakan system preference dark saat localStorage kosong', () => {
    localStorageMock.getItem.mockReturnValue(null);
    window.matchMedia = vi.fn(() => ({ matches: true }));

    inisialisasiTema();

    expect(dapatkanTemaAktif()).toBe('dark');
  });

  it('menangani localStorage yang tidak tersedia tanpa error', () => {
    // Simulasikan localStorage yang melempar error
    localStorageMock.getItem.mockImplementation(() => {
      throw new Error('localStorage tidak tersedia');
    });
    window.matchMedia = vi.fn(() => ({ matches: false }));

    // Tidak boleh melempar error
    expect(() => inisialisasiTema()).not.toThrow();
  });

  it('mengabaikan nilai localStorage yang tidak valid', () => {
    // Nilai tidak valid — bukan "dark" atau "light"
    localStorageMock.getItem.mockImplementation((key) =>
      key === 'expense-tracker-theme' ? 'invalid-value' : null
    );
    window.matchMedia = vi.fn(() => ({ matches: false }));

    inisialisasiTema();

    // Harus fallback ke light mode (system preference = false)
    expect(dapatkanTemaAktif()).toBe('light');
  });
});

// ---------------------------------------------------------------------------
// Unit Tests: tombol toggle di DOM
// ---------------------------------------------------------------------------
describe('tombol toggle', () => {
  it('tombol ada di DOM setelah inisialisasi', () => {
    localStorageMock.getItem.mockReturnValue(null);
    window.matchMedia = vi.fn(() => ({ matches: false }));

    inisialisasiTema();

    const tombol = document.querySelector('.tombol-tema');
    expect(tombol).not.toBeNull();
  });

  it('tombol dapat difokus dengan keyboard (tabindex="0")', () => {
    localStorageMock.getItem.mockReturnValue(null);
    window.matchMedia = vi.fn(() => ({ matches: false }));

    inisialisasiTema();

    const tombol = document.querySelector('.tombol-tema');
    expect(tombol).not.toBeNull();
    expect(tombol.getAttribute('tabindex')).toBe('0');
  });
});

// ---------------------------------------------------------------------------
// Property-Based Tests (P1–P6)
// ---------------------------------------------------------------------------

/**
 * P1: Ikon tombol mencerminkan mode aktif
 * Validates: Requirements 1.2, 1.5
 */
test('P1: ikon selalu mencerminkan mode aktif', () => {
  // Pastikan tombol ada di DOM sebelum memanggil terapkanTema
  inisialisasiTema();

  fc.assert(
    fc.property(fc.constantFrom('dark', 'light'), (tema) => {
      terapkanTema(tema);
      const ikon = document.querySelector('.tombol-tema').textContent;
      if (tema === 'dark') return ikon === '☀️';
      else return ikon === '🌙';
    }),
    { numRuns: 100 }
  );
});

/**
 * P2: Atribut aksesibilitas mencerminkan state tema
 * Validates: Requirements 1.3, 5.2
 */
test('P2: aria-pressed dan aria-label selalu valid', () => {
  // Pastikan tombol ada di DOM sebelum memanggil terapkanTema
  inisialisasiTema();

  fc.assert(
    fc.property(fc.constantFrom('dark', 'light'), (tema) => {
      terapkanTema(tema);
      const btn = document.querySelector('.tombol-tema');
      const ariaPressed = btn.getAttribute('aria-pressed');
      const ariaLabel = btn.getAttribute('aria-label');
      const pressedBenar =
        tema === 'dark' ? ariaPressed === 'true' : ariaPressed === 'false';
      return pressedBenar && ariaLabel && ariaLabel.length > 0;
    }),
    { numRuns: 100 }
  );
});

/**
 * P3: Toggle adalah operasi round-trip
 * Validates: Requirements 1.4
 */
test('P3: dua kali toggle mengembalikan ke state semula', () => {
  // Pastikan tombol ada di DOM
  inisialisasiTema();

  fc.assert(
    fc.property(fc.constantFrom('dark', 'light'), (temaAwal) => {
      terapkanTema(temaAwal);
      toggleTema();
      toggleTema();
      return dapatkanTemaAktif() === temaAwal;
    }),
    { numRuns: 100 }
  );
});

/**
 * P4: Atribut DOM mencerminkan mode aktif
 * Validates: Requirements 2.1, 2.2
 */
test('P4: data-theme pada <html> mencerminkan mode aktif', () => {
  fc.assert(
    fc.property(fc.constantFrom('dark', 'light'), (tema) => {
      terapkanTema(tema);
      const atribut = document.documentElement.getAttribute('data-theme');
      if (tema === 'dark') return atribut === 'dark';
      else return atribut !== 'dark';
    }),
    { numRuns: 100 }
  );
});

/**
 * P5: Preferensi tersimpan dan terbaca kembali dengan benar
 * Validates: Requirements 3.1, 3.2
 */
test('P5: preferensi tersimpan dan terbaca dengan benar', () => {
  fc.assert(
    fc.property(fc.constantFrom('dark', 'light'), (tema) => {
      // Reset localStorage store agar setiap iterasi bersih
      localStorageMock.clear();

      // Terapkan tema dan simpan preferensi
      terapkanTema(tema);
      simpanPreferensi(tema);

      // Reset atribut DOM, lalu inisialisasi ulang
      document.documentElement.removeAttribute('data-theme');

      // Hapus tombol lama agar inisialisasiTema bisa membuat ulang
      const tombolLama = document.querySelector('.tombol-tema');
      if (tombolLama) tombolLama.remove();

      inisialisasiTema();
      return dapatkanTemaAktif() === tema;
    }),
    { numRuns: 100 }
  );
});

/**
 * P6: Isolasi kunci localStorage
 * Validates: Requirements 3.5
 */
test('P6: hanya kunci expense-tracker-theme yang digunakan', () => {
  // Gunakan store internal yang bisa di-track
  let store = {};

  const trackedLocalStorage = {
    getItem: (key) => (key in store ? store[key] : null),
    setItem: (key, value) => { store[key] = String(value); },
    removeItem: (key) => { delete store[key]; },
    clear: () => { store = {}; },
    get length() { return Object.keys(store).length; },
    key: (i) => Object.keys(store)[i] ?? null,
  };

  // Override Object.keys agar bisa membaca kunci dari store
  Object.defineProperty(trackedLocalStorage, '__store__', {
    get: () => store,
  });

  // Pasang localStorage yang bisa di-track
  Object.defineProperty(globalThis, 'localStorage', {
    value: trackedLocalStorage,
    writable: true,
    configurable: true,
  });

  // Pastikan tombol ada di DOM
  if (!document.querySelector('.tombol-tema')) {
    inisialisasiTema();
  }

  fc.assert(
    fc.property(
      fc.array(fc.constantFrom('toggle', 'setDark', 'setLight'), {
        minLength: 1,
        maxLength: 10,
      }),
      (operasi) => {
        // Catat kunci yang sudah ada sebelum operasi (selain kunci tema)
        const kunciSebelum = Object.keys(store).filter(
          (k) => k !== 'expense-tracker-theme'
        );

        operasi.forEach((op) => {
          if (op === 'toggle') toggleTema();
          else if (op === 'setDark') terapkanTema('dark');
          else terapkanTema('light');
        });

        // Cek apakah ada kunci baru yang dibuat selain kunci tema
        const kunciBaruDibuat = Object.keys(store).filter(
          (k) => k !== 'expense-tracker-theme' && !kunciSebelum.includes(k)
        );

        return kunciBaruDibuat.length === 0;
      }
    ),
    { numRuns: 100 }
  );

  // Kembalikan localStorage mock asli
  Object.defineProperty(globalThis, 'localStorage', {
    value: localStorageMock,
    writable: true,
    configurable: true,
  });
});
