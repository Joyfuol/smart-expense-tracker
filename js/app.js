import Transaction from "./transaction.js";
import ExpenseTracker from "./expenseTracker.js";

const menuToggle = document.querySelector(".menu-toggle");
const sidebarMenu = document.querySelector("#sidebar-menu");
const totalIncomeElement = document.querySelector("#total-income");
const totalExpensesElement = document.querySelector("#total-expenses");
const balanceElement = document.querySelector("#balance");
const searchInput = document.querySelector("#search");
const transactionFilter = document.querySelector("#transaction-filter");
const searchSuggestions = document.querySelector("#search-suggestions");
const recentTransactionsSection = document.querySelector(
  ".recent-transactions",
);
const addTransactionBtn = document.querySelector("#add-transaction-btn");
const addTransactionSection = document.querySelector("#add-transaction");
const transactionForm = document.querySelector("#transaction-form");
const descriptionInput = document.querySelector("#description");
const amountInput = document.querySelector("#amount");
const typeInput = document.querySelector("#type");
const categoryInput = document.querySelector("#category");
const dateInput = document.querySelector("#date");
const formMessage = document.querySelector("#form-message");
const submitTransactionBtn = document.querySelector(".submit-transaction-btn");
const deleteModal = document.querySelector("#delete-modal");
const cancelDeleteBtn = document.querySelector("#cancel-delete-btn");
const confirmDeleteBtn = document.querySelector("#confirm-delete-btn");
const currentBalanceElement = document.querySelector("#current-balance");
const currencySelect = document.querySelector("#currency-select");
const currencySymbolElement = document.querySelector("#currency-symbol");
const totalSpentElement = document.querySelector("#total-spent");
const expenseCategoryList = document.querySelector("#expense-category-list");
const expenseChartElement = document.querySelector(".expense-chart");
const monthlyIncomeElement = document.querySelector("#monthly-income");
const monthlyExpensesElement = document.querySelector("#monthly-expenses");
const reportIncomeElement = document.querySelector("#report-income");
const reportExpensesElement = document.querySelector("#report-expenses");
const reportBalanceElement = document.querySelector("#report-balance");
// Financial Performance Element
const financialPerformanceMessage = document.querySelector(
  "#financial-performance-message",
);
// Income vs Expenses Chart Elements
const comparisonIncomeElement = document.querySelector("#comparison-income");
const comparisonExpensesElement = document.querySelector(
  "#comparison-expenses",
);

const incomeBarElement = document.querySelector("#income-bar");
const expensesBarElement = document.querySelector("#expenses-bar");
const overviewPeriodSelect = document.querySelector("#overview-period");
const overviewYearSelect = document.querySelector("#overview-year");
const overviewMonthSelect = document.querySelector("#overview-month");
const exportTransactionsBtn = document.querySelector(
  "#export-transactions-btn",
);
const exportMessage = document.querySelector("#export-message");
const incomeCategoriesList = document.querySelector("#income-categories-list");

const expenseCategoriesList = document.querySelector(
  "#expense-categories-list",
);

const addCategoryBtn = document.querySelector("#add-category-btn");
const categoryForm = document.querySelector("#category-form");
const categoryNameInput = document.querySelector("#category-name");
const categoryTypeInput = document.querySelector("#category-type");
const cancelCategoryBtn = document.querySelector("#cancel-category-btn");
const categoryMessage = document.querySelector("#category-message");
// Profile Settings Elements
const userNameInput = document.querySelector("#user-name-input");
const saveProfileBtn = document.querySelector("#save-profile-btn");
const profileFeedback = document.querySelector("#profile-feedback");
// Data Management Elements
const clearTransactionsBtn = document.querySelector("#clear-transactions-btn");
const dataFeedback = document.querySelector("#data-feedback");

// Dashboard Greeting
const userNameElement = document.querySelector("#user-name");

// Default categories
const defaultCategories = [
  { name: "Salary", type: "income" },
  { name: "Business", type: "income" },
  { name: "Freelance", type: "income" },
  { name: "Food", type: "expense" },
  { name: "Transport", type: "expense" },
  { name: "Bills", type: "expense" },
  { name: "Shopping", type: "expense" },
  { name: "Health", type: "expense" },
  { name: "Other", type: "expense" },
];

// Load categories from localStorage
let categories =
  JSON.parse(localStorage.getItem("categories")) || defaultCategories;
// Save categories to localStorage
function saveCategories() {
  localStorage.setItem("categories", JSON.stringify(categories));
}

// Render categories on the page
function renderCategories() {
  incomeCategoriesList.innerHTML = "";
  expenseCategoriesList.innerHTML = "";

  categories.forEach((category) => {
    const listItem = document.createElement("li");

    const categoryName = document.createElement("span");
    categoryName.textContent = category.name;

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.type = "button";
    deleteButton.className = "delete-category-btn";

    deleteButton.dataset.categoryName = category.name;
    deleteButton.dataset.categoryType = category.type;

    listItem.append(categoryName, deleteButton);

    if (category.type === "income") {
      incomeCategoriesList.appendChild(listItem);
    } else {
      expenseCategoriesList.appendChild(listItem);
    }
  });
}

// Populate transaction category dropdown
function populateTransactionCategories() {
  const selectedType = typeInput.value;

  categoryInput.innerHTML = "";

  const filteredCategories = categories.filter(
    (category) => category.type === selectedType,
  );

  filteredCategories.forEach((category) => {
    const option = document.createElement("option");

    option.value = category.name;
    option.textContent = category.name;

    categoryInput.appendChild(option);
  });
}

const currencies = {
  NGN: { symbol: "₦", locale: "en-NG" },
  USD: { symbol: "$", locale: "en-US" },
  GBP: { symbol: "£", locale: "en-GB" },
  EUR: { symbol: "€", locale: "de-DE" },
  GHS: { symbol: "GH₵", locale: "en-GH" },
  CAD: { symbol: "CA$", locale: "en-CA" },
  AUD: { symbol: "A$", locale: "en-AU" },
};

let selectedCurrency = localStorage.getItem("selectedCurrency") || "NGN";

currencySelect.value = selectedCurrency;

currencySymbolElement.textContent = currencies[selectedCurrency].symbol;

if (menuToggle && sidebarMenu) {
  menuToggle.addEventListener("click", () => {
    const isOpen = sidebarMenu.classList.toggle("is-open");

    menuToggle.setAttribute("aria-expanded", String(isOpen));

    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu",
    );
  });

  sidebarMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      sidebarMenu.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
    });
  });
}

if (addTransactionBtn && addTransactionSection) {
  addTransactionBtn.addEventListener("click", () => {
    addTransactionSection.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  });
}

let selectedTransactionId = null;
let editingTransactionId = null;
let pendingDeleteTransactionId = null;

function formatCurrency(amount) {
  const currency = currencies[selectedCurrency];

  return new Intl.NumberFormat(currency.locale, {
    style: "currency",
    currency: selectedCurrency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

currencySelect.addEventListener("change", () => {
  selectedCurrency = currencySelect.value;

  localStorage.setItem("selectedCurrency", selectedCurrency);

  currencySymbolElement.textContent = currencies[selectedCurrency].symbol;

  updateSummaryCards(tracker);
  renderFilteredTransactions();
});

function getFilteredTransactions(tracker) {
  const searchTerm = searchInput.value.toLowerCase().trim();
  const selectedType = transactionFilter.value;

  return tracker.transactions.filter((transaction) => {
    const matchesSearch =
      transaction.description.toLowerCase().includes(searchTerm) ||
      transaction.category.toLowerCase().includes(searchTerm) ||
      transaction.type.toLowerCase().includes(searchTerm);

    const matchesType =
      selectedType === "all" || transaction.type === selectedType;

    const matchesSelectedTransaction =
      !selectedTransactionId || transaction.id === selectedTransactionId;

    return matchesSearch && matchesType && matchesSelectedTransaction;
  });
}

function scrollToRecentTransactions() {
  recentTransactionsSection?.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}

function renderSearchSuggestions(tracker) {
  const searchTerm = searchInput.value.toLowerCase().trim();

  searchSuggestions.replaceChildren();

  if (!searchTerm) {
    searchSuggestions.hidden = true;
    return;
  }

  const matches = tracker.transactions.filter((transaction) => {
    return (
      transaction.description.toLowerCase().includes(searchTerm) ||
      transaction.category.toLowerCase().includes(searchTerm)
    );
  });

  if (matches.length === 0) {
    const emptyMessage = document.createElement("div");
    emptyMessage.className = "search-suggestions-empty";
    emptyMessage.textContent = "No matching transactions found.";

    searchSuggestions.appendChild(emptyMessage);
    searchSuggestions.hidden = false;
    return;
  }

  matches.slice(0, 5).forEach((transaction) => {
    const suggestion = document.createElement("button");
    suggestion.type = "button";
    suggestion.className = "search-suggestion";
    suggestion.setAttribute("role", "option");

    const description = document.createElement("span");
    description.className = "suggestion-description";
    description.textContent = transaction.description;

    const details = document.createElement("span");
    details.className = "suggestion-details";
    details.textContent = `${transaction.category} · ${
      transaction.type === "income" ? "Income" : "Expense"
    }`;

    const amount = document.createElement("span");
    amount.className = `suggestion-amount ${
      transaction.type === "income" ? "income-amount" : "expense-amount"
    }`;
    amount.textContent = formatCurrency(transaction.amount);

    suggestion.append(description, details, amount);

    suggestion.addEventListener("click", () => {
      selectedTransactionId = transaction.id;

      searchInput.value = transaction.description;
      searchSuggestions.hidden = true;

      renderFilteredTransactions();
      scrollToRecentTransactions();
    });
    searchSuggestions.appendChild(suggestion);
  });

  searchSuggestions.hidden = false;
}

function renderTransactions(tracker) {
  transactionsList.innerHTML = "";

  const sortedTransactions = [...tracker.transactions].sort(
    (a, b) => new Date(b.date) - new Date(a.date),
  );

  sortedTransactions.forEach((transaction, index) => {
    const row = document.createElement("tr");
    row.dataset.transactionIndex = index;

    const formattedDate = new Date(
      `${transaction.date}T00:00:00`,
    ).toLocaleDateString("en-NG", {
      month: "short",
      day: "numeric",
    });

    const amountClass =
      transaction.type === "income" ? "income-amount" : "expense-amount";

    const amountSign = transaction.type === "income" ? "+" : "−";

    const descriptionCell = document.createElement("td");
    descriptionCell.textContent = transaction.description;

    const categoryCell = document.createElement("td");
    categoryCell.textContent = transaction.category;

    const typeCell = document.createElement("td");
    typeCell.textContent = transaction.type === "income" ? "Income" : "Expense";

    const amountCell = document.createElement("td");
    amountCell.className = amountClass;
    amountCell.textContent = `${amountSign}${formatCurrency(transaction.amount)}`;

    const dateCell = document.createElement("td");
    dateCell.textContent = formattedDate;

    const actionCell = document.createElement("td");
    actionCell.classList.add("action-buttons");
    const editButton = document.createElement("button");
    editButton.textContent = "Edit";
    editButton.classList.add("edit-btn");
    editButton.dataset.transactionId = transaction.id;

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.classList.add("delete-btn");
    deleteButton.dataset.transactionId = transaction.id;

    actionCell.append(editButton, deleteButton);

    row.append(
      descriptionCell,
      categoryCell,
      typeCell,
      amountCell,
      dateCell,
      actionCell,
    );

    transactionsList.appendChild(row);
  });
}

const transactionsList = document.querySelector("#transactions-list");

const tracker = new ExpenseTracker();

// Update categories when transaction type changes
typeInput.addEventListener("change", () => {
  populateTransactionCategories();
});

searchInput.addEventListener("input", () => {
  selectedTransactionId = null;

  renderSearchSuggestions(tracker);
  renderFilteredTransactions();
});

searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    searchSuggestions.hidden = true;
    renderFilteredTransactions();
    scrollToRecentTransactions();
  }
});

document.addEventListener("click", (event) => {
  if (!event.target.closest(".search-input-wrapper")) {
    searchSuggestions.hidden = true;
  }
});

transactionFilter.addEventListener("change", () => {
  renderFilteredTransactions();
});

function renderFilteredTransactions() {
  const filteredTransactions = getFilteredTransactions(tracker);

  renderTransactions({
    transactions: filteredTransactions,
  });
}

function updateSummaryCards(tracker) {
  exportTransactionsBtn.disabled = tracker.transactions.length === 0;
  totalIncomeElement.textContent = formatCurrency(tracker.getTotalIncome());

  totalExpensesElement.textContent = formatCurrency(tracker.getTotalExpenses());

  balanceElement.textContent = formatCurrency(tracker.getBalance());

  currentBalanceElement.textContent = formatCurrency(tracker.getBalance());

  renderExpenseBreakdown(tracker);
  populateMonthSelector();
  populateYearSelector(tracker);
  renderMonthlyOverview(tracker);
}

const expenseChartColors = [
  "#c084fc",
  "#60a5fa",
  "#fbbf24",
  "#34d399",
  "#f87171",
  "#a78bfa",
  "#38bdf8",
  "#fb923c",
];

function renderExpenseBreakdown(tracker) {
  const totalExpenses = tracker.getTotalExpenses();
  const expensesByCategory = tracker.getExpensesByCategory();

  totalSpentElement.textContent = formatCurrency(totalExpenses);

  expenseCategoryList.innerHTML = "";

  const categories = Object.entries(expensesByCategory);

  if (categories.length === 0) {
    const emptyMessage = document.createElement("li");
    emptyMessage.textContent = "No expenses recorded yet.";

    expenseCategoryList.appendChild(emptyMessage);
    return;
  }

  categories.sort((a, b) => b[1] - a[1]);

  let currentPercentage = 0;

  const gradientSegments = categories.map(([category, amount], index) => {
    const percentage = (amount / totalExpenses) * 100;

    const start = currentPercentage;
    const end = start + percentage;

    currentPercentage = end;

    const color = expenseChartColors[index % expenseChartColors.length];

    return `${color} ${start}% ${end}%`;
  });

  expenseChartElement.style.background = `conic-gradient(${gradientSegments.join(", ")})`;

  categories.forEach(([category, amount]) => {
    const percentage = (amount / totalExpenses) * 100;

    const item = document.createElement("li");
    item.classList.add("expense-category-item");

    const categoryName = document.createElement("span");

    const colorDot = document.createElement("span");

    colorDot.classList.add("category-color-dot");

    colorDot.style.backgroundColor =
      expenseChartColors[
        categories.findIndex((item) => item[0] === category) %
          expenseChartColors.length
      ];

    categoryName.appendChild(colorDot);
    categoryName.append(category);

    const categoryPercentage = document.createElement("span");
    categoryPercentage.textContent = `${percentage.toFixed(1)}%`;

    item.append(categoryName, categoryPercentage);
    expenseCategoryList.appendChild(item);
  });
}

function populateYearSelector(tracker) {
  const currentYear = new Date().getFullYear();
  const selectedYear = overviewYearSelect.value;

  const transactionYears = tracker.transactions.map((transaction) => {
    return new Date(transaction.date).getFullYear();
  });

  const years = [...new Set([...transactionYears, currentYear])].sort(
    (a, b) => b - a,
  );

  overviewYearSelect.innerHTML = "";

  years.forEach((year) => {
    const option = document.createElement("option");

    option.value = year;
    option.textContent = year;

    overviewYearSelect.appendChild(option);
  });

  overviewYearSelect.value = years.includes(Number(selectedYear))
    ? selectedYear
    : currentYear;
}

function populateMonthSelector() {
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const selectedMonth = overviewMonthSelect.value;

  overviewMonthSelect.innerHTML = "";

  months.forEach((month, index) => {
    const option = document.createElement("option");

    option.value = index;
    option.textContent = month;

    overviewMonthSelect.appendChild(option);
  });

  overviewMonthSelect.value =
    selectedMonth !== "" ? selectedMonth : new Date().getMonth();
}

function renderMonthlyOverview(tracker) {
  overviewMonthSelect.hidden = overviewPeriodSelect.value === "yearly";
  const year = Number(overviewYearSelect.value);

  let summary;

  if (overviewPeriodSelect.value === "yearly") {
    summary = tracker.getYearlySummary(year);
  } else {
    const month = Number(overviewMonthSelect.value);
    summary = tracker.getMonthlySummary(month, year);
  }

  monthlyIncomeElement.textContent = formatCurrency(summary.income);
  monthlyExpensesElement.textContent = formatCurrency(summary.expenses);

  renderReports(tracker);
}

function renderReports(tracker) {
  const year = Number(overviewYearSelect.value);

  let summary;

  if (overviewPeriodSelect.value === "yearly") {
    summary = tracker.getYearlySummary(year);
  } else {
    const month = Number(overviewMonthSelect.value);
    summary = tracker.getMonthlySummary(month, year);
  }

  const balance = summary.income - summary.expenses;

  if (balance > 0) {
    financialPerformanceMessage.textContent =
      "Great! Your income is higher than your expenses. You're maintaining a positive balance.";
  } else if (balance < 0) {
    financialPerformanceMessage.textContent =
      "Your expenses are higher than your income. Consider reviewing your spending.";
  } else {
    financialPerformanceMessage.textContent =
      "Your income and expenses are balanced for this period.";
  }

  const total = summary.income + summary.expenses;

  const incomePercentage = total > 0 ? (summary.income / total) * 100 : 0;

  const expensesPercentage = total > 0 ? (summary.expenses / total) * 100 : 0;

  reportIncomeElement.textContent = formatCurrency(summary.income);
  reportExpensesElement.textContent = formatCurrency(summary.expenses);
  reportBalanceElement.textContent = formatCurrency(balance);

  comparisonIncomeElement.textContent = formatCurrency(summary.income);
  comparisonExpensesElement.textContent = formatCurrency(summary.expenses);

  incomeBarElement.style.width = `${incomePercentage}%`;
  expensesBarElement.style.width = `${expensesPercentage}%`;
}

function exportTransactionsToCSV(tracker) {
  const headers = [
    "Description",
    "Amount",
    "Currency",
    "Type",
    "Category",
    "Date",
  ];

  const rows = tracker.transactions.map((transaction) => [
    transaction.description,
    transaction.amount,
    selectedCurrency,
    transaction.type,
    transaction.category,
    transaction.date,
  ]);

  const csvContent = [headers, ...rows]
    .map((row) =>
      row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","),
    )
    .join("\n");

  const blob = new Blob([csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = "smart-expense-tracker.csv";

  document.body.appendChild(link);
  link.click();

  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

function saveTransactions(tracker) {
  localStorage.setItem("transactions", JSON.stringify(tracker.transactions));
}

function loadTransactions() {
  const savedTransactions = localStorage.getItem("transactions");

  return savedTransactions ? JSON.parse(savedTransactions) : [];
}

// Load Saved Profile Name
function loadProfileName() {
  const savedName = localStorage.getItem("userName");

  if (savedName) {
    userNameElement.textContent = savedName;
    userNameInput.value = savedName;
  }
}

const savedTransactions = loadTransactions();

savedTransactions.forEach((transaction) => {
  const restoredTransaction = new Transaction(
    transaction.description,
    transaction.amount,
    transaction.type,
    transaction.category,
    transaction.date,
    transaction.id,
  );

  tracker.addTransaction(restoredTransaction);
});

transactionForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  const type = typeInput.value;
  const category = categoryInput.value;
  const date = dateInput.value;

  if (editingTransactionId) {
    const transactionToUpdate = tracker.transactions.find(
      (transaction) => transaction.id === editingTransactionId,
    );

    if (!transactionToUpdate) return;

    transactionToUpdate.description = description;
    transactionToUpdate.amount = amount;
    transactionToUpdate.type = type;
    transactionToUpdate.category = category;
    transactionToUpdate.date = date;

    editingTransactionId = null;

    submitTransactionBtn.textContent = "Add Transaction";

    formMessage.textContent = "Transaction updated successfully!";
  } else {
    const newTransaction = new Transaction(
      description,
      amount,
      type,
      category,
      date,
    );

    tracker.addTransaction(newTransaction);

    formMessage.textContent = "Transaction added successfully!";
  }

  saveTransactions(tracker);

  updateSummaryCards(tracker);

  renderFilteredTransactions();

  formMessage.className = "success-message";

  setTimeout(() => {
    formMessage.textContent = "";
    formMessage.className = "";
  }, 3000);

  transactionForm.reset();

  scrollToRecentTransactions();
});

populateTransactionCategories();
updateSummaryCards(tracker);
renderTransactions(tracker);
renderCategories();

transactionsList.addEventListener("click", (event) => {
  if (event.target.classList.contains("delete-btn")) {
    pendingDeleteTransactionId = event.target.dataset.transactionId;

    deleteModal.hidden = false;

    return;
  }

  if (event.target.classList.contains("edit-btn")) {
    const transactionId = event.target.dataset.transactionId;

    const transactionToEdit = tracker.transactions.find(
      (transaction) => transaction.id === transactionId,
    );

    if (!transactionToEdit) return;

    editingTransactionId = transactionToEdit.id;

    descriptionInput.value = transactionToEdit.description;
    amountInput.value = transactionToEdit.amount;
    typeInput.value = transactionToEdit.type;
    populateTransactionCategories();
    categoryInput.value = transactionToEdit.category;
    dateInput.value = transactionToEdit.date;

    submitTransactionBtn.textContent = "Update Transaction";

    addTransactionSection.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }
});

cancelDeleteBtn.addEventListener("click", () => {
  deleteModal.hidden = true;
  pendingDeleteTransactionId = null;
});

confirmDeleteBtn.addEventListener("click", () => {
  if (!pendingDeleteTransactionId) return;

  tracker.transactions = tracker.transactions.filter(
    (transaction) => transaction.id !== pendingDeleteTransactionId,
  );

  saveTransactions(tracker);
  updateSummaryCards(tracker);
  renderFilteredTransactions();

  deleteModal.hidden = true;
  pendingDeleteTransactionId = null;
});

overviewPeriodSelect.addEventListener("change", () => {
  renderMonthlyOverview(tracker);
});

overviewYearSelect.addEventListener("change", () => {
  renderMonthlyOverview(tracker);
});

overviewMonthSelect.addEventListener("change", () => {
  renderMonthlyOverview(tracker);
});

exportTransactionsBtn.addEventListener("click", () => {
  exportTransactionsToCSV(tracker);

  exportMessage.textContent = "CSV exported successfully!";
  exportMessage.className = "export-message success-message";

  setTimeout(() => {
    exportMessage.textContent = "";
    exportMessage.className = "export-message";
  }, 3000);
});

// Show category form
addCategoryBtn.addEventListener("click", () => {
  categoryMessage.textContent = "";
  categoryForm.hidden = false;
});

// Cancel category creation
cancelCategoryBtn.addEventListener("click", () => {
  categoryForm.reset();
  categoryForm.hidden = true;
});

// Add a new category
categoryForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const newCategory = {
    name: categoryNameInput.value.trim(),
    type: categoryTypeInput.value,
  };

  const categoryExists = categories.some((category) => {
    return (
      category.name.toLowerCase() === newCategory.name.toLowerCase() &&
      category.type === newCategory.type
    );
  });

  if (categoryExists) {
    alert("This category already exists!");
    return;
  }

  categories.push(newCategory);

  saveCategories();
  renderCategories();

  categoryMessage.textContent = "Category created successfully!";
  categoryMessage.className = "success-message";
  setTimeout(() => {
    categoryMessage.textContent = "";
    categoryMessage.className = "";
  }, 3000);
  categoryForm.reset();
  categoryForm.hidden = true;
});

// Handle category deletion
function handleCategoryDelete(event) {
  if (!event.target.classList.contains("delete-category-btn")) {
    return;
  }

  const categoryName = event.target.dataset.categoryName;
  const categoryType = event.target.dataset.categoryType;
  const categoryIsUsed = tracker.transactions.some((transaction) => {
    return (
      transaction.category.toLowerCase() === categoryName.toLowerCase() &&
      transaction.type === categoryType
    );
  });

  if (categoryIsUsed) {
    categoryMessage.textContent =
      "This category is used by existing transactions and cannot be deleted.";

    categoryMessage.className = "category-feedback";
    return;
  }

  const confirmDelete = confirm(
    `Are you sure you want to delete "${categoryName}"?`,
  );

  if (!confirmDelete) {
    return;
  }

  categories = categories.filter((category) => {
    return !(
      category.name.toLowerCase() === categoryName.toLowerCase() &&
      category.type === categoryType
    );
  });

  saveCategories();
  renderCategories();
  populateTransactionCategories();

  categoryMessage.textContent = "Category deleted successfully!";
  categoryMessage.className = "category-feedback";
}

// Save Profile Name
saveProfileBtn.addEventListener("click", () => {
  const name = userNameInput.value.trim();

  if (!name) {
    profileFeedback.textContent = "Please enter your name.";
    profileFeedback.style.color = "#F87171";
    return;
  }

  localStorage.setItem("userName", name);

  userNameElement.textContent = name;

  profileFeedback.textContent = "Profile updated successfully!";
  profileFeedback.style.color = "#4ADE80";
});

// Clear All Transactions
clearTransactionsBtn.addEventListener("click", () => {
  if (tracker.transactions.length === 0) {
    dataFeedback.textContent = "There are no transactions to clear.";
    dataFeedback.style.color = "#FBBF24";
    return;
  }

  const confirmClear = confirm(
    "Are you sure you want to clear all transactions? This action cannot be undone.",
  );

  if (!confirmClear) {
    return;
  }

  tracker.transactions = [];

  saveTransactions(tracker);

  updateSummaryCards(tracker);
  renderFilteredTransactions();

  dataFeedback.textContent = "All transactions cleared successfully!";
  dataFeedback.style.color = "#4ADE80";
});

incomeCategoriesList.addEventListener("click", handleCategoryDelete);
expenseCategoriesList.addEventListener("click", handleCategoryDelete);

loadProfileName();
