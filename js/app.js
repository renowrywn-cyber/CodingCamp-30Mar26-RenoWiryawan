// Expense Tracker — js/app.js
// Single source of truth for in-memory state
let transactions = [];

// Active Chart.js instance (destroyed and recreated on each render)
let chartInstance = null;

// ---------------------------------------------------------------------------
// Data layer
// ---------------------------------------------------------------------------

/**
 * Reads and parses transactions from localStorage.
 * @returns {Transaction[]}
 */
export function loadTransactions() {
  try {
    const raw = localStorage.getItem('expense-tracker-transactions');
    if (raw === null) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

/**
 * Serializes and writes transactions to localStorage.
 * @param {Transaction[]} txns
 */
export function saveTransactions(txns) {
  try {
    localStorage.setItem('expense-tracker-transactions', JSON.stringify(txns));
  } catch (e) {
    console.warn('Failed to save transactions to localStorage:', e);
  }
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

/**
 * Validates form inputs.
 * @param {string} name
 * @param {string} amount
 * @param {string} category
 * @returns {string|null} error message or null if valid
 */
export function validateForm(name, amount, category) {
  if (!name || name.trim() === '') return 'Item name is required.';
  if (amount === '' || amount === null || amount === undefined) return 'Amount is required.';
  if (isNaN(Number(amount))) return 'Amount must be a number.';
  if (Number(amount) <= 0) return 'Amount must be greater than zero.';
  if (!category || category.trim() === '') return 'Please select a category.';
  return null;
}

// ---------------------------------------------------------------------------
// State mutations
// ---------------------------------------------------------------------------

/**
 * Creates a new transaction, appends it to state, persists, and re-renders.
 * @param {string} name
 * @param {number} amount
 * @param {string} category
 * @returns {Transaction}
 */
export function addTransaction(name, amount, category) {
  const id = (typeof crypto !== 'undefined' && crypto.randomUUID)
    ? crypto.randomUUID()
    : Date.now().toString() + Math.random();
  const transaction = { id, name, amount, category };
  transactions.push(transaction);
  saveTransactions(transactions);
  renderAll();
  return transaction;
}

/**
 * Removes a transaction by id, persists, and re-renders.
 * @param {string} id
 */
export function deleteTransaction(id) {
  transactions = transactions.filter((t) => t.id !== id);
  saveTransactions(transactions);
  renderAll();
}

// ---------------------------------------------------------------------------
// Derived data
// ---------------------------------------------------------------------------

/**
 * Aggregates transaction amounts by category.
 * @param {Transaction[]} txns
 * @returns {Record<string, number>}
 */
export function getCategoryTotals(txns) {
  const totals = {};
  for (const t of txns) {
    totals[t.category] = (totals[t.category] || 0) + t.amount;
  }
  return totals;
}

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------

/**
 * Re-renders balance, list, and chart.
 */
export function renderAll() {
  renderBalance(transactions);
  renderList(transactions);
  renderChart(transactions);
}

/**
 * Updates the balance display element.
 * @param {Transaction[]} txns
 */
export function renderBalance(txns) {
  const el = document.getElementById('balance-display');
  if (!el) return;
  const total = txns.reduce((sum, t) => sum + t.amount, 0);
  el.textContent = '$' + total.toFixed(2);
}

/**
 * Rebuilds the transaction list DOM.
 * @param {Transaction[]} txns
 */
export function renderList(txns) {
  const list = document.getElementById('transaction-list');
  if (!list) return;
  list.innerHTML = '';
  for (const t of txns) {
    const li = document.createElement('li');
    li.innerHTML = `
      <span class="tx-name">${t.name}</span>
      <span class="tx-amount">$${Number(t.amount).toFixed(2)}</span>
      <span class="tx-category">${t.category}</span>
      <button class="delete-btn" data-id="${t.id}" aria-label="Delete ${t.name}">Delete</button>
    `;
    list.appendChild(li);
  }
}

/**
 * Destroys and recreates the Chart.js pie chart.
 * @param {Transaction[]} txns
 */
export function renderChart(txns) {
  if (typeof Chart === 'undefined') {
    console.error('Chart.js is not available.');
    return;
  }
  const canvas = document.getElementById('spending-chart');
  if (!canvas) return;
  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }
  const totals = getCategoryTotals(txns);
  const labels = Object.keys(totals);
  const data = Object.values(totals);
  chartInstance = new Chart(canvas, {
    type: 'pie',
    data: {
      labels,
      datasets: [{ data }],
    },
  });
}

// ---------------------------------------------------------------------------
// Bootstrap
// ---------------------------------------------------------------------------

// Only run DOM setup when executed in a browser context (not during tests)
if (typeof document !== 'undefined' && typeof window !== 'undefined' && !window.__TEST__) {
  transactions = loadTransactions();
  renderAll();

  const form = document.getElementById('transaction-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameEl = document.getElementById('item-name');
      const amountEl = document.getElementById('amount');
      const categoryEl = document.getElementById('category');
      const otherCategoryEl = document.getElementById('otherCategory');

      const errorEl = document.getElementById('form-error');
      const name = nameEl ? nameEl.value : '';
      const amount = amountEl ? amountEl.value : '';

      let category = categoryEl ? categoryEl.value : '';
      if (category === "Others" && otherCategoryEl) {
        category = otherCategoryEl.value;
      }

      const error = validateForm(name, amount, category);
      if (error) {
        if (errorEl) errorEl.textContent = error;
        return;
      }

      if (errorEl) errorEl.textContent = '';

      addTransaction(name, Number(amount), category);

      if (nameEl) nameEl.value = '';
      if (amountEl) amountEl.value = '';
      if (categoryEl) categoryEl.value = '';

      if(otherCategoryEl){
        otherCategoryEl.value = '';
      }

    });
  }

  const list = document.getElementById('transaction-list');
  if (list) {
    list.addEventListener('click', (e) => {
      const btn = e.target.closest('.delete-btn');
      if (btn) deleteTransaction(btn.dataset.id);
    });
  }
}
