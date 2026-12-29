
import { useState } from "react";
import { User, Mail, Lock, Eye, EyeOff, ArrowRight, Activity } from "lucide-react";
import API from "../api/api";

function Register({ onSwitchToLogin }) {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleRegister = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (password.length < 8) {
            setError("Password must be at least 8 characters.");
            return;
        }

        setLoading(true);

        try {
            const response = await API.post("/auth/register", {
                name,
                email,
                password
            });

            setSuccess(response.data.message);

            setName("");
            setEmail("");
            setPassword("");

        } catch (err) {
            setError(
                err.response?.data?.message || "Registration failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0b0d19] flex items-center justify-center p-4">

            <div className="w-full max-w-md">

                <div className="text-center mb-8">
                    <div className="w-14 h-14 bg-purple-600/20 border border-purple-500/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <Activity className="text-purple-400" size={30} />
                    </div>

                    <h1 className="text-3xl font-bold text-white">
                        LifeSync
                    </h1>

                    <p className="text-gray-400 mt-2">
                        Create your account and get started.
                    </p>
                </div>

                <div className="bg-[#15182b] border border-gray-800 rounded-2xl p-6 sm:p-8 shadow-xl">

                    <h2 className="text-xl font-semibold text-white mb-6">
                        Create Account
                    </h2>

                    <form onSubmit={handleRegister} className="space-y-5">

                        <div>
                            <label className="text-sm text-gray-300 block mb-2">
                                Full Name
                            </label>

                            <div className="relative">
                                <User className="absolute left-3 top-3.5 text-gray-500" size={18} />

                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Enter your name"
                                    required
                                    className="w-full bg-[#0b0d19] border border-gray-700 rounded-xl py-3 pl-11 pr-4 text-white outline-none focus:border-purple-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-sm text-gray-300 block mb-2">
                                Email Address
                            </label>

                            <div className="relative">
                                <Mail className="absolute left-3 top-3.5 text-gray-500" size={18} />

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Enter your email"
                                    required
                                    className="w-full bg-[#0b0d19] border border-gray-700 rounded-xl py-3 pl-11 pr-4 text-white outline-none focus:border-purple-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-sm text-gray-300 block mb-2">
                                Password
                            </label>

                            <div className="relative">
                                <Lock className="absolute left-3 top-3.5 text-gray-500" size={18} />

                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Minimum 8 characters"
                                    required
                                    className="w-full bg-[#0b0d19] border border-gray-700 rounded-xl py-3 pl-11 pr-12 text-white outline-none focus:border-purple-500"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-3 text-gray-400 hover:text-white"
                                >
                                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <p className="text-red-400 text-sm">{error}</p>
                        )}

                        {success && (
                            <p className="text-green-400 text-sm">{success}</p>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition"
                        >
                            {loading ? "Creating Account..." : "Create Account"}
                            {!loading && <ArrowRight size={18} />}
                        </button>

                    </form>

                    <p className="text-center text-gray-400 text-sm mt-6">
                        Already have an account?{" "}
                        <button
                            onClick={onSwitchToLogin}
                            className="text-purple-400 hover:text-purple-300 font-semibold"
                        >
                            Login
                        </button>
                    </p>

                </div>
            </div>
        </div>
    );
}

export default Register;
