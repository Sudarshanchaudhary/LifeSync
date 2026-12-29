
import { useEffect, useState } from "react";
import {
  User,
  Bell,
  Palette,
  Save,
  Mail,
  Smartphone
} from "lucide-react";
import API from "../api/api";

function ProfileSettings() {
  const [user, setUser] = useState({
    name: "Your Profile",
    email: ""
  });

  const [settings, setSettings] = useState({
    phone: null,
    profile_image: null,
    email_notifications: 1,
    push_notifications: 1,
    theme: "Dark"
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError("");

      const savedUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

      setUser({
        name: savedUser.name || "Your Profile",
        email: savedUser.email || ""
      });

      const response = await API.get("/user-settings");

      setSettings(response.data.settings);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load settings."
      );
    } finally {
      setLoading(false);
    }
  };

  const updateSetting = (field, value) => {
    setSettings((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const saveChanges = async () => {
    try {
      setSaving(true);
      setMessage("");
      setError("");

      await API.put("/user-settings", {
        phone: settings.phone,
        profile_image: settings.profile_image,
        email_notifications: settings.email_notifications,
        push_notifications: settings.push_notifications,
        theme: settings.theme
      });

      setMessage("Settings saved successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save settings."
      );
    } finally {
      setSaving(false);
    }
  };

  const Toggle = ({ checked, onChange }) => (
    <button
      type="button"
      onClick={() => onChange(checked ? 0 : 1)}
      aria-pressed={Boolean(checked)}
      className={`w-12 h-6 rounded-full p-1 transition-colors shrink-0 ${
        checked ? "bg-purple-600" : "bg-gray-600"
      }`}
    >
      <div
        className={`w-4 h-4 bg-white rounded-full transition-transform ${
          checked ? "translate-x-6" : "translate-x-0"
        }`}
      />
    </button>
  );

  if (loading) {
    return (
      <div className="mt-6 bg-[#15182b] p-6 rounded-2xl text-gray-300">
        Loading settings...
      </div>
    );
  }

  return (
    <div className="min-w-0 mt-6 md:mt-8 bg-[#15182b] p-4 sm:p-5 md:p-6 rounded-2xl border border-gray-800">

      <h2 className="text-lg sm:text-xl font-bold text-white mb-6">
        Profile & Settings
      </h2>

      <div className="flex items-center gap-4 mb-7">
        <div className="bg-purple-600 p-4 rounded-full shrink-0">
          <User size={28} className="text-white" />
        </div>

        <div className="min-w-0">
          <h3 className="text-white font-semibold">
            {user.name}
          </h3>
          <p className="text-gray-400 text-sm break-all">
            {user.email || "No email available"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        <div>
          <label className="text-gray-400 text-sm">
            Full Name
          </label>
          <input
            type="text"
            value={user.name}
            readOnly
            className="w-full mt-2 p-3 rounded-lg bg-[#0b0d19] text-gray-400 border border-gray-700 outline-none"
          />
        </div>

        <div>
          <label className="text-gray-400 text-sm">
            Email Address
          </label>
          <input
            type="email"
            value={user.email}
            readOnly
            className="w-full mt-2 p-3 rounded-lg bg-[#0b0d19] text-gray-400 border border-gray-700 outline-none"
          />
        </div>

      </div>

      <div className="mt-8 space-y-6">

        <div className="flex justify-between items-center gap-3">
          <div className="flex items-center gap-3 text-gray-300">
            <Mail size={20} />
            <div>
              <p>Email Notifications</p>
              <p className="text-gray-500 text-xs">
                Receive email notifications
              </p>
            </div>
          </div>

          <Toggle
            checked={settings.email_notifications}
            onChange={(value) =>
              updateSetting("email_notifications", value)
            }
          />
        </div>

        <div className="flex justify-between items-center gap-3">
          <div className="flex items-center gap-3 text-gray-300">
            <Smartphone size={20} />
            <div>
              <p>Push Notifications</p>
              <p className="text-gray-500 text-xs">
                Enable push notification preference
              </p>
            </div>
          </div>

          <Toggle
            checked={settings.push_notifications}
            onChange={(value) =>
              updateSetting("push_notifications", value)
            }
          />
        </div>

        <div className="flex justify-between items-center gap-3">
          <div className="flex items-center gap-3 text-gray-300">
            <Palette size={20} />
            <div>
              <p>Dark Appearance</p>
              <p className="text-gray-500 text-xs">
                Select your preferred appearance
              </p>
            </div>
          </div>

          <Toggle
            checked={settings.theme === "Dark"}
            onChange={(value) =>
              updateSetting("theme", value ? "Dark" : "Light")
            }
          />
        </div>

      </div>

      <button
        onClick={saveChanges}
        disabled={saving}
        className="mt-8 w-full sm:w-auto flex justify-center items-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white px-5 py-3 rounded-lg transition"
      >
        <Save size={18} />
        {saving ? "Saving..." : "Save Changes"}
      </button>

      {message && (
        <p className="text-green-400 text-sm mt-4">
          {message}
        </p>
      )}

      {error && (
        <p className="text-red-400 text-sm mt-4">
          {error}
        </p>
      )}

    </div>
  );
}

export default ProfileSettings;
