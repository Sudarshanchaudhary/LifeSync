
import { useEffect, useState } from "react";
import {
  Search,
  Bell,
  ChevronDown,
  User,
  Check,
  CheckCheck,
  CalendarDays,
  Target,
  CheckSquare,
  X,
  Inbox
} from "lucide-react";

import API from "../api/api";

function Topbar({
  activePage,
  searchQuery,
  onSearchChange,
  onProfileClick
}) {
  const [notifications, setNotifications] = useState([]);
  const [readIds, setReadIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("readNotifications") || "[]");
    } catch {
      return [];
    }
  });

  const [showNotifications, setShowNotifications] = useState(false);
  const [loadingNotifications, setLoadingNotifications] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoadingNotifications(true);

      const [taskResponse, calendarResponse, goalResponse] =
        await Promise.all([
          API.get("/tasks"),
          API.get("/calendar"),
          API.get("/goals")
        ]);

      const tasks = taskResponse.data.tasks || [];
      const events = calendarResponse.data.events || [];
      const goals = goalResponse.data.goals || [];

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const formatDate = (date) => {
        if (!date) return null;

        const value = String(date).slice(0, 10);
        const parsed = new Date(`${value}T00:00:00`);

        return Number.isNaN(parsed.getTime()) ? null : parsed;
      };

      const generated = [];

      tasks.forEach((task) => {
        if (task.status === "Completed" || !task.due_date) return;

        const dueDate = formatDate(task.due_date);
        if (!dueDate) return;

        if (dueDate <= today) {
          generated.push({
            id: `task-${task.id}`,
            type: "task",
            title: dueDate < today ? "Overdue Task" : "Task Due Today",
            message: task.title,
            date: task.due_date,
            icon: CheckSquare
          });
        }
      });

      events.forEach((event) => {
        const eventDate = formatDate(event.event_date);
        if (!eventDate) return;

        if (
          eventDate.getTime() === today.getTime() ||
          eventDate.getTime() === tomorrow.getTime()
        ) {
          generated.push({
            id: `event-${event.id}`,
            type: "event",
            title:
              eventDate.getTime() === today.getTime()
                ? "Event Today"
                : "Upcoming Event",
            message: event.title,
            date: event.event_date,
            icon: CalendarDays
          });
        }
      });

      goals.forEach((goal) => {
        if (
          goal.status === "Completed" ||
          !goal.target_date
        ) return;

        const targetDate = formatDate(goal.target_date);
        if (!targetDate) return;

        if (targetDate <= today) {
          generated.push({
            id: `goal-${goal.id}`,
            type: "goal",
            title:
              targetDate < today
                ? "Goal Deadline Passed"
                : "Goal Due Today",
            message: goal.title,
            date: goal.target_date,
            icon: Target
          });
        }
      });

      generated.sort((a, b) => {
        return String(a.date).localeCompare(String(b.date));
      });

      setNotifications(generated);
    } catch (error) {
      console.error("Notification loading failed:", error);
    } finally {
      setLoadingNotifications(false);
    }
  };

  const markAsRead = (id) => {
    setReadIds((previous) => {
      const updated = [...new Set([...previous, id])];
      localStorage.setItem("readNotifications", JSON.stringify(updated));
      return updated;
    });
  };

  const markAllAsRead = () => {
    const allIds = notifications.map((item) => item.id);

    setReadIds((previous) => {
      const updated = [...new Set([...previous, ...allIds])];
      localStorage.setItem("readNotifications", JSON.stringify(updated));
      return updated;
    });
  };

  const unreadCount = notifications.filter(
    (item) => !readIds.includes(item.id)
  ).length;

  return (
    <header className="w-full min-h-20 bg-[#111426] border-b border-white/10 px-4 md:px-8 py-4 relative z-30">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col min-w-0 pl-12 md:pl-0">
          <h2 className="text-white text-lg md:text-xl font-bold truncate">
            {activePage}
          </h2>

          <p className="text-gray-500 text-xs">
            Manage your {activePage.toLowerCase()}
          </p>
        </div>

        <div className="flex items-center gap-3 md:gap-6">

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() =>
                setShowNotifications((previous) => !previous)
              }
              className="relative text-gray-400 hover:text-white transition"
              aria-label="Notifications"
            >
              <Bell size={21} />

              {unreadCount > 0 && (
                <span className="absolute -top-2 -right-2 min-w-5 h-5 px-1 bg-red-500 rounded-full text-white text-xs flex items-center justify-center">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-10 w-[min(340px,calc(100vw-32px))] bg-[#15182b] border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50">

                <div className="flex items-center justify-between p-4 border-b border-white/10">
                  <div>
                    <h3 className="text-white font-semibold">
                      Notifications
                    </h3>
                    <p className="text-gray-500 text-xs mt-1">
                      {unreadCount} unread
                    </p>
                  </div>

                  <button
                    onClick={() => setShowNotifications(false)}
                    className="text-gray-400 hover:text-white"
                  >
                    <X size={18} />
                  </button>
                </div>

                {notifications.length > 0 && (
                  <div className="px-4 py-2 border-b border-white/10">
                    <button
                      onClick={markAllAsRead}
                      className="flex items-center gap-2 text-purple-400 hover:text-purple-300 text-xs"
                    >
                      <CheckCheck size={15} />
                      Mark all as read
                    </button>
                  </div>
                )}

                <div className="max-h-80 overflow-y-auto">
                  {loadingNotifications ? (
                    <p className="text-gray-400 text-sm text-center p-6">
                      Loading notifications...
                    </p>
                  ) : notifications.length === 0 ? (
                    <div className="p-7 text-center">
                      <Inbox size={30} className="text-gray-500 mx-auto mb-2" />
                      <p className="text-white text-sm">
                        You're all caught up!
                      </p>
                      <p className="text-gray-500 text-xs mt-1">
                        No reminders right now.
                      </p>
                    </div>
                  ) : (
                    notifications.map((item) => {
                      const Icon = item.icon;
                      const isRead = readIds.includes(item.id);

                      return (
                        <div
                          key={item.id}
                          className={`p-4 border-b border-white/5 flex gap-3 ${
                            isRead ? "opacity-60" : "bg-purple-500/5"
                          }`}
                        >
                          <div className="bg-purple-600/20 p-2 rounded-lg h-fit">
                            <Icon size={18} className="text-purple-400" />
                          </div>

                          <div className="flex-1 min-w-0">
                            <p className="text-white text-sm font-medium">
                              {item.title}
                            </p>

                            <p className="text-gray-400 text-xs mt-1 break-words">
                              {item.message}
                            </p>

                            <p className="text-gray-500 text-xs mt-2">
                              {String(item.date).slice(0, 10)}
                            </p>
                          </div>

                          {!isRead && (
                            <button
                              onClick={() => markAsRead(item.id)}
                              title="Mark as read"
                              className="text-gray-400 hover:text-purple-400 h-fit"
                            >
                              <Check size={17} />
                            </button>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile */}
          <button
            onClick={onProfileClick}
            className="flex items-center gap-2 md:gap-3 cursor-pointer"
          >
            <div className="w-9 h-9 md:w-10 md:h-10 bg-violet-600 rounded-full flex items-center justify-center">
              <User size={20} className="text-white" />
            </div>

            <div className="hidden sm:block text-left">
              <p className="text-white text-sm font-semibold">
                My Profile
              </p>

              <p className="text-gray-500 text-xs">
                Free Account
              </p>
            </div>

            <ChevronDown
              size={18}
              className="hidden sm:block text-gray-400"
            />
          </button>

        </div>
      </div>

      {/* Search */}
      <div className="flex items-center gap-3 bg-[#1a1e33] px-4 py-3 rounded-xl w-full mt-4 md:mt-0 md:absolute md:top-5 md:left-1/2 md:-translate-x-1/2 md:w-80 lg:w-96 md:relative md:top-auto md:left-auto md:translate-x-0 md:ml-auto md:mr-64 md:-mt-12">
        <Search size={20} className="text-gray-400 shrink-0" />

        <input
          type="text"
          placeholder="Search anything..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="bg-transparent outline-none text-white placeholder-gray-500 w-full text-sm min-w-0"
        />
      </div>
    </header>
  );
}

export default Topbar;


