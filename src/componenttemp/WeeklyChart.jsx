
import { useEffect, useState } from "react";
import API from "../api/api";

function WeeklyChart() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchWeeklyActivity();
  }, []);

  const fetchWeeklyActivity = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/tasks");
      const tasks = response.data.tasks || [];

      const today = new Date();
      const weeklyData = [];

      for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        const dateString = `${year}-${month}-${day}`;

        const taskCount = tasks.filter((task) => {
          if (!task.created_at) return false;

          const createdDate = new Date(task.created_at);

          const taskYear = createdDate.getFullYear();
          const taskMonth = String(
            createdDate.getMonth() + 1
          ).padStart(2, "0");
          const taskDay = String(
            createdDate.getDate()
          ).padStart(2, "0");

          return `${taskYear}-${taskMonth}-${taskDay}` === dateString;
        }).length;

        weeklyData.push({
          day: date.toLocaleDateString("en-US", {
            weekday: "short"
          }),
          tasks: taskCount
        });
      }

      setData(weeklyData);
    } catch (err) {
      console.error("Weekly Chart Error:", err);
      setError("Unable to load weekly activity.");
    } finally {
      setLoading(false);
    }
  };

  const maxTasks = Math.max(...data.map((item) => item.tasks), 4);

  return (
    <div className="min-w-0 bg-[#111426] border border-white/10 rounded-2xl p-4 sm:p-5 md:p-6 mt-6 md:mt-8">

      <h2 className="text-lg font-bold text-white mb-4 sm:mb-6">
        Weekly Activity
      </h2>

      {loading ? (
        <p className="text-gray-400 h-56 flex items-center justify-center">
          Loading weekly activity...
        </p>
      ) : error ? (
        <p className="text-red-400 h-56 flex items-center justify-center">
          {error}
        </p>
      ) : (
        <div className="w-full h-56 sm:h-64 md:h-72 flex gap-3 sm:gap-5">

          {/* Y Axis */}
          <div className="flex flex-col justify-between text-gray-500 text-xs pb-7">
            {[4, 3, 2, 1, 0].map((value) => (
              <span key={value}>
                {Math.round((maxTasks * value) / 4)}
              </span>
            ))}
          </div>

          {/* Chart */}
          <div className="flex-1 min-w-0 flex flex-col">

            <div className="relative flex-1">

              {/* Grid Lines */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                {[0, 1, 2, 3, 4].map((line) => (
                  <div
                    key={line}
                    className="w-full border-t border-dashed border-[#252a40]"
                  />
                ))}
              </div>

              {/* Bars */}
              <div className="relative z-10 h-full flex items-end justify-around gap-2 sm:gap-4 px-1">

                {data.map((item, index) => (
                  <div
                    key={index}
                    className="flex-1 h-full flex items-end justify-center"
                  >
                    <div
                      title={`${item.day}: ${item.tasks} tasks`}
                      className="w-full max-w-[38px] bg-purple-500 hover:bg-purple-400 rounded-t-md transition-all duration-300 cursor-pointer"
                      style={{
                        height: `${Math.max(
                          (item.tasks / maxTasks) * 100,
                          1
                        )}%`,
                        minHeight: item.tasks > 0 ? "4px" : "0px"
                      }}
                    />
                  </div>
                ))}

              </div>
            </div>

            {/* X Axis */}
            <div className="flex justify-around gap-2 pt-3 text-gray-400 text-xs">
              {data.map((item, index) => (
                <span
                  key={index}
                  className="flex-1 text-center"
                >
                  {item.day}
                </span>
              ))}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

export default WeeklyChart;

