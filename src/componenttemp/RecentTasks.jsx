
import { useState, useEffect } from "react";
import {
  CheckCircle2,
  Circle,
  Clock,
  Plus,
  Trash2,
  Pencil
} from "lucide-react";
import API from "../api/api";

function RecentTasks({ searchQuery = "" }) {
  const [taskList, setTaskList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH TASKS
  const fetchTasks = async () => {
    try {
      setError("");
      const response = await API.get("/tasks");
      setTaskList(response.data.tasks);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load tasks."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const searchText = searchQuery.trim().toLowerCase();

  const filteredTasks = taskList
    .filter((task) =>
      task.title.toLowerCase().includes(searchText)
    )
    .slice(0, 4);

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "No due date";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  // ADD TASK
  const addTask = async () => {
    const title = prompt("Enter new task:");

    if (!title || !title.trim()) return;

    try {
      const response = await API.post("/tasks", {
        title: title.trim(),
        description: "",
        priority: "Medium",
        status: "Pending",
        due_date: null
      });

      alert(response.data.message);
      fetchTasks();
    } catch (err) {
      alert(
        err.response?.data?.message || "Task creation failed."
      );
    }
  };

  // DELETE TASK
  const deleteTask = async (taskId) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      const response = await API.delete(`/tasks/${taskId}`);
      alert(response.data.message);
      fetchTasks();
    } catch (err) {
      alert(
        err.response?.data?.message || "Task deletion failed."
      );
    }
  };

  // EDIT TASK
  const editTask = async (task) => {
    const newTitle = prompt("Edit task:", task.title);

    if (!newTitle || !newTitle.trim()) return;

    try {
      const response = await API.put(`/tasks/${task.id}`, {
        title: newTitle.trim(),
        description: task.description || "",
        priority: task.priority || "Medium",
        status: task.status || "Pending",
        due_date: task.due_date || null
      });

      alert(response.data.message);
      fetchTasks();
    } catch (err) {
      alert(
        err.response?.data?.message || "Task update failed."
      );
    }
  };

  // TOGGLE TASK STATUS
  const toggleTask = async (task) => {
    const newStatus =
      task.status === "Completed" ? "Pending" : "Completed";

    try {
      await API.put(`/tasks/${task.id}`, {
        title: task.title,
        description: task.description || "",
        priority: task.priority || "Medium",
        status: newStatus,
        due_date: task.due_date || null
      });

      fetchTasks();
    } catch (err) {
      alert(
        err.response?.data?.message || "Status update failed."
      );
    }
  };

  return (
    <div className="min-w-0 bg-[#111426] border border-white/10 rounded-2xl p-4 sm:p-5 md:p-6 mt-6 md:mt-8">

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 sm:mb-6">
        <h2 className="text-lg font-bold text-white">
          Recent Tasks
        </h2>

        <div className="flex items-center gap-4">
          <button
            onClick={addTask}
            className="flex items-center gap-1 text-violet-400 text-sm hover:text-violet-300"
          >
            <Plus size={16} />
            Add Task
          </button>

          <button className="text-violet-400 text-sm">
            View All
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-5">

        {loading && (
          <p className="text-gray-400 text-sm">
            Loading tasks...
          </p>
        )}

        {!loading && error && (
          <p className="text-red-400 text-sm">{error}</p>
        )}

        {!loading && !error && filteredTasks.map((task) => {
          const isCompleted = task.status === "Completed";

          return (
            <div
              key={task.id}
              className="flex items-start sm:items-center justify-between gap-3 min-w-0"
            >
              <div className="flex items-start gap-3 min-w-0 flex-1">

                <button
                  onClick={() => toggleTask(task)}
                  className="shrink-0 mt-0.5"
                  title="Change task status"
                >
                  {isCompleted ? (
                    <CheckCircle2 className="text-green-400" size={21} />
                  ) : (
                    <Circle className="text-gray-500" size={21} />
                  )}
                </button>

                <div className="min-w-0">
                  <p className={`text-sm break-words ${
                    isCompleted
                      ? "text-gray-500 line-through"
                      : "text-white"
                  }`}>
                    {task.title}
                  </p>

                  <p className="text-gray-500 text-xs mt-1">
                    {formatDate(task.due_date)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <Clock size={16} className="text-gray-500 hidden sm:block" />

                <button
                  onClick={() => editTask(task)}
                  className="text-blue-400 hover:text-blue-300 p-1"
                  title="Edit task"
                >
                  <Pencil size={17} />
                </button>

                <button
                  onClick={() => deleteTask(task.id)}
                  className="text-red-400 hover:text-red-300 p-1"
                  title="Delete task"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          );
        })}

        {!loading && !error && filteredTasks.length === 0 && (
          <p className="text-gray-500 text-sm">
            No tasks found. Add your first task!
          </p>
        )}

      </div>
    </div>
  );
}

export default RecentTasks;



