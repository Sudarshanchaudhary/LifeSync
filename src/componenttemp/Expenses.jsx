
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Wallet,
  X,
  CalendarDays,
  Filter
} from "lucide-react";
import API from "../api/api";

function Expenses({ searchQuery = "" }) {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [localSearch, setLocalSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const initialForm = {
    title: "",
    amount: "",
    category: "Food",
    expense_date: new Date().toLocaleDateString("en-CA"),
    payment_method: "Cash",
    notes: ""
  };

  const [formData, setFormData] = useState(initialForm);

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await API.get("/expenses");
      setExpenses(response.data.expenses || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load expenses.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        ...formData,
        amount: Number(formData.amount),
        expense_date: formData.expense_date
      };

      if (editingId) {
        await API.put(`/expenses/${editingId}`, payload);
      } else {
        await API.post("/expenses", payload);
      }

      setFormData(initialForm);
      setEditingId(null);
      setShowForm(false);
      fetchExpenses();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save expense.");
    }
  };

  const handleEdit = (expense) => {
    setEditingId(expense.id);

    setFormData({
      title: expense.title || "",
      amount: expense.amount || "",
      category: expense.category || "Others",
      expense_date: expense.expense_date
        ? String(expense.expense_date).slice(0, 10)
        : new Date().toLocaleDateString("en-CA"),
      payment_method: expense.payment_method || "Cash",
      notes: expense.notes || ""
    });

    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this expense?")) return;

    try {
      await API.delete(`/expenses/${id}`);
      fetchExpenses();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete expense.");
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(initialForm);
  };

  const search = `${searchQuery} ${localSearch}`.trim().toLowerCase();

  const filteredExpenses = expenses.filter((expense) => {
    const matchesSearch =
      expense.title?.toLowerCase().includes(search) ||
      expense.category?.toLowerCase().includes(search);

    const matchesCategory =
      categoryFilter === "All" || expense.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const totalAmount = expenses.reduce(
    (total, expense) => total + Number(expense.amount || 0),
    0
  );

  const currentMonthTotal = expenses
    .filter((expense) => {
      const date = new Date(expense.expense_date);
      const now = new Date();

      return (
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear()
      );
    })
    .reduce((total, expense) => total + Number(expense.amount || 0), 0);

  const categories = [
    "Food",
    "Shopping",
    "Travel",
    "Bills",
    "Entertainment",
    "Health",
    "Education",
    "Others"
  ];

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Expenses</h1>
          <p className="text-gray-400 text-sm mt-1">
            Track and manage your spending.
          </p>
        </div>

        <button
          onClick={() => {
            if (showForm) {
              handleCancel();
            } else {
              setEditingId(null);
              setFormData(initialForm);
              setShowForm(true);
            }
          }}
          className="flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-5 py-3 rounded-xl transition"
        >
          {showForm ? <X size={18} /> : <Plus size={18} />}
          {showForm ? "Close Form" : "Add Expense"}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-[#15182b] border border-white/5 rounded-2xl p-5">
          <div className="flex justify-between items-center">
            <p className="text-gray-400 text-sm">Total Expenses</p>
            <Wallet className="text-purple-400" size={22} />
          </div>
          <h2 className="text-3xl font-bold text-white mt-3">
            ₹{totalAmount.toLocaleString("en-IN")}
          </h2>
          <p className="text-gray-500 text-xs mt-2">
            All recorded expenses
          </p>
        </div>

        <div className="bg-[#15182b] border border-white/5 rounded-2xl p-5">
          <div className="flex justify-between items-center">
            <p className="text-gray-400 text-sm">This Month</p>
            <CalendarDays className="text-green-400" size={22} />
          </div>
          <h2 className="text-3xl font-bold text-white mt-3">
            ₹{currentMonthTotal.toLocaleString("en-IN")}
          </h2>
          <p className="text-gray-500 text-xs mt-2">
            Current month's spending
          </p>
        </div>
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-[#15182b] border border-white/5 rounded-2xl p-5 space-y-4"
        >
          <h2 className="text-white font-semibold text-lg">
            {editingId ? "Edit Expense" : "Add New Expense"}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Expense title"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              required
              className="bg-[#0b0d19] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-purple-500"
            />

            <input
              type="number"
              placeholder="Amount (₹)"
              min="0.01"
              step="0.01"
              value={formData.amount}
              onChange={(e) =>
                setFormData({ ...formData, amount: e.target.value })
              }
              required
              className="bg-[#0b0d19] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-purple-500"
            />

            <select
              value={formData.category}
              onChange={(e) =>
                setFormData({ ...formData, category: e.target.value })
              }
              className="bg-[#0b0d19] border border-white/10 rounded-xl px-4 py-3 text-white outline-none"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <input
              type="date"
              value={formData.expense_date}
              onChange={(e) =>
                setFormData({ ...formData, expense_date: e.target.value })
              }
              required
              className="bg-[#0b0d19] border border-white/10 rounded-xl px-4 py-3 text-white outline-none"
            />

            <select
              value={formData.payment_method}
              onChange={(e) =>
                setFormData({ ...formData, payment_method: e.target.value })
              }
              className="bg-[#0b0d19] border border-white/10 rounded-xl px-4 py-3 text-white outline-none"
            >
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
              <option value="Net Banking">Net Banking</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <textarea
            placeholder="Notes (optional)"
            rows="3"
            value={formData.notes}
            onChange={(e) =>
              setFormData({ ...formData, notes: e.target.value })
            }
            className="w-full bg-[#0b0d19] border border-white/10 rounded-xl px-4 py-3 text-white outline-none resize-none"
          />

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl transition"
            >
              {editingId ? "Update Expense" : "Save Expense"}
            </button>

            <button
              type="button"
              onClick={handleCancel}
              className="bg-white/5 hover:bg-white/10 text-gray-300 px-6 py-3 rounded-xl transition"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Search and Filter */}
      <div className="bg-[#15182b] border border-white/5 rounded-2xl p-4 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
          />
          <input
            type="text"
            placeholder="Search expenses..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="w-full bg-[#0b0d19] border border-white/10 rounded-xl pl-11 pr-4 py-3 text-white outline-none focus:border-purple-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter size={18} className="text-purple-400" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="flex-1 bg-[#0b0d19] border border-white/10 rounded-xl px-4 py-3 text-white outline-none"
          >
            <option value="All">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Expenses List */}
      <div className="bg-[#15182b] border border-white/5 rounded-2xl p-5">
        <h2 className="text-white font-semibold mb-5">
          All Expenses ({filteredExpenses.length})
        </h2>

        {loading ? (
          <p className="text-gray-400 text-center py-10">
            Loading expenses...
          </p>
        ) : error ? (
          <p className="text-red-400 text-center py-10">{error}</p>
        ) : filteredExpenses.length === 0 ? (
          <p className="text-gray-400 text-center py-10">
            No expenses found. Add your first expense!
          </p>
        ) : (
          <div className="space-y-3">
            {filteredExpenses.map((expense) => (
              <div
                key={expense.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0b0d19] border border-white/5 rounded-xl p-4"
              >
                <div className="min-w-0">
                  <h3 className="text-white font-medium">
                    {expense.title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-3 mt-2">
                    <span className="text-purple-400 text-xs">
                      {expense.category || "Others"}
                    </span>
                    <span className="text-gray-500 text-xs">
                      {expense.payment_method || "Not specified"}
                    </span>
                    <span className="flex items-center gap-1 text-gray-500 text-xs">
                      <CalendarDays size={13} />
                      {new Date(expense.expense_date).toLocaleDateString("en-IN")}
                    </span>
                  </div>

                  {expense.notes && (
                    <p className="text-gray-500 text-xs mt-2">
                      {expense.notes}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <span className="text-white font-semibold">
                    ₹{Number(expense.amount).toLocaleString("en-IN")}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleEdit(expense)}
                      className="p-2 rounded-lg text-gray-400 hover:text-purple-400 hover:bg-purple-500/10 transition"
                      title="Edit expense"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      onClick={() => handleDelete(expense.id)}
                      className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition"
                      title="Delete expense"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Expenses;
