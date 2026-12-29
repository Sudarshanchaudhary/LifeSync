
import { useEffect, useState } from "react";
import {
  TrendingUp,
  CheckCircle,
  Target,
  Activity
} from "lucide-react";
import API from "../api/api";

function DashboardAnalytics() {
  const [analytics, setAnalytics] = useState([
    {
      title: "Productivity Score",
      value: 0,
      description: "Overall performance",
      icon: Activity,
      color: "text-violet-400"
    },
    {
      title: "Task Completion",
      value: 0,
      description: "Tasks completed",
      icon: CheckCircle,
      color: "text-green-400"
    },
    {
      title: "Habit Consistency",
      value: 0,
      description: "Last 7 days performance",
      icon: TrendingUp,
      color: "text-blue-400"
    },
    {
      title: "Goals Progress",
      value: 0,
      description: "Average goal progress",
      icon: Target,
      color: "text-orange-400"
    }
  ]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        tasksResponse,
        habitsResponse,
        logsResponse,
        goalsResponse
      ] = await Promise.all([
        API.get("/tasks"),
        API.get("/habits"),
        API.get("/habit-logs"),
        API.get("/goals")
      ]);

      const tasks = tasksResponse.data.tasks || [];
      const habits = habitsResponse.data.habits || [];
      const logs = logsResponse.data.logs || [];
      const goals = goalsResponse.data.goals || [];

      // TASK COMPLETION
      const completedTasks = tasks.filter(
        (task) => task.status === "Completed"
      ).length;

      const taskCompletion = tasks.length
        ? Math.round((completedTasks / tasks.length) * 100)
        : 0;

      // HABIT CONSISTENCY - LAST 7 DAYS
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const sevenDaysAgo = new Date(today);
      sevenDaysAgo.setDate(today.getDate() - 6);

      const weeklyLogs = logs.filter((log) => {
        const logDate = new Date(
          String(log.log_date).slice(0, 10) + "T00:00:00"
        );

        return logDate >= sevenDaysAgo && logDate <= today;
      });

      const completedLogs = weeklyLogs.filter(
        (log) => Number(log.completed) === 1
      ).length;

      const habitConsistency = weeklyLogs.length
        ? Math.round((completedLogs / weeklyLogs.length) * 100)
        : 0;

      // GOALS PROGRESS
      const goalsProgress = goals.length
        ? Math.round(
            goals.reduce(
              (total, goal) => total + Number(goal.progress || 0),
              0
            ) / goals.length
          )
        : 0;

      // PRODUCTIVITY SCORE
      const productivityScore = Math.round(
        (taskCompletion + habitConsistency + goalsProgress) / 3
      );

      setAnalytics([
        {
          title: "Productivity Score",
          value: productivityScore,
          description: "Overall performance",
          icon: Activity,
          color: "text-violet-400"
        },
        {
          title: "Task Completion",
          value: taskCompletion,
          description: "Tasks completed",
          icon: CheckCircle,
          color: "text-green-400"
        },
        {
          title: "Habit Consistency",
          value: habitConsistency,
          description: "Last 7 days performance",
          icon: TrendingUp,
          color: "text-blue-400"
        },
        {
          title: "Goals Progress",
          value: goalsProgress,
          description: "Average goal progress",
          icon: Target,
          color: "text-orange-400"
        }
      ]);

    } catch (err) {
      console.error("Analytics Error:", err);
      setError("Unable to load dashboard analytics.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <p className="text-gray-400 mt-6">
        Loading dashboard analytics...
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
    <div className="min-w-0 bg-[#111426] border border-white/10 rounded-2xl p-4 sm:p-5 md:p-6 mt-6 md:mt-8">

      <div className="mb-5 sm:mb-6">
        <h2 className="text-lg font-bold text-white">
          Dashboard Analytics
        </h2>

        <p className="text-gray-500 text-sm mt-1">
          Track your overall performance
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 md:gap-5">

        {analytics.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="min-w-0 bg-[#1a1e33] rounded-xl p-4 sm:p-5"
            >

              <div className="flex justify-between items-center gap-3">
                <div className="min-w-0">
                  <p className="text-gray-400 text-sm">
                    {item.title}
                  </p>

                  <h3 className="text-2xl font-bold text-white mt-2">
                    {item.value}%
                  </h3>
                </div>

                <Icon
                  size={23}
                  className={`${item.color} shrink-0`}
                />
              </div>

              <div className="w-full h-2 bg-[#252a40] rounded-full mt-5 overflow-hidden">
                <div
                  className="h-full bg-violet-500 rounded-full transition-all duration-500"
                  style={{ width: `${item.value}%` }}
                />
              </div>

              <p className="text-gray-500 text-xs mt-3">
                {item.description}
              </p>

            </div>
          );
        })}

      </div>

    </div>
  );
}

export default DashboardAnalytics;


