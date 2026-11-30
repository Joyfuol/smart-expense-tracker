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

        categories[category] = (categories[category] || 0) + transaction.amount;

        return categories;
      }, {});
  }

  getBalance() {
    return this.getTotalIncome() - this.getTotalExpenses();
  }

  getMonthlySummary(month, year) {
    const monthlyTransactions = this.transactions.filter((transaction) => {
      const transactionDate = new Date(transaction.date);

      return (
        transactionDate.getMonth() === month &&
        transactionDate.getFullYear() === year
      );
    });

    const income = monthlyTransactions
      .filter((transaction) => transaction.type === "income")
      .reduce((total, transaction) => total + transaction.amount, 0);

    const expenses = monthlyTransactions
      .filter((transaction) => transaction.type === "expense")
      .reduce((total, transaction) => total + transaction.amount, 0);

    return { income, expenses };
  }

  getYearlySummary(year) {
    const yearlyTransactions = this.transactions.filter((transaction) => {
      const transactionDate = new Date(transaction.date);

      return transactionDate.getFullYear() === year;
    });

    const income = yearlyTransactions
      .filter((transaction) => transaction.type === "income")
      .reduce((total, transaction) => total + transaction.amount, 0);

    const expenses = yearlyTransactions
      .filter((transaction) => transaction.type === "expense")
      .reduce((total, transaction) => total + transaction.amount, 0);

    return { income, expenses };
  }
}
