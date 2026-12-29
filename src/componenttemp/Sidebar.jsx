
import { useState } from "react";
import {
  LayoutDashboard,
  CheckSquare,
  Wallet,
  Target,
  CalendarDays,
  Repeat,
  Settings,
  LogOut,
  Zap,
  Menu,
  X,
  StickyNote,
  CreditCard
} from "lucide-react";

function Sidebar({ activePage, onNavigate, onLogout }) {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "My Tasks", icon: CheckSquare },
    { name: "Expenses", icon: Wallet },
    { name: "Habits", icon: Repeat },
    { name: "Goals", icon: Target },
    { name: "Calendar", icon: CalendarDays },
    { name: "Subscriptions", icon: CreditCard },
    { name: "Quick Notes", icon: StickyNote },
  ];

  const handleNavigate = (page) => {
    onNavigate(page);
    setIsOpen(false);
  };

  const handleLogout = () => {
    setIsOpen(false);
    onLogout();
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="md:hidden fixed top-4 left-4 z-50 bg-violet-600 p-2 rounded-lg text-white shadow-lg"
      >
        <Menu size={22} />
      </button>

      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="md:hidden fixed inset-0 bg-black/60 z-40"
        />
      )}

      <aside
        className={`
          w-64 min-h-screen bg-[#111426] border-r border-white/10
          p-5 flex flex-col z-50
          fixed inset-y-0 left-0
          transform transition-transform duration-300
          md:sticky md:top-0 md:translate-x-0
          md:flex
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-3">
            <div className="bg-violet-600 p-2 rounded-xl">
              <Zap size={24} className="text-white" />
            </div>

            <h1 className="text-2xl font-bold text-white">
              Life<span className="text-violet-400">Sync</span>
            </h1>
          </div>

          <button
            onClick={() => setIsOpen(false)}
            className="md:hidden text-gray-400 hover:text-white"
          >
            <X size={22} />
          </button>
        </div>

        <p className="text-gray-500 text-xs font-semibold mb-4">
          MENU
        </p>

        <nav className="flex flex-col gap-2">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                onClick={() => handleNavigate(item.name)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition ${
                  activePage === item.name
                    ? "bg-violet-600 text-white"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={20} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto">
          <button
            onClick={() => handleNavigate("Settings")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm ${
              activePage === "Settings"
                ? "bg-violet-600 text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <Settings size={20} />
            Settings
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-red-400"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;




