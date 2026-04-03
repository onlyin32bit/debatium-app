import { useState } from "react";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import { login, ApiException } from "../services/auth-api";
import { setUser } from "../stores/userStore";

interface LoginFormProps {
  onSuccess: () => void;
  onSwitchToRegister: () => void;
}

export function LoginForm({ onSuccess, onSwitchToRegister }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Email is required");
      return;
    }
    if (!password.trim()) {
      setError("Password is required");
      return;
    }

    setIsLoading(true);
    try {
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
      <div className="mb-8">
        <h2 className="text-3xl font-black text-neutral-600 tracking-tight mb-2">
          Welcome Back
        </h2>
        <p className="text-neutral-400 font-medium">
          Please enter your details to sign in.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Email */}
        <div className="space-y-1.5">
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
              className="w-full pl-11 pr-4 py-3.5 bg-white border border-neutral-100 rounded-2xl text-neutral-600 font-bold outline-none focus:ring-4 focus:ring-neutral-50 focus:border-neutral-300 transition-all placeholder-neutral-200"
              placeholder="name@example.com"
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-1.5">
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
              className="w-full pl-11 pr-12 py-3.5 bg-white border border-neutral-100 rounded-2xl text-neutral-600 font-bold outline-none focus:ring-4 focus:ring-neutral-50 focus:border-neutral-300 transition-all placeholder-neutral-200"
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

        {error && (
          <div className="p-3 bg-red-50 border border-red-100 rounded-xl flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
            <p className="text-red-600 text-xs font-bold">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-primary-600 hover:bg-primary-500 text-white font-bold text-lg py-4 rounded-2xl shadow-xl hover:shadow-2xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <Loader2 size={24} className="animate-spin" />
          ) : (
            <>
              Sign In{" "}
              <ArrowRight
                size={20}
                className="group-hover:translate-x-1 transition-transform"
              />
            </>
          )}
        </button>
      </form>

      <button
        type="button"
        onClick={() => {
          setEmail("alice@test.com");
          setPassword("TestPassword123@");
        }}
        className="w-full mt-4 py-3 border-2 border-dashed border-neutral-200 rounded-2xl text-sm font-bold text-neutral-400 hover:border-neutral-300 hover:text-neutral-500 transition-all flex flex-col items-center gap-0.5"
      >
        <span>Dev: Auto-fill test account</span>
        <span className="text-xs font-mono text-neutral-300">alice@test.com / TestPassword123@</span>
      </button>

      <div className="mt-8 pt-8 border-t border-neutral-100 text-center">
        <p className="text-sm font-medium text-neutral-300">
          Don't have an account?{" "}
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="text-primary-400 hover:text-primary-500 font-black underline decoration-2 underline-offset-4"
          >
            Sign up
          </button>
        </p>
      </div>
    </div>
  );
}
