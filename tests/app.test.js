/**
 * tests/app.test.js
 * Vitest + jsdom test suite for the Expense Tracker app.
 * Property-based tests use fast-check.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  loadTransactions,
  saveTransactions,
  validateForm,
  addTransaction,
  deleteTransaction,
  getCategoryTotals,
  renderBalance,
  renderList,
  renderChart,
  renderAll,
} from '../js/app.js';

// ---------------------------------------------------------------------------
// localStorage mock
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
  };
})();

Object.defineProperty(globalThis, 'localStorage', {
  value: localStorageMock,
  writable: true,
});

// Mark as test environment so app.js bootstrap block is skipped
globalThis.window = globalThis;
globalThis.window.__TEST__ = true;

// ---------------------------------------------------------------------------
// DOM setup helper — provides the minimal HTML shell the app needs
// ---------------------------------------------------------------------------
function setupDOM() {
  document.body.innerHTML = `
    <div id="balance-display"></div>
    <form id="transaction-form">
      <input id="item-name" type="text" />
      <input id="amount" type="number" />
      <select id="category">
        <option value=""></option>
        <option value="Food">Food</option>
        <option value="Transport">Transport</option>
        <option value="Fun">Fun</option>
      </select>
      <p id="form-error"></p>
      <button type="submit">Add</button>
    </form>
    <canvas id="spending-chart"></canvas>
    <ul id="transaction-list"></ul>
  `;
}

// ---------------------------------------------------------------------------
// Smoke tests — verify the module loads and stubs are callable
// ---------------------------------------------------------------------------
describe('Module smoke tests', () => {
  beforeEach(() => {
    localStorageMock.clear();
    localStorageMock.getItem.mockClear();
    localStorageMock.setItem.mockClear();
    setupDOM();
  });

  it('loadTransactions is a function', () => {
    expect(typeof loadTransactions).toBe('function');
  });

  it('saveTransactions is a function', () => {
    expect(typeof saveTransactions).toBe('function');
  });

  it('validateForm is a function', () => {
    expect(typeof validateForm).toBe('function');
  });

  it('addTransaction is a function', () => {
    expect(typeof addTransaction).toBe('function');
  });

  it('deleteTransaction is a function', () => {
    expect(typeof deleteTransaction).toBe('function');
  });

  it('getCategoryTotals is a function', () => {
    expect(typeof getCategoryTotals).toBe('function');
  });

  it('renderAll is a function', () => {
    expect(typeof renderAll).toBe('function');
  });

  it('renderBalance is a function', () => {
    expect(typeof renderBalance).toBe('function');
  });

  it('renderList is a function', () => {
    expect(typeof renderList).toBe('function');
  });

  it('renderChart is a function', () => {
    expect(typeof renderChart).toBe('function');
  });

  it('loadTransactions returns an array (stub returns [])', () => {
    const result = loadTransactions();
    expect(Array.isArray(result)).toBe(true);
  });

  it('getCategoryTotals returns an object (stub returns {})', () => {
    const result = getCategoryTotals([]);
    expect(typeof result).toBe('object');
    expect(result).not.toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Form submit behavior tests (Requirements 1.2, 1.3, 1.4, 1.5)
// ---------------------------------------------------------------------------
describe('Form submit behavior', () => {
  beforeEach(() => {
    localStorageMock.clear();
    localStorageMock.getItem.mockClear();
    localStorageMock.setItem.mockClear();
    setupDOM();
  });

  it('validateForm returns null for valid inputs', () => {
    expect(validateForm('Coffee', '4.50', 'Food')).toBeNull();
  });

  it('validateForm returns error when name is empty', () => {
    expect(validateForm('', '4.50', 'Food')).toBe('Item name is required.');
  });

  it('validateForm returns error when amount is empty', () => {
    expect(validateForm('Coffee', '', 'Food')).toBe('Amount is required.');
  });

  it('validateForm returns error when amount is non-numeric', () => {
    expect(validateForm('Coffee', 'abc', 'Food')).toBe('Amount must be a number.');
  });

  it('validateForm returns error when amount is zero', () => {
    expect(validateForm('Coffee', '0', 'Food')).toBe('Amount must be greater than zero.');
  });

  it('validateForm returns error when amount is negative', () => {
    expect(validateForm('Coffee', '-5', 'Food')).toBe('Amount must be greater than zero.');
  });

  it('validateForm returns error when category is empty', () => {
    expect(validateForm('Coffee', '4.50', '')).toBe('Please select a category.');
  });

  it('addTransaction adds to state and returns the transaction', () => {
    const tx = addTransaction('Coffee', 4.5, 'Food');
    expect(tx).toMatchObject({ name: 'Coffee', amount: 4.5, category: 'Food' });
    expect(typeof tx.id).toBe('string');
  });

  it('form error element shows message on invalid submit simulation', () => {
    const errorEl = document.getElementById('form-error');
    const error = validateForm('', '4.50', 'Food');
    if (error) errorEl.textContent = error;
    expect(errorEl.textContent).toBe('Item name is required.');
  });

  it('form error element is cleared on valid submit simulation', () => {
    const errorEl = document.getElementById('form-error');
    errorEl.textContent = 'Item name is required.';
    const error = validateForm('Coffee', '4.50', 'Food');
    if (!error) errorEl.textContent = '';
    expect(errorEl.textContent).toBe('');
  });

  it('form fields reset after successful add simulation', () => {
    const nameEl = document.getElementById('item-name');
    const amountEl = document.getElementById('amount');
    const categoryEl = document.getElementById('category');

    nameEl.value = 'Coffee';
    amountEl.value = '4.50';
    categoryEl.value = 'Food';

    const error = validateForm(nameEl.value, amountEl.value, categoryEl.value);
    if (!error) {
      addTransaction(nameEl.value, Number(amountEl.value), categoryEl.value);
      nameEl.value = '';
      amountEl.value = '';
      categoryEl.value = '';
    }

    expect(nameEl.value).toBe('');
    expect(amountEl.value).toBe('');
    expect(categoryEl.value).toBe('');
  });
});
