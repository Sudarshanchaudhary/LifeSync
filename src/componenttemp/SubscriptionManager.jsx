
import { useEffect, useState } from "react";
import {
  CreditCard,
  CalendarDays,
  Plus,
  Pencil,
  Trash2
} from "lucide-react";
import API from "../api/api";

function SubscriptionManager() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchSubscriptions = async () => {
    try {
      setError("");
      const response = await API.get("/subscriptions");
      setSubscriptions(response.data.subscriptions || []);
    } catch (err) {
      setError("Unable to load subscriptions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const activeSubscriptions = subscriptions.filter(
    (item) => item.status === "Active"
  );

  const totalCost = activeSubscriptions.reduce(
    (total, item) =>
      total +
      (item.billing_cycle === "Yearly"
        ? Number(item.price) / 12
        : Number(item.price)),
    0
  );

  const formatDate = (date) => {
    if (!date) return "Not specified";

    const dateString = String(date).slice(0, 10);
    const [year, month, day] = dateString.split("-");

    if (!year || !month || !day) return dateString;

    return new Date(
      Number(year),
      Number(month) - 1,
      Number(day)
    ).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const addSubscription = async () => {
    const name = prompt("Enter subscription name:");
    if (!name || !name.trim()) return;

    const plan = prompt("Enter plan name:");
    if (plan === null) return;

    const priceInput = prompt("Enter subscription price:");

    if (priceInput === null || priceInput.trim() === "") return;

    const price = Number(priceInput);

    if (!Number.isFinite(price) || price < 0) {
      alert("Please enter a valid price.");
      return;
    }

    const billingCycle = prompt(
      "Enter billing cycle (Monthly / Yearly):",
      "Monthly"
    );

    if (!billingCycle) return;

    const cycle = billingCycle.trim().toLowerCase();

    if (!["monthly", "yearly"].includes(cycle)) {
      alert("Billing cycle must be Monthly or Yearly.");
      return;
    }

    const renewalDate = prompt(
      "Enter renewal date (YYYY-MM-DD), or leave empty:"
    );

    if (renewalDate === null) return;

    try {
      setError("");

      await API.post("/subscriptions", {
        name: name.trim(),
        plan: plan.trim(),
        price,
        billing_cycle: cycle === "monthly" ? "Monthly" : "Yearly",
        renewal_date: renewalDate.trim() || null,
        status: "Active"
      });

      await fetchSubscriptions();
    } catch (err) {
      setError("Unable to add subscription.");
    }
  };

  const editSubscription = async (item) => {
    const name = prompt("Edit subscription name:", item.name);
    if (!name || !name.trim()) return;

    const plan = prompt("Edit plan:", item.plan || "");
    if (plan === null) return;

    const priceInput = prompt("Edit price:", item.price);

    if (priceInput === null || priceInput.trim() === "") return;

    const price = Number(priceInput);

    if (!Number.isFinite(price) || price < 0) {
      alert("Please enter a valid price.");
      return;
    }

    const billingCycle = prompt(
      "Edit billing cycle (Monthly / Yearly):",
      item.billing_cycle || "Monthly"
    );

    if (!billingCycle) return;

    const cycle = billingCycle.trim().toLowerCase();

    if (!["monthly", "yearly"].includes(cycle)) {
      alert("Billing cycle must be Monthly or Yearly.");
      return;
    }

    const renewalDate = prompt(
      "Edit renewal date (YYYY-MM-DD):",
      item.renewal_date
        ? String(item.renewal_date).slice(0, 10)
        : ""
    );

    if (renewalDate === null) return;

    try {
      setError("");

      await API.put(`/subscriptions/${item.id}`, {
        name: name.trim(),
        plan: plan.trim(),
        price,
        billing_cycle: cycle === "monthly" ? "Monthly" : "Yearly",
        renewal_date: renewalDate.trim() || null,
        status: item.status || "Active"
      });

      await fetchSubscriptions();
    } catch (err) {
      setError("Unable to update subscription.");
    }
  };

  const deleteSubscription = async (id) => {
    if (!window.confirm("Are you sure you want to delete this subscription?")) {
      return;
    }

    try {
      setError("");

      await API.delete(`/subscriptions/${id}`);
      await fetchSubscriptions();
    } catch (err) {
      setError("Unable to delete subscription.");
    }
  };

  const getColors = (index) => {
    const colors = [
      "bg-red-500/10 text-red-400",
      "bg-green-500/10 text-green-400",
      "bg-blue-500/10 text-blue-400",
      "bg-violet-500/10 text-violet-400",
      "bg-orange-500/10 text-orange-400"
    ];

    return colors[index % colors.length];
  };

  return (
    <div className="min-w-0 bg-[#111426] border border-white/10 rounded-2xl p-4 sm:p-5 md:p-6 mt-6 md:mt-8">

      <div className="flex justify-between items-center gap-3 mb-5 sm:mb-6">
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-white">
            Subscription Manager
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Manage your recurring payments
          </p>
        </div>

        <div className="bg-violet-500/10 p-2.5 sm:p-3 rounded-xl shrink-0">
          <CreditCard size={22} className="text-violet-400" />
        </div>
      </div>

      <div className="bg-[#1a1e33] rounded-xl p-4 sm:p-5 mb-5 sm:mb-6">
        <p className="text-gray-400 text-sm">
          Monthly Subscription Cost
        </p>

        <h3 className="text-2xl sm:text-3xl font-bold text-white mt-2">
          ₹{totalCost.toLocaleString("en-IN", {
            maximumFractionDigits: 2
          })}
        </h3>

        <p className="text-gray-500 text-xs mt-1">
          Across {activeSubscriptions.length} active subscriptions
        </p>
      </div>

      {error && (
        <p className="text-red-400 text-sm mb-4">{error}</p>
      )}

      {loading ? (
        <p className="text-gray-400 text-sm">Loading subscriptions...</p>
      ) : (
        <div className="flex flex-col gap-4">

          {subscriptions.map((item, index) => {
            const colors = getColors(index).split(" ");

            return (
              <div
                key={item.id}
                className="flex items-center justify-between border-b border-white/5 pb-4 gap-3 min-w-0"
              >
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  <div className={`${colors[0]} p-2.5 sm:p-3 rounded-xl shrink-0`}>
                    <CreditCard
                      size={20}
                      className={colors[1]}
                    />
                  </div>

                  <div className="min-w-0">
                    <p className="text-white text-sm font-medium break-words">
                      {item.name}
                    </p>

                    <p className="text-gray-500 text-xs mt-1">
                      {item.plan || "No plan specified"}
                    </p>

                    <p className="text-gray-500 text-xs mt-1 flex items-start gap-1">
                      <CalendarDays size={12} className="shrink-0 mt-0.5" />
                      <span>
                        Renewal: {formatDate(item.renewal_date)}
                      </span>
                    </p>

                    <span className={`inline-block mt-2 text-[10px] px-2 py-1 rounded-full ${
                      item.status === "Active"
                        ? "bg-green-500/10 text-green-400"
                        : "bg-gray-500/10 text-gray-400"
                    }`}>
                      {item.status}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                  <div className="text-right">
                    <p className="text-white text-sm font-semibold">
                      ₹{Number(item.price).toLocaleString("en-IN")}
                    </p>
                    <p className="text-gray-500 text-xs">
                      per {item.billing_cycle === "Yearly" ? "year" : "month"}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => editSubscription(item)}
                      className="text-blue-400 hover:text-blue-300 p-1"
                      title="Edit"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      onClick={() => deleteSubscription(item.id)}
                      className="text-red-400 hover:text-red-300 p-1"
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {subscriptions.length === 0 && (
            <p className="text-gray-500 text-sm text-center py-4">
              No subscriptions added yet.
            </p>
          )}
        </div>
      )}

      <button
        onClick={addSubscription}
        className="mt-5 flex items-center gap-2 text-violet-400 text-sm hover:text-violet-300"
      >
        <Plus size={17} />
        Add Subscription
      </button>

    </div>
  );
}

export default SubscriptionManager;



