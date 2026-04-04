# Design Document: Expense Tracker App

## Overview

A single-page client-side expense tracker built with HTML, CSS, and vanilla JavaScript. No build tools, no frameworks, no backend. All state lives in memory and is persisted to `localStorage`. Chart.js (loaded via CDN) renders the spending pie chart.

The app is a single `index.html` file that loads `css/styles.css` and `js/app.js`. All application logic lives in `js/app.js`.

## Architecture

The app follows a simple unidirectional data flow:

```
User Action → State Mutation → Persist to LocalStorage → Re-render UI
```

```mermaid
flowchart TD
    A[User Interaction] --> B[Event Handler in app.js]
    B --> C[Mutate In-Memory State]
    C --> D[Persist to LocalStorage]
    D --> E[Re-render UI Components]
    E --> F[Balance Display]
    E --> G[Transaction List]
    E --> H[Pie Chart via Chart.js]
```

There is no virtual DOM or reactive framework. Each state change triggers a full re-render of the affected UI regions. This is acceptable given the small data size.

**Key design decisions:**
- Full re-render on every state change keeps logic simple and avoids stale UI bugs.
- A single `transactions` array in memory is the source of truth; `localStorage` is a serialized mirror.
- Chart.js is used only for the pie chart; the instance is destroyed and recreated on each update to avoid Chart.js canvas reuse warnings.

## Components and Interfaces

### File Structure

```
index.html
css/
  styles.css
js/
  app.js
```

### index.html

Provides the static shell:
- `<div id="balance-display">` — total balance container
- `<form id="transaction-form">` — input form with `#item-name`, `#amount`, `#category`, submit button, and `<p id="form-error">` for validation messages
- `<canvas id="spending-chart">` — Chart.js target
- `<ul id="transaction-list">` — scrollable list of transactions

### js/app.js — Public Interface (module-level functions)

| Function | Signature | Description |
|---|---|---|
| `loadTransactions` | `() → Transaction[]` | Reads and parses transactions from localStorage |
| `saveTransactions` | `(Transaction[]) → void` | Serializes and writes transactions to localStorage |
| `addTransaction` | `(name: string, amount: number, category: string) → Transaction` | Creates a new transaction object and appends it to state |
| `deleteTransaction` | `(id: string) → void` | Removes a transaction by id from state |
| `validateForm` | `(name: string, amount: string, category: string) → string \| null` | Returns an error message string or null if valid |
| `getCategoryTotals` | `(Transaction[]) → Record<string, number>` | Aggregates amounts by category |
| `renderAll` | `() → void` | Re-renders balance, list, and chart |
| `renderBalance` | `(Transaction[]) → void` | Updates the balance display element |
| `renderList` | `(Transaction[]) → void` | Rebuilds the transaction list DOM |
| `renderChart` | `(Transaction[]) → void` | Destroys and recreates the Chart.js pie chart |

### Event Bindings

- `form#transaction-form` → `submit` event → validate, add, persist, re-render
- `ul#transaction-list` → delegated `click` event on delete buttons → delete, persist, re-render

## Data Models

### Transaction

```js
{
  id: string,        // crypto.randomUUID() or Date.now().toString()
  name: string,      // item name, non-empty
  amount: number,    // positive number
  category: string   // "Food" | "Transport" | "Fun"
}
```

### LocalStorage Schema

- Key: `"expense-tracker-transactions"`
- Value: JSON-serialized `Transaction[]`

```js
// Example stored value
'[{"id":"1","name":"Coffee","amount":4.5,"category":"Food"}]'
```

### In-Memory State

A single module-level array:

```js
let transactions = []; // Transaction[]
```

On page load, this is populated from localStorage. All mutations go through `addTransaction` / `deleteTransaction`, which update this array and call `saveTransactions` + `renderAll`.

### Category Totals (derived)

```js
// getCategoryTotals output example
{ "Food": 12.50, "Transport": 8.00 }
// Categories with 0 total are omitted
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Valid transaction addition grows the list

*For any* non-empty item name, positive numeric amount, and valid category, calling `addTransaction` should result in the in-memory `transactions` array being exactly one element longer and containing an entry with the provided name, amount, and category.

**Validates: Requirements 1.2, 2.3**

### Property 2: Invalid input is rejected

*For any* combination of inputs where at least one field is empty, or the amount is non-positive or non-numeric, `validateForm` should return a non-null error string, and the `transactions` array should remain unchanged after a submit attempt.

**Validates: Requirements 1.3, 1.4**

### Property 3: Form resets after successful add

*For any* valid transaction submission, after the transaction is added the form's name, amount, and category fields should all be reset to their default empty/initial state.

**Validates: Requirements 1.5**

### Property 4: Transaction list renders all required fields

*For any* array of transactions, calling `renderList` should produce a DOM where each transaction entry contains its item name, amount, and a delete control.

**Validates: Requirements 2.1, 3.1**

### Property 5: Delete removes transaction from state and list

*For any* non-empty transaction array, calling `deleteTransaction` with a valid id should result in the `transactions` array no longer containing that id, and the rendered list no longer displaying that entry.

**Validates: Requirements 2.4, 3.2**

### Property 6: Balance equals sum of all transaction amounts

*For any* array of transactions (including the empty array), `renderBalance` should display a value equal to the arithmetic sum of all `amount` fields, and when the array is empty the displayed total should be 0.

**Validates: Requirements 4.1, 4.2, 4.3, 4.4**

### Property 7: Category totals aggregate correctly and exclude empty categories

*For any* array of transactions, `getCategoryTotals` should return an object where each key is a category present in the array, its value equals the sum of amounts for that category, and categories with no transactions are absent from the result.

**Validates: Requirements 5.1, 5.2, 5.3, 5.4**

### Property 8: LocalStorage persistence round-trip

*For any* array of transactions, calling `saveTransactions` followed by `loadTransactions` should return an array deeply equal to the original. This must hold for non-empty arrays, single-element arrays, and the empty array.

**Validates: Requirements 6.1, 6.2, 6.3, 6.4**

---

## Error Handling

| Scenario | Handling |
|---|---|
| Empty name field | `validateForm` returns `"Item name is required."`, form error element shown, no transaction added |
| Empty or missing amount | `validateForm` returns `"Amount is required."` |
| Non-numeric amount | `validateForm` returns `"Amount must be a number."` |
| Amount ≤ 0 | `validateForm` returns `"Amount must be greater than zero."` |
| No category selected | `validateForm` returns `"Please select a category."` |
| `localStorage` read fails (e.g. private browsing quota) | `loadTransactions` catches the exception and returns `[]`; app starts with empty state |
| `localStorage` write fails | `saveTransactions` catches the exception and logs a console warning; in-memory state is still correct |
| Chart.js not loaded (CDN failure) | `renderChart` checks for `Chart` global before instantiating; logs a console error if absent |
| `crypto.randomUUID` unavailable (old browser) | Falls back to `Date.now().toString() + Math.random()` for id generation |

---

## Testing Strategy

### Dual Testing Approach

Both unit tests and property-based tests are required. They are complementary:

- **Unit tests** cover specific examples, integration points, and edge cases.
- **Property tests** verify universal correctness across many generated inputs.

### Property-Based Testing

**Library:** [fast-check](https://github.com/dubzzz/fast-check) (JavaScript, no framework dependency)

Each property test must run a minimum of **100 iterations**.

Each test must include a comment tag in the format:
```
// Feature: expense-tracker-app, Property N: <property text>
```

| Property | Test Description | Arbitraries |
|---|---|---|
| P1 | Valid add grows list by 1 and contains entry | `fc.string({ minLength: 1 })`, `fc.float({ min: 0.01 })`, `fc.constantFrom("Food","Transport","Fun")` |
| P2 | Invalid inputs are rejected by validateForm | `fc.string({ maxLength: 0 })` for empty, `fc.float({ max: 0 })` for non-positive, `fc.string()` filtered to non-numeric |
| P3 | Form fields cleared after add | Same arbitraries as P1, check DOM state after submit |
| P4 | renderList produces entries with name, amount, delete control | `fc.array(transactionArbitrary, { minLength: 1 })` |
| P5 | deleteTransaction removes by id | `fc.array(transactionArbitrary, { minLength: 1 })`, pick random index to delete |
| P6 | Balance equals sum (including empty array) | `fc.array(transactionArbitrary)` |
| P7 | getCategoryTotals aggregates and excludes zeros | `fc.array(transactionArbitrary)` |
| P8 | save then load round-trip | `fc.array(transactionArbitrary)` |

### Unit Tests

Focus on:
- Specific validation error messages for each invalid input type
- `loadTransactions` returns `[]` when localStorage is empty or contains invalid JSON
- `renderChart` does not throw when transaction list is empty
- `renderChart` does not throw when only one category is present
- Delete button click event triggers `deleteTransaction` with the correct id
- Form submit event calls `validateForm` before `addTransaction`

### Test File Location

```
tests/
  app.test.js   # unit + property tests using fast-check
```

Since the app has no build step, tests can be run with a minimal Node.js test runner (e.g. Vitest or Jest with jsdom environment) that provides a DOM shim and mocks `localStorage`.
