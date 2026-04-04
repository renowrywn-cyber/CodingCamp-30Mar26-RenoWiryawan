# Requirements Document

## Introduction

A client-side expense tracker web application built with HTML, CSS, and vanilla JavaScript. Users can log expenses by name, amount, and category, view a running total balance, browse a scrollable transaction list, and visualize spending distribution via a pie chart. All data persists in the browser via LocalStorage — no backend required.

## Glossary

- **App**: The expense tracker single-page web application.
- **Transaction**: A single expense entry consisting of a name, amount, and category.
- **Transaction_List**: The scrollable UI component that displays all recorded transactions.
- **Form**: The input form used to create a new transaction.
- **Balance_Display**: The UI element at the top of the page showing the total sum of all transaction amounts.
- **Chart**: The pie chart visualizing spending distribution by category, rendered via Chart.js.
- **LocalStorage**: The browser's built-in key-value storage used to persist transaction data across sessions.
- **Category**: One of three fixed labels — Food, Transport, or Fun — assigned to each transaction.

---

## Requirements

### Requirement 1: Add a Transaction

**User Story:** As a user, I want to fill out a form with an item name, amount, and category, so that I can record a new expense.

#### Acceptance Criteria

1. THE Form SHALL include an item name text field, a numeric amount field, and a category selector with options: Food, Transport, and Fun.
2. WHEN the user submits the Form with all fields filled and a valid positive amount, THE App SHALL add the transaction to the transaction data store and update the UI.
3. IF the user submits the Form with any field empty, THEN THE Form SHALL display a validation error message and SHALL NOT add a transaction.
4. IF the user submits the Form with a non-positive or non-numeric amount, THEN THE Form SHALL display a validation error message and SHALL NOT add a transaction.
5. WHEN a transaction is successfully added, THE Form SHALL reset all fields to their default empty state.

---

### Requirement 2: Display Transaction List

**User Story:** As a user, I want to see a scrollable list of all my recorded expenses, so that I can review what I've spent.

#### Acceptance Criteria

1. THE Transaction_List SHALL display each transaction's item name, amount, and category.
2. THE Transaction_List SHALL be scrollable when the number of transactions exceeds the visible area.
3. WHEN a new transaction is added, THE Transaction_List SHALL update immediately to include the new entry.
4. WHEN the user deletes a transaction, THE Transaction_List SHALL remove that entry immediately.

---

### Requirement 3: Delete a Transaction

**User Story:** As a user, I want to delete an individual transaction, so that I can correct mistakes or remove unwanted entries.

#### Acceptance Criteria

1. THE Transaction_List SHALL render a delete control for each transaction entry.
2. WHEN the user activates the delete control for a transaction, THE App SHALL remove that transaction from the data store and update the UI.

---

### Requirement 4: Total Balance Display

**User Story:** As a user, I want to see my total spending at the top of the page, so that I always know how much I've spent in total.

#### Acceptance Criteria

1. THE Balance_Display SHALL show the sum of all transaction amounts.
2. WHEN a transaction is added, THE Balance_Display SHALL update to reflect the new total.
3. WHEN a transaction is deleted, THE Balance_Display SHALL update to reflect the new total.
4. WHEN no transactions exist, THE Balance_Display SHALL show a total of 0.

---

### Requirement 5: Spending Pie Chart

**User Story:** As a user, I want to see a pie chart of my spending by category, so that I can understand where my money is going.

#### Acceptance Criteria

1. THE Chart SHALL display spending distribution across the Food, Transport, and Fun categories.
2. WHEN a transaction is added, THE Chart SHALL update to reflect the new category totals.
3. WHEN a transaction is deleted, THE Chart SHALL update to reflect the revised category totals.
4. WHEN a category has no transactions, THE Chart SHALL exclude that category from the display.

---

### Requirement 6: Data Persistence

**User Story:** As a user, I want my transactions to be saved between browser sessions, so that I don't lose my data when I close or refresh the page.

#### Acceptance Criteria

1. WHEN a transaction is added, THE App SHALL persist the updated transaction list to LocalStorage.
2. WHEN a transaction is deleted, THE App SHALL persist the updated transaction list to LocalStorage.
3. WHEN the App loads, THE App SHALL read any previously saved transactions from LocalStorage and restore them to the UI.
4. IF no data exists in LocalStorage on load, THEN THE App SHALL initialize with an empty transaction list.

---

### Requirement 7: Responsive and Accessible UI

**User Story:** As a user, I want the interface to be clean, readable, and usable on different screen sizes, so that I have a good experience on any device.

#### Acceptance Criteria

1. THE App SHALL use a single CSS file located at `css/styles.css` and a single JavaScript file located at `js/app.js`.
2. THE App SHALL render a clear visual hierarchy with the Balance_Display prominent at the top, followed by the Form, Chart, and Transaction_List.
3. THE App SHALL apply legible typography and sufficient color contrast for all text elements.
4. WHEN the viewport width is 600px or less, THE App SHALL reflow the layout so all components remain usable without horizontal scrolling.
