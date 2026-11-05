

export default class ExpenseTracker {
  constructor() {
    this.transactions = [];
  }

  addTransaction(transaction) {
    this.transactions.push(transaction);
  }

  getTotalIncome() {
  return this.transactions.reduce((total, transaction) => {
    if (transaction.type === "income") {
      return total + transaction.amount;
    }

    return total;
  }, 0);
}


getTotalExpenses() {
  return this.transactions.reduce((total, transaction) => {
    if (transaction.type === "expense") {
      return total + transaction.amount;
    }

    return total;
  }, 0);
}

getExpensesByCategory() {
  return this.transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((categories, transaction) => {
      const category = transaction.category;

      categories[category] =
        (categories[category] || 0) + transaction.amount;

      return categories;
    }, {});
}

getBalance() {
  return this.getTotalIncome() - this.getTotalExpenses();
}
}