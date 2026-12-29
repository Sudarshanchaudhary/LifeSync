
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Circle,
  CheckCircle2,
  CalendarDays,
  ListTodo,
  Filter,
  X
} from "lucide-react";
import API from "../api/api";

function Tasks({ searchQuery = "" }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [localSearch, setLocalSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "Medium",
    due_date: ""
  });

  // Convert database date into YYYY-MM-DD
  const getDueDate = (date) => {
    if (!date) return null;
    return String(date).slice(0, 10);
  };

  // Display date without timezone shifting
  const formatDate = (date) => {
    if (!date) return "";

    const dateString = getDueDate(date);
    const [year, month, day] = dateString.split("-");

    return `${day}/${month}/${year}`;
  };

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/tasks");
      setTasks(response.data.tasks || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load tasks.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleAddTask = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) return;

    try {
      await API.post("/tasks", {
        ...formData,
        title: formData.title.trim(),
        due_date: formData.due_date || null,
        status: "Pending"
      });

      setFormData({
        title: "",
        description: "",
        priority: "Medium",
        due_date: ""
      });

      setShowForm(false);
      fetchTasks();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to add task.");
    }
  };

  const handleEdit = async (task) => {
    const newTitle = prompt("Enter task title:", task.title);

    if (newTitle === null || !newTitle.trim()) return;

    try {
      await API.put(`/tasks/${task.id}`, {
        title: newTitle.trim(),
        description: task.description || "",
        priority: task.priority || "Medium",
        status: task.status || "Pending",
        due_date: getDueDate(task.due_date)
      });

      fetchTasks();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update task.");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this task?")) return;

    try {
      await API.delete(`/tasks/${id}`);
      fetchTasks();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete task.");
    }
  };

  const toggleStatus = async (task) => {
    const newStatus =
      task.status === "Completed" ? "Pending" : "Completed";

    try {
      await API.put(`/tasks/${task.id}`, {
        title: task.title,
        description: task.description || "",
        priority: task.priority || "Medium",
        status: newStatus,
        due_date: getDueDate(task.due_date)
      });

      await fetchTasks();
    } catch (err) {
      alert(
        err.response?.data?.message ||
        err.message ||
        "Failed to update status."
      );
    }
  };

  const filteredTasks = tasks.filter((task) => {
    const search = `${searchQuery} ${localSearch}`.toLowerCase();

    const matchesSearch =
      task.title?.toLowerCase().includes(search.trim());

    const matchesStatus =
      statusFilter === "All" || task.status === statusFilter;

    const matchesPriority =
      priorityFilter === "All" || task.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const pendingTasks = tasks.length - completedTasks;

  const priorityStyle = {
    High: "bg-red-500/10 text-red-400 border-red-500/20",
    Medium: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    Low: "bg-green-500/10 text-green-400 border-green-500/20"
  };

  return (
    <div className="space-y-6">

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">My Tasks</h1>
          <p className="text-gray-400 text-sm mt-1">
            Organize and manage all your tasks in one place.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-5 py-3 rounded-xl transition"
        >
          {showForm ? <X size={18} /> : <Plus size={18} />}
          {showForm ? "Close Form" : "Add New Task"}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#15182b] border border-white/5 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-gray-400 text-sm">Total Tasks</p>
            <ListTodo className="text-purple-400" size={22} />
          </div>
          <h2 className="text-3xl font-bold text-white mt-3">
            {tasks.length}
          </h2>
        </div>

        <div className="bg-[#15182b] border border-white/5 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-gray-400 text-sm">Pending Tasks</p>
            <Circle className="text-yellow-400" size={22} />
          </div>
          <h2 className="text-3xl font-bold text-white mt-3">
            {pendingTasks}
          </h2>
        </div>

        <div className="bg-[#15182b] border border-white/5 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-gray-400 text-sm">Completed Tasks</p>
            <CheckCircle2 className="text-green-400" size={22} />
          </div>
          <h2 className="text-3xl font-bold text-white mt-3">
            {completedTasks}
          </h2>
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleAddTask}
          className="bg-[#15182b] border border-white/5 rounded-2xl p-5 space-y-4"
        >
          <h2 className="text-white font-semibold text-lg">Create New Task</h2>

          <input
            type="text"
            placeholder="Task title"
            value={formData.title}
            onChange={(e) =>
              setFormData({ ...formData, title: e.target.value })
            }
            required
            className="w-full bg-[#0b0d19] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-purple-500"
          />

          <textarea
            placeholder="Description (optional)"
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            rows="3"
            className="w-full bg-[#0b0d19] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-purple-500 resize-none"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <select
              value={formData.priority}
              onChange={(e) =>
                setFormData({ ...formData, priority: e.target.value })
              }
              className="bg-[#0b0d19] border border-white/10 rounded-xl px-4 py-3 text-white outline-none"
            >
              <option value="Low">Low Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="High">High Priority</option>
            </select>

            <input
              type="date"
              value={formData.due_date}
              onChange={(e) =>
                setFormData({ ...formData, due_date: e.target.value })
              }
              className="bg-[#0b0d19] border border-white/10 rounded-xl px-4 py-3 text-white outline-none"
            />
          </div>

          <button
            type="submit"
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl transition"
          >
            Save Task
          </button>
        </form>
      )}

      <div className="bg-[#15182b] border border-white/5 rounded-2xl p-4 flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
          />
          <input
            type="text"
            placeholder="Search tasks..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="w-full bg-[#0b0d19] border border-white/10 rounded-xl pl-11 pr-4 py-3 text-white outline-none focus:border-purple-500"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#0b0d19] border border-white/10 rounded-xl px-4 py-3 text-white outline-none"
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-[#0b0d19] border border-white/10 rounded-xl px-4 py-3 text-white outline-none"
          >
            <option value="All">All Priority</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      <div className="bg-[#15182b] border border-white/5 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-5">
          <Filter size={18} className="text-purple-400" />
          <h2 className="text-white font-semibold">All Tasks</h2>
          <span className="text-gray-500 text-sm">
            ({filteredTasks.length})
          </span>
        </div>

        {loading ? (
          <p className="text-gray-400 text-center py-10">
            Loading tasks...
          </p>
        ) : error ? (
          <p className="text-red-400 text-center py-10">{error}</p>
        ) : filteredTasks.length === 0 ? (
          <p className="text-gray-400 text-center py-10">
            No tasks found. Create your first task!
          </p>
        ) : (
          <div className="space-y-3">
            {filteredTasks.map((task) => (
              <div
                key={task.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0b0d19] border border-white/5 rounded-xl p-4"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    onClick={() => toggleStatus(task)}
                    className="mt-1 shrink-0"
                    title="Toggle task status"
                  >
                    {task.status === "Completed" ? (
                      <CheckCircle2 size={21} className="text-green-400" />
                    ) : (
                      <Circle size={21} className="text-gray-500" />
                    )}
                  </button>

                  <div className="min-w-0">
                    <h3
                      className={`font-medium break-words ${
                        task.status === "Completed"
                          ? "text-gray-500 line-through"
                          : "text-white"
                      }`}
                    >
                      {task.title}
                    </h3>

                    {task.description && (
                      <p className="text-gray-500 text-sm mt-1 break-words">
                        {task.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2 mt-3">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full border ${
                          priorityStyle[task.priority] || priorityStyle.Medium
                        }`}
                      >
                        {task.priority || "Medium"}
                      </span>

                      <span className="text-xs text-gray-500">
                        {task.status}
                      </span>

                      {task.due_date && (
                        <span className="flex items-center gap-1 text-xs text-gray-500">
                          <CalendarDays size={13} />
                          {formatDate(task.due_date)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:shrink-0">
                  <button
                    onClick={() => handleEdit(task)}
                    className="p-2 rounded-lg text-gray-400 hover:text-purple-400 hover:bg-purple-500/10 transition"
                    title="Edit task"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    onClick={() => handleDelete(task.id)}
                    className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition"
                    title="Delete task"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Tasks;
