
import { useEffect, useState } from "react";
import { Wallet, TrendingDown } from "lucide-react";
import API from "../api/api";

function ExpenseOverview({ searchQuery = "" }) {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchExpenses = async () => {
    try {
      const response = await API.get("/expenses");
      setExpenses(response.data.expenses || []);
    } catch (error) {
      console.error("Failed to fetch expenses:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const now = new Date();

  const monthlyExpenses = expenses.filter((expense) => {
    const date = new Date(expense.expense_date);
    return (
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear()
    );
  });

  const totalAmount = monthlyExpenses.reduce(
    (total, expense) => total + Number(expense.amount || 0),
    0
  );

  const categoryColors = [
    "bg-violet-500",
    "bg-blue-500",
    "bg-green-500",
    "bg-orange-500",
    "bg-pink-500",
    "bg-cyan-500"
  ];

  const categoryTotals = {};

  monthlyExpenses.forEach((expense) => {
    const category = expense.category || "Others";

    categoryTotals[category] =
      (categoryTotals[category] || 0) + Number(expense.amount);
  });

  const categoryData = Object.entries(categoryTotals).map(
    ([category, amount], index) => ({
      category,
      amount,
      percent:
        totalAmount > 0
          ? `${((amount / totalAmount) * 100).toFixed(1)}%`
          : "0%",
      width: totalAmount > 0 ? (amount / totalAmount) * 100 : 0,
      color: categoryColors[index % categoryColors.length]
    })
  );

  const filteredExpenses = categoryData.filter((item) =>
    item.category.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  return (
    <div className="min-w-0 bg-[#111426] border border-white/10 rounded-2xl p-4 sm:p-5 md:p-6 mt-6 md:mt-8">

      <div className="flex justify-between items-center gap-3 mb-5 sm:mb-6">
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-white">
            Expense Overview
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Your monthly spending
          </p>
        </div>

        <div className="bg-violet-500/10 p-2.5 sm:p-3 rounded-xl shrink-0">
          <Wallet size={22} className="text-violet-400" />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-5 sm:mb-6">
        <h3 className="text-2xl sm:text-3xl font-bold text-white">
          ₹{totalAmount.toLocaleString("en-IN")}
        </h3>
        <TrendingDown size={18} className="text-green-400" />
        <span className="text-green-400 text-sm">This month</span>
      </div>

      {loading ? (
        <p className="text-gray-400 text-sm">Loading expenses...</p>
      ) : (
        <>
          <div className="flex h-3 rounded-full overflow-hidden mb-5 sm:mb-6">
            {categoryData.map((item) => (
              <div
                key={item.category}
                className={item.color}
                style={{ width: `${item.width}%` }}
              />
            ))}
          </div>

          <div className="flex flex-col gap-4 sm:gap-5">
            {filteredExpenses.map((item) => (
              <div
                key={item.category}
                className="flex items-center justify-between gap-3 min-w-0"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-3 h-3 rounded-full shrink-0 ${item.color}`} />
                  <span className="text-gray-300 text-sm">
                    {item.category}
                  </span>
                </div>

                <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                  <span className="text-gray-500 text-xs">
                    {item.percent}
                  </span>
                  <span className="text-white text-sm font-medium">
                    ₹{item.amount.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            ))}

            {filteredExpenses.length === 0 && (
              <p className="text-gray-500 text-sm">
                {searchQuery
                  ? "No matching expenses found."
                  : "No expenses added this month yet."}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default ExpenseOverview;
