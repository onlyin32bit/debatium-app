import { useState } from "react";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { register, login, ApiException } from "../services/auth-api";
import { setUser } from "../stores/userStore";

interface RegisterFormProps {
  onSuccess: () => void;
  onSwitchToLogin: () => void;
}

export function RegisterForm({
  onSuccess,
  onSwitchToLogin,
}: RegisterFormProps) {
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!fullName.trim()) {
      setError("Full name is required");
      return;
    }
    if (!username.trim()) {
      setError("Username is required");
      return;
    }
    if (!email.trim()) {
      setError("Email is required");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setIsLoading(true);
    try {
      await register({ fullName, username, email, password });
      const result = await login({ email, password });
      setUser(result.user);
      onSuccess();
    } catch (err) {
      if (err instanceof ApiException) {
        setError(err.message);
      } else {
        setError("Cannot connect to server. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto w-full">
      <div className="mb-4">
        <h2 className="text-2xl font-black text-neutral-600 tracking-tight mb-2">
          Create Account
        </h2>
        <p className="text-neutral-400 font-medium">
          Join the community and start sparring.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Full Name */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-neutral-300 uppercase tracking-widest ml-1">
            Full Name
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <User
                size={18}
                className="text-neutral-300 group-focus-within:text-neutral-600 transition-colors"
              />
            </div>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-white border border-neutral-100 rounded-2xl text-neutral-600 font-bold outline-none focus:ring-4 focus:ring-neutral-50 focus:border-neutral-300 transition-all placeholder-neutral-200"
              placeholder="Nguyen Van A"
            />
          </div>
        </div>

        {/* Username */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-neutral-300 uppercase tracking-widest ml-1">
            Username
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <User
                size={18}
                className="text-neutral-300 group-focus-within:text-neutral-600 transition-colors"
              />
            </div>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-white border border-neutral-100 rounded-2xl text-neutral-600 font-bold outline-none focus:ring-4 focus:ring-neutral-50 focus:border-neutral-300 transition-all placeholder-neutral-200"
              placeholder="unique_user_123"
            />
          </div>
        </div>

        {/* Email */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-neutral-300 uppercase tracking-widest ml-1">
            Email
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Mail
                size={18}
                className="text-neutral-300 group-focus-within:text-neutral-600 transition-colors"
              />
            </div>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-white border border-neutral-100 rounded-2xl text-neutral-600 font-bold outline-none focus:ring-4 focus:ring-neutral-50 focus:border-neutral-300 transition-all placeholder-neutral-200"
              placeholder="name@example.com"
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-neutral-300 uppercase tracking-widest ml-1">
            Password
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Lock
                size={18}
                className="text-neutral-300 group-focus-within:text-neutral-600 transition-colors"
              />
            </div>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-11 pr-12 py-2.5 bg-white border border-neutral-100 rounded-2xl text-neutral-600 font-bold outline-none focus:ring-4 focus:ring-neutral-50 focus:border-neutral-300 transition-all placeholder-neutral-200"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-4 flex items-center text-neutral-300 hover:text-neutral-400 transition-colors"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Confirm Password */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-neutral-300 uppercase tracking-widest ml-1">
            Confirm Password
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Lock
                size={18}
                className="text-neutral-300 group-focus-within:text-neutral-600 transition-colors"
              />
            </div>
            <input
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full pl-11 pr-12 py-2.5 bg-white border border-neutral-100 rounded-2xl text-neutral-600 font-bold outline-none focus:ring-4 focus:ring-neutral-50 focus:border-neutral-300 transition-all placeholder-neutral-200"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute inset-y-0 right-0 pr-4 flex items-center text-neutral-300 hover:text-neutral-400 transition-colors"
            >
              {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-100 rounded-xl flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
            <p className="text-red-600 text-xs font-bold">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-primary-600 hover:bg-primary-500 text-white font-bold text-base py-3 rounded-2xl shadow-xl hover:shadow-2xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <Loader2 size={24} className="animate-spin" />
          ) : (
            <>
              Create Account{" "}
              <ArrowRight
                size={20}
                className="group-hover:translate-x-1 transition-transform"
              />
            </>
          )}
        </button>
      </form>

      <div className="mt-5 pt-5 border-t border-neutral-100 text-center">
        <p className="text-sm font-medium text-neutral-300">
          Already have an account?{" "}
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="text-primary-400 hover:text-primary-500 font-black underline decoration-2 underline-offset-4"
          >
            Log in
          </button>
        </p>
      </div>
    </div>
  );
}
