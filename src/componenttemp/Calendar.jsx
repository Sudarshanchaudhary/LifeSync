
import { useEffect, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
  Pencil,
  Trash2,
  Clock
} from "lucide-react";
import API from "../api/api";

function CalendarView() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date().getDate());
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const monthKey = `${year}-${String(month + 1).padStart(2, "0")}`;

  const selectedDateString =
    `${monthKey}-${String(selectedDate).padStart(2, "0")}`;

  // Keep database date without timezone conversion
  const getEventDate = (date) => {
    if (!date) return "";
    return String(date).slice(0, 10);
  };

  const fetchEvents = async () => {
    try {
      setError("");
      const response = await API.get("/calendar");
      setEvents(response.data.events || []);
    } catch (err) {
      setError("Unable to load calendar events.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const previousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
    setSelectedDate(1);
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
    setSelectedDate(1);
  };

  const addEvent = async () => {
    const title = prompt("Enter event title:");
    if (!title || !title.trim()) return;

    const time = prompt("Enter event time (HH:MM):", "10:00");
    if (!time || !time.trim()) return;

    try {
      setError("");

      await API.post("/calendar", {
        title: title.trim(),
        description: "",
        event_date: selectedDateString,
        start_time: time.trim(),
        end_time: null,
        category: "Personal"
      });

      await fetchEvents();
    } catch (err) {
      setError("Unable to add event. Please try again.");
    }
  };

  const editEvent = async (event) => {
    const newTitle = prompt("Edit event title:", event.title);
    if (!newTitle || !newTitle.trim()) return;

    const newTime = prompt(
      "Edit event time (HH:MM):",
      String(event.start_time || "10:00").slice(0, 5)
    );

    if (!newTime || !newTime.trim()) return;

    try {
      setError("");

      await API.put(`/calendar/${event.id}`, {
        title: newTitle.trim(),
        description: event.description || "",
        event_date: getEventDate(event.event_date),
        start_time: newTime.trim(),
        end_time: event.end_time || null,
        category: event.category || "Personal"
      });

      await fetchEvents();
    } catch (err) {
      setError("Unable to update event. Please try again.");
    }
  };

  const deleteEvent = async (eventId) => {
    if (!window.confirm("Are you sure you want to delete this event?")) {
      return;
    }

    try {
      setError("");
      await API.delete(`/calendar/${eventId}`);
      await fetchEvents();
    } catch (err) {
      setError("Unable to delete event. Please try again.");
    }
  };

  const selectedEvents = events.filter(
    (event) => getEventDate(event.event_date) === selectedDateString
  );

  const today = new Date();

  return (
    <div className="min-w-0 bg-[#111426] border border-white/10 rounded-2xl p-4 sm:p-5 md:p-6 mt-6 md:mt-8">

      <div className="flex justify-between items-center gap-3 mb-5 sm:mb-6">
        <div>
          <h2 className="text-lg font-bold text-white">Calendar</h2>
          <p className="text-gray-500 text-sm mt-1">
            Manage your schedule and events
          </p>
        </div>
        <CalendarDays size={24} className="text-violet-400 shrink-0" />
      </div>

      <div className="flex justify-between items-center gap-3 mb-5 sm:mb-6">
        <h3 className="text-white font-semibold text-sm sm:text-base">
          {currentDate.toLocaleString("default", {
            month: "long",
            year: "numeric"
          })}
        </h3>

        <div className="flex gap-2 shrink-0">
          <button onClick={previousMonth} className="p-2 rounded-lg bg-[#1a1e33] text-white hover:bg-violet-600">
            <ChevronLeft size={18} />
          </button>
          <button onClick={nextMonth} className="p-2 rounded-lg bg-[#1a1e33] text-white hover:bg-violet-600">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {days.map((day) => (
          <div key={day} className="text-center text-gray-500 text-[10px] sm:text-xs py-2">
            {day}
          </div>
        ))}

        {Array.from({ length: firstDay }).map((_, index) => (
          <div key={`empty-${index}`} />
        ))}

        {Array.from({ length: totalDays }).map((_, index) => {
          const date = index + 1;
          const dateString = `${monthKey}-${String(date).padStart(2, "0")}`;

          const isToday =
            date === today.getDate() &&
            month === today.getMonth() &&
            year === today.getFullYear();

          const hasEvent = events.some(
            (event) => getEventDate(event.event_date) === dateString
          );

          const isSelected = selectedDate === date;

          return (
            <button
              key={date}
              onClick={() => setSelectedDate(date)}
              className={`relative h-9 sm:h-10 min-w-0 flex items-center justify-center rounded-lg text-xs sm:text-sm transition ${
                isSelected
                  ? "bg-violet-600 text-white font-bold"
                  : isToday
                    ? "border border-violet-400 text-violet-300"
                    : "text-gray-300 hover:bg-white/10"
              }`}
            >
              {date}
              {hasEvent && (
                <span className="absolute bottom-1 w-1 h-1 rounded-full bg-green-400" />
              )}
            </button>
          );
        })}
      </div>

      <div className="border-t border-white/10 mt-5 sm:mt-6 pt-4 sm:pt-5">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4">
          <div>
            <h3 className="text-white font-semibold text-sm sm:text-base">
              Events - {selectedDate}{" "}
              {currentDate.toLocaleString("default", { month: "short" })}
            </h3>
            <p className="text-gray-500 text-xs mt-1">
              Manage your daily events
            </p>
          </div>

          <button
            onClick={addEvent}
            className="flex items-center justify-center gap-1 bg-violet-600 hover:bg-violet-500 text-white text-sm px-3 py-2.5 rounded-lg w-full sm:w-auto"
          >
            <Plus size={16} />
            Add Event
          </button>
        </div>

        {error && <p className="text-red-400 text-sm mb-3">{error}</p>}

        {loading ? (
          <p className="text-gray-400 text-sm">Loading events...</p>
        ) : (
          <div className="flex flex-col gap-3">
            {selectedEvents.map((event) => (
              <div key={event.id} className="flex justify-between items-center gap-3 min-w-0 bg-[#1a1e33] p-3 sm:p-4 rounded-xl">
                <div className="min-w-0">
                  <p className="text-white text-sm font-medium break-words">
                    {event.title}
                  </p>
                  <p className="flex items-center gap-2 text-gray-500 text-xs mt-2">
                    <Clock size={13} className="shrink-0" />
                    {event.start_time
                      ? String(event.start_time).slice(0, 5)
                      : "No time"}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button onClick={() => editEvent(event)} className="text-blue-400 hover:text-blue-300 p-1">
                    <Pencil size={17} />
                  </button>
                  <button onClick={() => deleteEvent(event.id)} className="text-red-400 hover:text-red-300 p-1">
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))}

            {selectedEvents.length === 0 && (
              <p className="text-gray-500 text-sm text-center py-4">
                No events scheduled for this date.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default CalendarView;



