
import { useState, useEffect, lazy, Suspense } from "react";

import API from "./api/api";
import Login from "./componenttemp/Login.jsx";
import Register from "./componenttemp/Register.jsx";

import Sidebar from "./componenttemp/Sidebar.jsx";
import Topbar from "./componenttemp/Topbar.jsx";

const StatsCards = lazy(() => import("./componenttemp/StatsCards.jsx"));
const RecentTasks = lazy(() => import("./componenttemp/RecentTasks.jsx"));
const Tasks = lazy(() => import("./componenttemp/Tasks.jsx"));
const WeeklyChart = lazy(() => import("./componenttemp/WeeklyChart.jsx"));
const ExpenseOverview = lazy(() => import("./componenttemp/ExpenseOverview.jsx"));
const Expenses = lazy(() => import("./componenttemp/Expenses.jsx"));
const HabitTracker = lazy(() => import("./componenttemp/HabitTracker.jsx"));
const GoalTracker = lazy(() => import("./componenttemp/GoalTracker.jsx"));
const Calendar = lazy(() => import("./componenttemp/Calendar.jsx"));
const SubscriptionManager = lazy(() => import("./componenttemp/SubscriptionManager.jsx"));
const QuickNotes = lazy(() => import("./componenttemp/QuickNotes.jsx"));
const DashboardAnalytics = lazy(() => import("./componenttemp/DashboardAnalytics.jsx"));
const ProfileSettings = lazy(() => import("./componenttemp/ProfileSettings.jsx"));

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authPage, setAuthPage] = useState("login");

  const [activePage, setActivePage] = useState("Dashboard");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const checkLogin = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await API.get("/auth/profile");
        setUser(response.data.user);
      } catch (error) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      } finally {
        setLoading(false);
      }
    };

    checkLogin();
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    setActivePage("Dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    setAuthPage("login");
    setActivePage("Dashboard");
    setSearchQuery("");
  };

  const handleNavigation = (page) => {
    setActivePage(page);
    setSearchQuery("");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0d19] flex items-center justify-center">
        <p className="text-purple-400 text-lg">
          Loading LifeSync...
        </p>
      </div>
    );
  }

  if (!user) {
    if (authPage === "register") {
      return (
        <Register
          onSwitchToLogin={() => setAuthPage("login")}
        />
      );
    }

    return (
      <Login
        onLogin={handleLogin}
        onSwitchToRegister={() => setAuthPage("register")}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0d19] flex">

      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigation}
        onLogout={handleLogout}
      />

      <div className="flex-1 min-w-0">

        <Topbar
          activePage={activePage}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onProfileClick={() => handleNavigation("Settings")}
        />

        <main className="p-4 sm:p-6 lg:p-8">

          <Suspense
            fallback={
              <div className="flex items-center justify-center py-12">
                <p className="text-purple-400">
                  Loading page...
                </p>
              </div>
            }
          >

            {activePage === "Dashboard" && (
              <>
                <h1 className="text-2xl sm:text-3xl font-bold text-white">
                  Welcome to LifeSync, {user.name}
                </h1>

                <p className="text-gray-400 mt-2">
                  Manage your life, all in one place.
                </p>

                <StatsCards />
                <RecentTasks searchQuery={searchQuery} />
                <WeeklyChart />
                <ExpenseOverview searchQuery={searchQuery} />
                <HabitTracker searchQuery={searchQuery} />
                <GoalTracker searchQuery={searchQuery} />
                <Calendar />
                <SubscriptionManager />
                <QuickNotes searchQuery={searchQuery} />
                <DashboardAnalytics />
                <ProfileSettings />
              </>
            )}

            {activePage === "My Tasks" && (
              <Tasks searchQuery={searchQuery} />
            )}

            {activePage === "Expenses" && (
              <Expenses searchQuery={searchQuery} />
            )}

            {activePage === "Habits" && (
              <>
                <h1 className="text-2xl font-bold text-white mb-6">
                  Habits
                </h1>
                <HabitTracker searchQuery={searchQuery} />
              </>
            )}

            {activePage === "Goals" && (
              <>
                <h1 className="text-2xl font-bold text-white mb-6">
                  Goals
                </h1>
                <GoalTracker searchQuery={searchQuery} />
              </>
            )}

            {activePage === "Calendar" && (
              <>
                <h1 className="text-2xl font-bold text-white mb-6">
                  Calendar
                </h1>
                <Calendar />
              </>
            )}

            {activePage === "Subscriptions" && (
              <>
                <h1 className="text-2xl font-bold text-white mb-6">
                  Subscriptions
                </h1>
                <SubscriptionManager />
              </>
            )}

            {activePage === "Quick Notes" && (
              <>
                <h1 className="text-2xl font-bold text-white mb-6">
                  Quick Notes
                </h1>
                <QuickNotes searchQuery={searchQuery} />
              </>
            )}

            {activePage === "Settings" && (
              <>
                <h1 className="text-2xl font-bold text-white mb-6">
                  Settings
                </h1>
                <ProfileSettings />
              </>
            )}

          </Suspense>

        </main>
      </div>
    </div>
  );
}

export default App;







