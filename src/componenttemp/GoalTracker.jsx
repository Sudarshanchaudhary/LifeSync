
import { useEffect, useState } from "react";
import {
  Target,
  Trophy,
  TrendingUp,
  Flag,
  Plus,
  Pencil,
  Trash2
} from "lucide-react";
import API from "../api/api";

function GoalsTracker({ searchQuery = "" }) {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchGoals = async () => {
    try {
      setError("");

      const response = await API.get("/goals");
      setGoals(response.data.goals || []);
    } catch (err) {
      setError("Unable to load goals. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const getColor = (category) => {
    const colors = {
      Learning: "bg-violet-500",
      Project: "bg-blue-500",
      Coding: "bg-green-500",
      Health: "bg-orange-500",
      Personal: "bg-pink-500"
    };

    return colors[category] || "bg-violet-500";
  };

  const addGoal = async () => {
    const title = prompt("Enter goal name:");
    if (!title || !title.trim()) return;

    const category = prompt("Enter goal category:");
    if (!category || !category.trim()) return;

    try {
      setError("");

      await API.post("/goals", {
        title: title.trim(),
        description: "",
        category: category.trim(),
        target_date: null,
        progress: 0,
        status: "Not Started"
      });

      await fetchGoals();
    } catch (err) {
      setError("Unable to add goal. Please try again.");
    }
  };

  const editGoal = async (goal) => {
    const newTitle = prompt("Edit goal name:", goal.title);

    if (!newTitle || !newTitle.trim()) return;

    try {
      setError("");

      await API.put(`/goals/${goal.id}`, {
        title: newTitle.trim(),
        description: goal.description || "",
        category: goal.category || "",
        target_date: goal.target_date || null,
        progress: Number(goal.progress) || 0,
        status: goal.status || "Not Started"
      });

      await fetchGoals();
    } catch (err) {
      setError("Unable to edit goal. Please try again.");
    }
  };

  const deleteGoal = async (goalId) => {
    if (!window.confirm("Are you sure you want to delete this goal?")) {
      return;
    }

    try {
      setError("");

      await API.delete(`/goals/${goalId}`);
      await fetchGoals();
    } catch (err) {
      setError("Unable to delete goal. Please try again.");
    }
  };

  const updateProgress = async (goal) => {
    const value = prompt(
      "Enter progress (0-100):",
      goal.progress
    );

    if (value === null || value.trim() === "") return;

    const progress = Number(value);

    if (
      !Number.isInteger(progress) ||
      progress < 0 ||
      progress > 100
    ) {
      alert("Please enter a whole number between 0 and 100.");
      return;
    }

    const status =
      progress === 100
        ? "Completed"
        : progress > 0
        ? "In Progress"
        : "Not Started";

    try {
      setError("");

      await API.put(`/goals/${goal.id}`, {
        title: goal.title,
        description: goal.description || "",
        category: goal.category || "",
        target_date: goal.target_date || null,
        progress,
        status
      });

      await fetchGoals();
    } catch (err) {
      setError("Unable to update progress. Please try again.");
    }
  };

  const searchText = searchQuery.trim().toLowerCase();

  const filteredGoals = goals.filter((goal) =>
    (goal.title || "").toLowerCase().includes(searchText) ||
    (goal.category || "").toLowerCase().includes(searchText)
  );

  const averageProgress = goals.length
    ? Math.round(
        goals.reduce(
          (total, goal) => total + (Number(goal.progress) || 0),
          0
        ) / goals.length
      )
    : 0;

  return (
    <div className="min-w-0 bg-[#111426] border border-white/10 rounded-2xl p-4 sm:p-5 md:p-6 mt-6 md:mt-8">

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 sm:mb-6">
        <div>
          <h2 className="text-lg font-bold text-white">
            Goals Tracker
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Track your personal achievements
          </p>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3">
          <div className="bg-violet-500/10 p-2.5 sm:p-3 rounded-xl">
            <Target size={22} className="text-violet-400" />
          </div>

          <button
            onClick={addGoal}
            className="flex items-center gap-1 bg-violet-600 hover:bg-violet-500 text-white text-sm px-3 py-2.5 rounded-lg"
          >
            <Plus size={16} />
            Add Goal
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-5 sm:mb-6">

        <div className="bg-[#1a1e33] rounded-xl p-3 sm:p-4 min-w-0">
          <Trophy size={20} className="text-yellow-400 mb-2" />
          <h3 className="text-xl sm:text-2xl font-bold text-white">
            {goals.filter(
              (goal) => Number(goal.progress) < 100
            ).length}
          </h3>
          <p className="text-gray-500 text-xs">Active Goals</p>
        </div>

        <div className="bg-[#1a1e33] rounded-xl p-3 sm:p-4 min-w-0">
          <TrendingUp size={20} className="text-green-400 mb-2" />
          <h3 className="text-xl sm:text-2xl font-bold text-white">
            {averageProgress}%
          </h3>
          <p className="text-gray-500 text-xs">Average Progress</p>
        </div>

      </div>

      {error && (
        <p className="text-red-400 text-sm mb-4">{error}</p>
      )}

      {loading ? (
        <p className="text-gray-400 text-sm">Loading goals...</p>
      ) : (
        <div className="flex flex-col gap-6">

          {filteredGoals.map((goal) => (
            <div key={goal.id} className="min-w-0">

              <div className="flex flex-col gap-3 mb-3 sm:flex-row sm:justify-between sm:items-center">
                <div className="min-w-0">
                  <p className="text-white text-sm font-medium break-words">
                    {goal.title}
                  </p>

                  <p className="text-gray-500 text-xs mt-1">
                    {goal.category}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <span className="text-violet-400 text-sm font-semibold">
                    {Number(goal.progress) || 0}%
                  </span>

                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => updateProgress(goal)}
                      className="text-green-400 hover:text-green-300 p-1"
                      title="Update Progress"
                    >
                      <TrendingUp size={17} />
                    </button>

                    <button
                      onClick={() => editGoal(goal)}
                      className="text-blue-400 hover:text-blue-300 p-1"
                      title="Edit Goal"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      onClick={() => deleteGoal(goal.id)}
                      className="text-red-400 hover:text-red-300 p-1"
                      title="Delete Goal"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="w-full h-2 bg-[#252a40] rounded-full overflow-hidden">
                <div
                  className={`${getColor(goal.category)} h-full rounded-full transition-all duration-300`}
                  style={{
                    width: `${Number(goal.progress) || 0}%`
                  }}
                />
              </div>

            </div>
          ))}

          {filteredGoals.length === 0 && (
            <p className="text-gray-500 text-sm">
              No goals found. Add your first goal!
            </p>
          )}

        </div>
      )}

      <div className="flex items-center gap-2 mt-6 text-gray-500 text-xs">
        <Flag size={15} />
        Keep working towards your goals!
      </div>

    </div>
  );
}

export default GoalsTracker;


