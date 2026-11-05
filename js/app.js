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
const recentTransactionsSection = document.querySelector( ".recent-transactions");
const addTransactionBtn = document.querySelector("#add-transaction-btn");
const addTransactionSection = document.querySelector("#add-transaction");
const transactionForm = document.querySelector("#transaction-form");
const descriptionInput = document.querySelector("#description");
const amountInput = document.querySelector("#amount");
const typeInput = document.querySelector("#type");
const categoryInput = document.querySelector("#category");
const dateInput = document.querySelector("#date");
const formMessage = document.querySelector("#form-message");
const submitTransactionBtn = document.querySelector(
  ".submit-transaction-btn"
);
const deleteModal = document.querySelector("#delete-modal");
const cancelDeleteBtn = document.querySelector("#cancel-delete-btn");
const confirmDeleteBtn = document.querySelector("#confirm-delete-btn");
const currentBalanceElement = document.querySelector("#current-balance");
const currencySelect = document.querySelector("#currency-select");
const currencySymbolElement = document.querySelector("#currency-symbol");
const totalSpentElement = document.querySelector("#total-spent");
const expenseCategoryList = document.querySelector("#expense-category-list");
const expenseChartElement = document.querySelector(".expense-chart");
const exportTransactionsBtn = document.querySelector(
  "#export-transactions-btn"
);
const exportMessage = document.querySelector("#export-message");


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

currencySymbolElement.textContent =
  currencies[selectedCurrency].symbol;

if (menuToggle && sidebarMenu) {
  menuToggle.addEventListener("click", () => {
    const isOpen = sidebarMenu.classList.toggle("is-open");

    menuToggle.setAttribute("aria-expanded", String(isOpen));

    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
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

  currencySymbolElement.textContent =
    currencies[selectedCurrency].symbol;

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
      selectedType === "all" ||
      transaction.type === selectedType;

      const matchesSelectedTransaction =
        !selectedTransactionId || transaction.id === selectedTransactionId;

    return (
        matchesSearch &&
        matchesType &&
        matchesSelectedTransaction
);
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
    details.textContent =
      `${transaction.category} · ${
        transaction.type === "income" ? "Income" : "Expense"
      }`;

    const amount = document.createElement("span");
    amount.className = `suggestion-amount ${
      transaction.type === "income"
        ? "income-amount"
        : "expense-amount"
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
  (a, b) => new Date(b.date) - new Date(a.date)
);

sortedTransactions.forEach((transaction, index) => {
    const row = document.createElement("tr");
    row.dataset.transactionIndex = index;

    const formattedDate = new Date(
      `${transaction.date}T00:00:00`
    ).toLocaleDateString("en-NG", {
      month: "short",
      day: "numeric",
    });

    const amountClass =
      transaction.type === "income"
        ? "income-amount"
        : "expense-amount";

    const amountSign =
      transaction.type === "income" ? "+" : "−";

    const descriptionCell = document.createElement("td");
    descriptionCell.textContent = transaction.description;

    const categoryCell = document.createElement("td");
    categoryCell.textContent = transaction.category;

    const typeCell = document.createElement("td");
    typeCell.textContent =
      transaction.type === "income" ? "Income" : "Expense";

    const amountCell = document.createElement("td");
    amountCell.className = amountClass;
    amountCell.textContent =
      `${amountSign}${formatCurrency(transaction.amount)}`;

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
      actionCell
    );

    transactionsList.appendChild(row);
  });
}

const transactionsList = document.querySelector("#transactions-list");

const tracker = new ExpenseTracker();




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
  totalIncomeElement.textContent = formatCurrency(
    tracker.getTotalIncome()
  );

  totalExpensesElement.textContent = formatCurrency(
    tracker.getTotalExpenses()
  );

  balanceElement.textContent = formatCurrency(
    tracker.getBalance()
  );

  currentBalanceElement.textContent = formatCurrency(
    tracker.getBalance()
  );

  renderExpenseBreakdown(tracker);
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

  const csvContent = [
    headers,
    ...rows,
  ]
    .map((row) =>
      row
        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
        .join(",")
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
  localStorage.setItem(
    "transactions",
    JSON.stringify(tracker.transactions)
  );
}

function loadTransactions() {
  const savedTransactions = localStorage.getItem("transactions");

  return savedTransactions ? JSON.parse(savedTransactions) : [];
}

const savedTransactions = loadTransactions();

savedTransactions.forEach((transaction) => {
  const restoredTransaction = new Transaction(
    transaction.description,
    transaction.amount,
    transaction.type,
    transaction.category,
    transaction.date,
    transaction.id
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
      (transaction) => transaction.id === editingTransactionId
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
      date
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

updateSummaryCards(tracker);
renderTransactions(tracker);

transactionsList.addEventListener("click", (event) => {
 if (event.target.classList.contains("delete-btn")) {
  pendingDeleteTransactionId = event.target.dataset.transactionId;

  deleteModal.hidden = false;

  return;
}

  if (event.target.classList.contains("edit-btn")) {
  const transactionId = event.target.dataset.transactionId;

  const transactionToEdit = tracker.transactions.find(
    (transaction) => transaction.id === transactionId
  );

  if (!transactionToEdit) return;

  editingTransactionId = transactionToEdit.id;

  descriptionInput.value = transactionToEdit.description;
  amountInput.value = transactionToEdit.amount;
  typeInput.value = transactionToEdit.type;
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
    (transaction) =>
      transaction.id !== pendingDeleteTransactionId
  );

  saveTransactions(tracker);
  updateSummaryCards(tracker);
  renderFilteredTransactions();

  deleteModal.hidden = true;
  pendingDeleteTransactionId = null;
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