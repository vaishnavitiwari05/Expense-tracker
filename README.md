# Income & Expense Tracker

A responsive, browser-based tracker to record income and expenses and see the balance update instantly. Built with **HTML5, CSS3 and vanilla JavaScript (ES6+)** only. No frameworks.

**Author:** Vaishnavi Tiwari, B.Tech CSE (AI & ML), ABES Engineering College
**Project:** Milestone Project 1

- **Live website:** `https://vaishnavitiwari05.github.io/<repository-name>/`  *(replace with your link after enabling GitHub Pages)*
- **Repository:** `https://github.com/vaishnavitiwari05/<repository-name>`

---

## Features

### Core features
| # | Feature | How it works |
|---|---|---|
| 1 | Add a transaction | Form with description, amount, type (Income/Expense), category and date |
| 2 | Summary cards | Total Income, Total Expenses and Balance update instantly after every change |
| 3 | Transaction list | Income is shown in green (+) and expenses in red (-); newest date first |
| 4 | Delete a transaction | The ✕ button removes an entry and the summary updates automatically |
| 5 | Form validation | No empty fields, amount must be greater than 0, clear error message under each field |
| 6 | Data is saved | Transactions are stored in `localStorage`, so they stay after the page is refreshed |
| 7 | Empty state | A friendly message appears when there are no transactions |
| 8 | Filter | Show All, Income only or Expenses only |

### Stretch features
- **Dark / light mode** toggle (the choice is remembered)
- **Spending by category** with a percentage and a bar made with CSS
- **Export CSV** of all transactions

---

## Screenshots

| Empty state | Validation errors |
|---|---|
| ![Empty state](screenshots/1-empty-state.png) | ![Validation errors](screenshots/2-validation-errors.png) |

**Desktop (1280 px)**

![Desktop view](screenshots/3-desktop.png)

**Filter: Expenses only**

![Filter](screenshots/4-filter-expenses.png)

**Dark mode**

![Dark mode](screenshots/5-dark-mode.png)

| Tablet (768 px) | Mobile (375 px) |
|---|---|
| ![Tablet view](screenshots/6-tablet.png) | ![Mobile view](screenshots/7-mobile.png) |

---

## Project Structure

```
income-expense-tracker/
├── index.html      Page structure (semantic HTML)
├── style.css       All styles (mobile-first, 2 media queries)
├── script.js       All logic (add, delete, validate, save, filter, export)
├── screenshots/    Images used in this README
└── README.md
```

## How It Works

1. All transactions are kept in one array called `transactions`. Each one is an object: `{ id, description, amount, type, category, date }`.
2. When the form is submitted, `validateForm()` checks every field. If all are valid, `addTransaction()` creates the object, adds it to the array and saves it with `saveTransactions()`.
3. `renderAll()` then redraws the summary cards, the list and the category bars from the array. The same function runs after a delete, so the page always matches the data.
4. On page load, `loadTransactions()` reads the saved data from `localStorage`.

### Main functions in `script.js`

| Function | Purpose |
|---|---|
| `loadTransactions()` / `saveTransactions()` | Read and write `localStorage` (uses `JSON.parse` / `JSON.stringify`) |
| `sumByType(type)` | Adds up all income or all expenses using `filter` and `reduce` |
| `renderSummary()` | Updates the three summary cards; balance turns red if negative |
| `renderList()` | Applies the filter, sorts by date and builds the list with `map` and a template literal |
| `renderCategories()` | Groups expenses by category and draws the percentage bars |
| `validateForm()` | Checks each field and shows an error message under it |
| `addTransaction()` / `deleteTransaction()` | Change the array, save it, then redraw the page |
| `exportCSV()` | Builds a CSV text file and downloads it |
| `toggleTheme()` | Switches between light and dark mode |

## ES6+ Features Used

| Feature | Example in the code |
|---|---|
| `const` / `let` | `const STORAGE_KEY`, `let transactions` |
| Arrow functions | `const formatMoney = (amount) => ...` |
| Template literals | `` `${sign}${formatMoney(amount)}` `` inside `renderList()` |
| Array methods | `filter`, `reduce`, `map`, `sort`, `forEach` |
| Destructuring | `.map(({ id, description, amount }) => ...)` and `const [category, amount]` in `renderCategories()` |
| Spread operator | `[header, ...rows]` in `exportCSV()` |
| `Object.entries` | Used in `renderCategories()` |

## Responsive Design

The CSS is written mobile-first. Flexbox is used for the header, list items and filter, and Grid for the summary cards and the page layout.

| Screen width | Layout |
|---|---|
| Below 600 px (mobile) | Everything in one column; summary cards stacked |
| 600 px and above (tablet) | Summary cards in a row of three |
| 900 px and above (laptop/desktop) | Form on the left, transactions and category summary on the right |

Other details: a visible focus outline and hover states on all buttons and inputs, and reduced motion is respected.

## Accessibility

- Semantic tags: `header`, `main`, `section`, `form`, `footer`
- Every input has a `<label>`
- Headings are in order: one `h1`, then `h2` for each section
- Error messages use `role="alert"` so screen readers announce them
- Delete buttons have an `aria-label` that names the transaction
- The dark mode button uses `aria-pressed`
- The page has a meaningful `<title>`. The page uses emoji only for decoration and has no images that need alt text.

## Security Note

Descriptions typed by the user are passed through `escapeHTML()` before being shown, so text like `<b>hello</b>` is displayed as plain text instead of being treated as HTML.

## Testing

| Test | Result |
|---|---|
| Submit an empty form: errors shown under the description, amount and category fields | Pass |
| Enter a negative amount: "Amount must be greater than 0" | Pass |
| Add income and expenses: cards show the correct totals and balance | Pass |
| Delete a transaction: list and cards update | Pass |
| Refresh the page: transactions are still there | Pass |
| Filter Income / Expenses / All | Pass |
| Delete everything: empty-state message appears and balance is ₹0.00 | Pass |
| Export CSV downloads `transactions.csv` | Pass |
| Dark mode choice remembered after refresh | Pass |
| No horizontal scrolling at 375 px, 768 px and 1280 px | Pass |

## Where AI Helped

AI (Claude) was used as a helper while building this project:

- **Ideas and planning:** suggested the page layout and the list of features to build.
- **Code:** helped write the first version of `index.html`, `style.css` and `script.js` with comments.
- **Debugging and testing:** an automated browser test was used to check that adding, deleting, validation, saving and the layout work.
- **Explanations:** explained concepts such as `localStorage`, `reduce` and event delegation.

I have read and understood all of the code and can explain it.

## Run Locally

Open `index.html` in any browser. No installation is needed.

## Deploy on GitHub Pages

1. Create a **public** repository and upload `index.html`, `style.css`, `script.js`, `README.md` and the `screenshots` folder. Keep `index.html` at the top level.
2. Go to **Settings → Pages**, set **Source** to *Deploy from a branch*, choose the `main` branch and `/ (root)`, then click **Save**.
3. After 1–2 minutes the site is live. Copy the link into the top of this README.

## Git Commit Plan

Making regular commits with clear messages is part of the assessment. For example:

```
git add index.html
git commit -m "Add semantic HTML structure and form"
git add style.css
git commit -m "Add mobile-first styles and responsive layout"
git add script.js
git commit -m "Add transactions, summary cards and delete"
git commit -am "Add form validation and localStorage"
git commit -am "Add filter, category summary, CSV export and dark mode"
git add README.md screenshots
git commit -m "Add README with screenshots"
```
