# Implementation Plan: Expense Tracker App

## Overview

Implement a single-page client-side expense tracker using vanilla JS, HTML, and CSS. All logic lives in `js/app.js`, with Chart.js via CDN for the pie chart and localStorage for persistence. Tests use Vitest + jsdom + fast-check.

## Tasks

- [x] 1. Scaffold project files and set up test environment
  - Create `index.html` with the static shell: `#balance-display`, `#transaction-form` (with `#item-name`, `#amount`, `#category`, submit button, `#form-error`), `#spending-chart` canvas, and `#transaction-list`
  - Create `css/styles.css` with base layout, typography, and color contrast styles
  - Create `js/app.js` with the module-level `transactions` array and empty function stubs for all public functions
  - Create `tests/app.test.js` with Vitest + jsdom config and a `localStorage` mock
  - Add `package.json` with Vitest as a dev dependency and a `test` script
  - _Requirements: 7.1, 7.2_

- [x] 2. Implement data layer (localStorage persistence)
  - [x] 2.1 Implement `loadTransactions` and `saveTransactions`
    - `loadTransactions`: reads `"expense-tracker-transactions"` from localStorage, parses JSON, returns `[]` on missing key or parse error
    - `saveTransactions`: serializes array to JSON and writes to localStorage, catches write errors and logs a console warning
    - On page load, populate the `transactions` array by calling `loadTransactions`
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

  - [ ]* 2.2 Write property test for localStorage round-trip (Property 8)
    - **Property 8: LocalStorage persistence round-trip**
    - **Validates: Requirements 6.1, 6.2, 6.3, 6.4**
    - Use `fc.array(transactionArbitrary)` covering empty, single-element, and multi-element arrays
    - `// Feature: expense-tracker-app, Property 8: save then load round-trip`

  - [ ]* 2.3 Write unit tests for `loadTransactions`
    - Test returns `[]` when localStorage is empty
    - Test returns `[]` when localStorage contains invalid JSON
    - _Requirements: 6.3, 6.4_

- [x] 3. Implement form validation
  - [x] 3.1 Implement `validateForm(name, amount, category)`
    - Return `"Item name is required."` if name is empty
    - Return `"Amount is required."` if amount is empty/missing
    - Return `"Amount must be a number."` if amount is non-numeric
    - Return `"Amount must be greater than zero."` if amount ≤ 0
    - Return `"Please select a category."` if category is empty
    - Return `null` if all inputs are valid
    - _Requirements: 1.3, 1.4_

  - [ ]* 3.2 Write property test for invalid input rejection (Property 2)
    - **Property 2: Invalid input is rejected**
    - **Validates: Requirements 1.3, 1.4**
    - Use `fc.string({ maxLength: 0 })` for empty name, `fc.float({ max: 0 })` for non-positive amount, filtered arbitraries for non-numeric strings
    - `// Feature: expense-tracker-app, Property 2: Invalid inputs are rejected by validateForm`

  - [ ]* 3.3 Write unit tests for each `validateForm` error message
    - One test per error condition covering all five error cases
    - _Requirements: 1.3, 1.4_

- [x] 4. Implement state mutations (`addTransaction`, `deleteTransaction`)
  - [x] 4.1 Implement `addTransaction(name, amount, category)`
    - Generate id via `crypto.randomUUID()` with fallback to `Date.now().toString() + Math.random()`
    - Push new `Transaction` object onto `transactions` array
    - Call `saveTransactions` and `renderAll`
    - Return the new transaction object
    - _Requirements: 1.2, 6.1_

  - [ ]* 4.2 Write property test for valid transaction addition (Property 1)
    - **Property 1: Valid transaction addition grows the list**
    - **Validates: Requirements 1.2, 2.3**
    - Use `fc.string({ minLength: 1 })`, `fc.float({ min: 0.01 })`, `fc.constantFrom("Food","Transport","Fun")`
    - `// Feature: expense-tracker-app, Property 1: Valid add grows list by 1 and contains entry`

  - [x] 4.3 Implement `deleteTransaction(id)`
    - Filter `transactions` array to remove the entry with matching id
    - Call `saveTransactions` and `renderAll`
    - _Requirements: 3.2, 6.2_

  - [ ]* 4.4 Write property test for delete removes transaction (Property 5)
    - **Property 5: Delete removes transaction from state and list**
    - **Validates: Requirements 2.4, 3.2**
    - Use `fc.array(transactionArbitrary, { minLength: 1 })`, pick a random index to delete
    - `// Feature: expense-tracker-app, Property 5: deleteTransaction removes by id`

- [x] 5. Checkpoint — ensure data layer and mutations work
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Implement rendering functions
  - [x] 6.1 Implement `renderBalance(transactions)`
    - Sum all `amount` fields; display result in `#balance-display`
    - Show 0 when array is empty
    - _Requirements: 4.1, 4.2, 4.3, 4.4_

  - [ ]* 6.2 Write property test for balance equals sum (Property 6)
    - **Property 6: Balance equals sum of all transaction amounts**
    - **Validates: Requirements 4.1, 4.2, 4.3, 4.4**
    - Use `fc.array(transactionArbitrary)` including empty array case
    - `// Feature: expense-tracker-app, Property 6: Balance equals sum (including empty array)`

  - [x] 6.3 Implement `getCategoryTotals(transactions)`
    - Aggregate amounts by category; omit categories with no transactions
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

  - [ ]* 6.4 Write property test for category totals (Property 7)
    - **Property 7: Category totals aggregate correctly and exclude empty categories**
    - **Validates: Requirements 5.1, 5.2, 5.3, 5.4**
    - Use `fc.array(transactionArbitrary)`
    - `// Feature: expense-tracker-app, Property 7: getCategoryTotals aggregates and excludes zeros`

  - [x] 6.5 Implement `renderList(transactions)`
    - Rebuild `#transaction-list` DOM; each `<li>` shows item name, amount, category, and a delete button with `data-id`
    - Bind delegated `click` on `#transaction-list` to call `deleteTransaction` with the button's `data-id`
    - _Requirements: 2.1, 2.2, 3.1, 3.2_

  - [ ]* 6.6 Write property test for renderList produces required fields (Property 4)
    - **Property 4: Transaction list renders all required fields**
    - **Validates: Requirements 2.1, 3.1**
    - Use `fc.array(transactionArbitrary, { minLength: 1 })`
    - `// Feature: expense-tracker-app, Property 4: renderList produces entries with name, amount, delete control`

  - [x] 6.7 Implement `renderChart(transactions)`
    - Call `getCategoryTotals`; destroy existing Chart.js instance if present; check for `Chart` global before instantiating
    - Create a new pie chart on `#spending-chart` with category labels and totals
    - Log a console error if `Chart` is not available
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

  - [ ]* 6.8 Write unit tests for `renderChart`
    - Test does not throw when transaction list is empty
    - Test does not throw when only one category is present
    - _Requirements: 5.4_

  - [x] 6.9 Implement `renderAll()`
    - Call `renderBalance(transactions)`, `renderList(transactions)`, `renderChart(transactions)`
    - _Requirements: 1.2, 2.3, 4.2, 5.2_

- [x] 7. Wire up form submit event
  - Bind `submit` on `#transaction-form`
  - Call `validateForm`; if error, display in `#form-error` and return
  - Call `addTransaction`, then reset the form fields
  - _Requirements: 1.2, 1.3, 1.4, 1.5_

  - [ ]* 7.1 Write property test for form reset after successful add (Property 3)
    - **Property 3: Form resets after successful add**
    - **Validates: Requirements 1.5**
    - Use same arbitraries as P1; check DOM field values after submit
    - `// Feature: expense-tracker-app, Property 3: Form fields cleared after add`

  - [ ]* 7.2 Write unit test for form submit flow
    - Test that `validateForm` is called before `addTransaction`
    - Test that delete button click triggers `deleteTransaction` with the correct id
    - _Requirements: 1.2, 1.3, 3.2_

- [x] 8. Implement responsive layout in `css/styles.css`
  - Add media query for viewport ≤ 600px to reflow all components without horizontal scrolling
  - Ensure legible typography and sufficient color contrast
  - _Requirements: 7.2, 7.3, 7.4_

- [x] 9. Final checkpoint — ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Property tests use fast-check with a minimum of 100 iterations each
- Unit tests cover specific examples, edge cases, and error messages
- Checkpoints ensure incremental validation before moving to the next phase
