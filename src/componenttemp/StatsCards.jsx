
import { useEffect, useState } from "react";
import {
  CheckSquare,
  Wallet,
  Repeat,
  Target,
  CheckCircle2,
  Circle
} from "lucide-react";
import API from "../api/api";

function StatsCards() {
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    monthlyExpenses: 0,
    activeHabits: 0,
    goalsProgress: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        tasksResponse,
        expensesResponse,
        habitsResponse,
        goalsResponse
      ] = await Promise.all([
        API.get("/tasks"),
        API.get("/expenses"),
        API.get("/habits"),
        API.get("/goals")
      ]);

      const tasks = tasksResponse.data.tasks || [];
      const expenses = expensesResponse.data.expenses || [];
      const habits = habitsResponse.data.habits || [];
      const goals = goalsResponse.data.goals || [];

      const completedTasks = tasks.filter(
        (task) => task.status === "Completed"
      ).length;

      const pendingTasks = tasks.filter(
        (task) => task.status !== "Completed"
      ).length;

      const today = new Date();

      const monthlyExpenses = expenses
        .filter((expense) => {
          const date = String(expense.expense_date).slice(0, 10);
          const [year, month] = date.split("-");

          return (
            Number(year) === today.getFullYear() &&
            Number(month) === today.getMonth() + 1
          );
        })
        .reduce(
          (total, expense) => total + Number(expense.amount || 0),
          0
        );

      const activeHabits = habits.filter(
        (habit) => habit.status !== "Inactive"
      ).length;

      const goalsProgress = goals.length
        ? Math.round(
            goals.reduce(
              (total, goal) => total + Number(goal.progress || 0),
              0
            ) / goals.length
          )
        : 0;

      setStats({
        totalTasks: tasks.length,
        completedTasks,
        pendingTasks,
        monthlyExpenses,
        activeHabits,
        goalsProgress
      });

    } catch (err) {
      console.error("Stats Error:", err);
      setError("Unable to load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  };

  const cards = [
    {
      title: "Total Tasks",
      value: stats.totalTasks,
      subtitle: "All tasks",
      icon: CheckSquare,
      color: "bg-violet-500/10",
      iconColor: "text-violet-400"
    },
    {
      title: "Completed Tasks",
      value: stats.completedTasks,
      subtitle: "Tasks completed",
      icon: CheckCircle2,
      color: "bg-green-500/10",
      iconColor: "text-green-400"
    },
    {
      title: "Pending Tasks",
      value: stats.pendingTasks,
      subtitle: "Tasks remaining",
      icon: Circle,
      color: "bg-yellow-500/10",
      iconColor: "text-yellow-400"
    },
    {
      title: "Monthly Expenses",
      value: `₹${stats.monthlyExpenses.toLocaleString("en-IN")}`,
      subtitle: "Current month",
      icon: Wallet,
      color: "bg-blue-500/10",
      iconColor: "text-blue-400"
    },
    {
      title: "Active Habits",
      value: stats.activeHabits,
      subtitle: "Your habits",
      icon: Repeat,
      color: "bg-green-500/10",
      iconColor: "text-green-400"
    },
    {
      title: "Goals Progress",
      value: `${stats.goalsProgress}%`,
      subtitle: "Average progress",
      icon: Target,
      color: "bg-orange-500/10",
      iconColor: "text-orange-400"
    }
  ];

  if (loading) {
    return (
      <p className="text-gray-400 mt-6">
        Loading dashboard statistics...
      </p>
    );
  }

  if (error) {
    return (
      <p className="text-red-400 mt-6">
        {error}
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-5 mt-6 md:mt-8">
      {cards.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.title}
            className="min-w-0 bg-[#111426] border border-white/10 rounded-2xl p-4 sm:p-5 md:p-6 hover:border-violet-500/40 transition"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-gray-400 text-xs sm:text-sm">
                  {item.title}
                </p>

                <h2 className="text-xl sm:text-2xl font-bold text-white mt-2 sm:mt-3">
                  {item.value}
                </h2>
              </div>

              <div className={`${item.color} p-2.5 sm:p-3 rounded-xl shrink-0`}>
                <Icon size={22} className={item.iconColor} />
              </div>
            </div>

            <p className="text-gray-500 text-xs mt-4 sm:mt-5">
              {item.subtitle}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export default StatsCards;
