// =====================================================
// script.js — Income & Expense Tracker
//
// Sections:
//  1. Setup (data + page elements)
//  2. Saving and loading (localStorage)
//  3. Helper functions
//  4. Showing things on the page (render functions)
//  5. Form validation
//  6. Adding and deleting transactions
//  7. Extra features: filter, CSV export, dark mode
//  8. Start the app
// =====================================================

// ---------- 1. Setup ----------
const STORAGE_KEY = "tracker-transactions";
const THEME_KEY = "tracker-theme";

const CATEGORIES = [
  "Salary", "Pocket Money", "Freelance",
  "Food", "Travel", "Shopping", "Bills", "Education", "Entertainment", "Other",
];

// Each transaction looks like:
// { id: 1700000000000, description: "Lunch", amount: 120, type: "expense", category: "Food", date: "2026-12-15" }
let transactions = [];

// Page elements we need to use
const form = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const totalIncomeEl = document.getElementById("totalIncome");
const totalExpenseEl = document.getElementById("totalExpense");
const balanceEl = document.getElementById("balance");

const listEl = document.getElementById("transactionList");
const emptyMessage = document.getElementById("emptyMessage");
const filterType = document.getElementById("filterType");

const categoryListEl = document.getElementById("categoryList");
const categoryEmpty = document.getElementById("categoryEmpty");

const exportBtn = document.getElementById("exportBtn");
const themeBtn = document.getElementById("themeBtn");

// ---------- 2. Saving and loading ----------
// localStorage only stores text, so we convert with JSON.stringify / JSON.parse
const saveTransactions = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
};

const loadTransactions = () => {
  const saved = localStorage.getItem(STORAGE_KEY);
  // if nothing is saved yet, start with an empty list
  return saved ? JSON.parse(saved) : [];
};

// ---------- 3. Helper functions ----------
// Turns 1500 into "₹1,500.00"
const formatMoney = (amount) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amount);

// Turns "2026-12-15" into "15 Dec 2026"
const formatDate = (dateString) =>
  new Date(dateString + "T00:00:00").toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric",
  });

// Today's date as "YYYY-MM-DD" (used as the default in the date box)
const todayString = () => {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
};

// Adds up the amounts of all transactions of one type
const sumByType = (type) =>
  transactions
    .filter((t) => t.type === type)
    .reduce((total, t) => total + t.amount, 0);

// Makes text safe before putting it inside HTML (stops people typing HTML tags)
const escapeHTML = (text) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// ---------- 4. Showing things on the page ----------
// Fill the category dropdown
const fillCategories = () => {
  CATEGORIES.forEach((name) => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    categoryInput.appendChild(option);
  });
};

// Update the three summary cards
const renderSummary = () => {
  const income = sumByType("income");
  const expense = sumByType("expense");
  const balance = income - expense;

  totalIncomeEl.textContent = formatMoney(income);
  totalExpenseEl.textContent = formatMoney(expense);
  balanceEl.textContent = formatMoney(balance);

  // show the balance in red when it is below zero
  balanceEl.classList.toggle("negative", balance < 0);
};

// Show the list of transactions (respecting the filter)
const renderList = () => {
  const selected = filterType.value; // "all", "income" or "expense"

  const visible = transactions
    .filter((t) => selected === "all" || t.type === selected)
    .sort((a, b) => b.date.localeCompare(a.date)); // newest date first

  // build one <li> for each transaction using a template literal
  listEl.innerHTML = visible
    .map(({ id, description, amount, type, category, date }) => {
      const sign = type === "income" ? "+" : "-";
      return `
        <li class="${type}">
          <div class="t-info">
            <p class="t-title">${escapeHTML(description)}</p>
            <p class="t-meta">${escapeHTML(category)} · ${formatDate(date)}</p>
          </div>
          <div class="t-right">
            <span class="t-amount">${sign}${formatMoney(amount)}</span>
            <button type="button" class="delete-btn" data-id="${id}"
                    aria-label="Delete ${escapeHTML(description)}">✕</button>
          </div>
        </li>`;
    })
    .join("");

  // show the friendly message when there is nothing to display
  emptyMessage.hidden = visible.length > 0;
  if (visible.length === 0 && transactions.length > 0) {
    emptyMessage.textContent = "No transactions match this filter.";
  } else {
    emptyMessage.textContent = "No transactions yet. Add your first income or expense! 🎉";
  }

  exportBtn.disabled = transactions.length === 0;
};

// Show how much was spent in each category, with a bar
const renderCategories = () => {
  const expenses = transactions.filter((t) => t.type === "expense");
  const totalExpense = sumByType("expense");

  // build an object like { Food: 500, Travel: 200 }
  const totals = {};
  expenses.forEach(({ category, amount }) => {
    totals[category] = (totals[category] || 0) + amount;
  });

  // turn it into a list and sort from biggest to smallest
  const rows = Object.entries(totals).sort((a, b) => b[1] - a[1]);

  categoryListEl.innerHTML = rows
    .map(([category, amount]) => {
      const percent = Math.round((amount / totalExpense) * 100);
      return `
        <li>
          <div class="cat-row"><span>${escapeHTML(category)}</span><span>${formatMoney(amount)} (${percent}%)</span></div>
          <div class="bar"><div class="bar-fill" style="width:${percent}%"></div></div>
        </li>`;
    })
    .join("");

  categoryEmpty.hidden = rows.length > 0;
};

// Redraw everything on the page
const renderAll = () => {
  renderSummary();
  renderList();
  renderCategories();
};

// ---------- 5. Form validation ----------
const showError = (input, errorId, message) => {
  document.getElementById(errorId).textContent = message;
  input.classList.add("invalid");
};

const clearError = (input, errorId) => {
  document.getElementById(errorId).textContent = "";
  input.classList.remove("invalid");
};

// Returns true if everything is correct, false if not
const validateForm = () => {
  let isValid = true;

  // 1. Description must not be empty
  if (descriptionInput.value.trim() === "") {
    showError(descriptionInput, "descriptionError", "Please enter a description.");
    isValid = false;
  } else {
    clearError(descriptionInput, "descriptionError");
  }

  // 2. Amount must be a number greater than 0
  const amount = Number(amountInput.value);
  if (amountInput.value === "" || Number.isNaN(amount)) {
    showError(amountInput, "amountError", "Please enter an amount.");
    isValid = false;
  } else if (amount <= 0) {
    showError(amountInput, "amountError", "Amount must be greater than 0.");
    isValid = false;
  } else {
    clearError(amountInput, "amountError");
  }

  // 3. A category must be chosen
  if (categoryInput.value === "") {
    showError(categoryInput, "categoryError", "Please choose a category.");
    isValid = false;
  } else {
    clearError(categoryInput, "categoryError");
  }

  // 4. A date must be chosen
  if (dateInput.value === "") {
    showError(dateInput, "dateError", "Please choose a date.");
    isValid = false;
  } else {
    clearError(dateInput, "dateError");
  }

  return isValid;
};

// ---------- 6. Adding and deleting ----------
const addTransaction = (event) => {
  event.preventDefault(); // stop the page from reloading

  if (!validateForm()) {
    return; // stop here if something is wrong
  }

  // create the new transaction object
  const newTransaction = {
    id: Date.now(), // a unique number made from the current time
    description: descriptionInput.value.trim(),
    amount: Number(amountInput.value),
    type: typeInput.value,
    category: categoryInput.value,
    date: dateInput.value,
  };

  transactions.push(newTransaction);
  saveTransactions();
  renderAll();

  // clear the form for the next entry
  form.reset();
  dateInput.value = todayString();
  descriptionInput.focus();
};

const deleteTransaction = (id) => {
  // keep every transaction except the one with this id
  transactions = transactions.filter((t) => t.id !== id);
  saveTransactions();
  renderAll();
};

// ---------- 7. Extra features ----------
// CSV export: download all transactions as a spreadsheet file
const exportCSV = () => {
  const header = "Date,Description,Type,Category,Amount";
  const rows = transactions.map(({ date, description, type, category, amount }) => {
    const safeDescription = `"${description.replace(/"/g, '""')}"`; // wrap in quotes
    return [date, safeDescription, type, category, amount].join(",");
  });

  const csvText = [header, ...rows].join("\n");
  const blob = new Blob([csvText], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "transactions.csv";
  link.click();
  URL.revokeObjectURL(link.href);
};

// Dark / light mode
const applyTheme = (theme) => {
  document.documentElement.setAttribute("data-theme", theme);
  const isDark = theme === "dark";
  themeBtn.textContent = isDark ? "☀️ Light mode" : "🌙 Dark mode";
  themeBtn.setAttribute("aria-pressed", isDark);
};

const toggleTheme = () => {
  const current = document.documentElement.getAttribute("data-theme");
  const next = current === "dark" ? "light" : "dark";
  applyTheme(next);
  localStorage.setItem(THEME_KEY, next);
};

// ---------- 8. Start the app ----------
// Events (what happens when the user does something)
form.addEventListener("submit", addTransaction);
filterType.addEventListener("change", renderList);
exportBtn.addEventListener("click", exportCSV);
themeBtn.addEventListener("click", toggleTheme);

// One listener on the whole list handles every delete button (event delegation)
listEl.addEventListener("click", (event) => {
  const button = event.target.closest(".delete-btn");
  if (button) {
    deleteTransaction(Number(button.dataset.id));
  }
});

// Run once when the page opens
fillCategories();
dateInput.value = todayString();
transactions = loadTransactions();
applyTheme(localStorage.getItem(THEME_KEY) || "light");
renderAll();
