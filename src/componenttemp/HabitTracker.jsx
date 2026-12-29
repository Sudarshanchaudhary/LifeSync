
import { useEffect, useRef, useState } from "react";
import {
  Repeat,
  CheckCircle2,
  Circle,
  Flame,
  Trash2
} from "lucide-react";
import API from "../api/api";

function HabitTracker({ searchQuery = "" }) {
  const habitRef = useRef(null);

  const [habits, setHabits] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const today = new Date();
  const todayString =
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const fetchHabits = async () => {
    try {
      setError("");

      const [habitResponse, logResponse] = await Promise.all([
        API.get("/habits"),
        API.get("/habit-logs")
      ]);

      setHabits(habitResponse.data.habits || []);
      setLogs(logResponse.data.logs || []);
    } catch (err) {
      setError("Unable to load habits. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHabits();
  }, []);

  const getTodayLog = (habitId) => {
    return logs.find(
      (log) =>
        Number(log.habit_id) === Number(habitId) &&
        String(log.log_date).slice(0, 10) === todayString
    );
  };

  const toggleHabit = async (habit) => {
    try {
      setError("");

      const todayLog = getTodayLog(habit.id);

      if (todayLog) {
        await API.put(`/habit-logs/${todayLog.id}`, {
          completed: !Boolean(todayLog.completed)
        });
      } else {
        await API.post("/habit-logs", {
          habit_id: habit.id,
          log_date: todayString,
          completed: true
        });
      }

      await fetchHabits();
    } catch (err) {
      setError("Unable to update habit. Please try again.");
    }
  };

  const addHabit = async () => {
    const name = prompt("Enter habit name:");

    if (!name || !name.trim()) return;

    try {
      setError("");

      await API.post("/habits", {
        name: name.trim(),
        description: "",
        frequency: "Daily"
      });

      await fetchHabits();
    } catch (err) {
      setError("Unable to add habit. Please try again.");
    }
  };

  const deleteHabit = async (habitId) => {
    if (!window.confirm("Are you sure you want to delete this habit?")) {
      return;
    }

    try {
      setError("");

      await API.delete(`/habits/${habitId}`);
      await fetchHabits();
    } catch (err) {
      setError("Unable to delete habit. Please try again.");
    }
  };

  const searchText = searchQuery.trim().toLowerCase();

  const filteredHabits = habits.filter((habit) =>
    (habit.name || "").toLowerCase().includes(searchText) ||
    (habit.description || "").toLowerCase().includes(searchText) ||
    (habit.frequency || "").toLowerCase().includes(searchText)
  );

  const completedToday = habits.filter((habit) =>
    Boolean(getTodayLog(habit.id)?.completed)
  ).length;

  useEffect(() => {
    if (searchQuery.trim().length >= 3 && filteredHabits.length > 0) {
      habitRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    }
  }, [searchQuery, filteredHabits.length]);

  return (
    <div
      ref={habitRef}
      className="min-w-0 bg-[#111426] border border-white/10 rounded-2xl p-4 sm:p-5 md:p-6 mt-6 md:mt-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 sm:mb-6">
        <div>
          <h2 className="text-lg font-bold text-white">
            Habit Tracker
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Build better daily routines
          </p>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3">
          <div className="bg-violet-500/10 p-2.5 sm:p-3 rounded-xl">
            <Repeat size={22} className="text-violet-400" />
          </div>

          <button
            onClick={addHabit}
            className="bg-violet-600 hover:bg-violet-500 text-white text-sm px-4 py-2.5 rounded-lg"
          >
            + Add Habit
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-5 sm:mb-6 bg-[#1a1e33] p-3 sm:p-4 rounded-xl">
        <Flame size={25} className="text-orange-400 shrink-0" />
        <div className="min-w-0">
          <h3 className="text-white font-bold">
            {completedToday} / {habits.length} Completed Today
          </h3>
          <p className="text-gray-500 text-xs">
            Keep building your consistency!
          </p>
        </div>
      </div>

      {error && (
        <p className="text-red-400 text-sm mb-4">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-gray-400 text-sm">Loading habits...</p>
      ) : (
        <div className="flex flex-col gap-4 sm:gap-5">
          {filteredHabits.map((habit) => {
            const completed = Boolean(
              getTodayLog(habit.id)?.completed
            );

            return (
              <div
                key={habit.id}
                className="flex items-center justify-between gap-3 min-w-0"
              >
                <div className="min-w-0">
                  <p className="text-white text-sm font-medium break-words">
                    {habit.name}
                  </p>
                  <p className="text-gray-500 text-xs mt-1">
                    {habit.description || habit.frequency || "Daily"}
                  </p>
                </div>

                <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                  <button
                    onClick={() => toggleHabit(habit)}
                    className="p-1"
                  >
                    {completed ? (
                      <CheckCircle2
                        size={23}
                        className="text-green-400"
                      />
                    ) : (
                      <Circle
                        size={23}
                        className="text-gray-500 hover:text-violet-400"
                      />
                    )}
                  </button>

                  <button
                    onClick={() => deleteHabit(habit.id)}
                    className="text-red-400 hover:text-red-300 p-1"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            );
          })}

          {filteredHabits.length === 0 && (
            <p className="text-gray-500 text-sm">
              No habits found. Add your first habit!
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default HabitTracker;



