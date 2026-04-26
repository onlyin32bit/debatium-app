import { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { login, ApiException } from "../services/auth-api";
import { setUser } from "../stores/userStore";

interface LoginFormProps {
  onSuccess: () => void;
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Email and Password are required");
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
    <div className="w-full">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-800 uppercase tracking-widest ml-1">
            EMAIL *
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-sm text-gray-800 outline-none focus:ring-1 focus:ring-primary-400 focus:border-primary-400 transition-all placeholder-gray-400"
            placeholder="architect@rhetoric.com"
          />
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-800 uppercase tracking-widest ml-1">
            PASSWORD *
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-sm text-gray-800 outline-none focus:ring-1 focus:ring-primary-400 focus:border-primary-400 transition-all placeholder-gray-400"
            placeholder="••••••••"
          />
        </div>

        {error && (
          <div className="p-2 bg-red-50 border border-red-100 rounded-lg flex items-center gap-2">
            <p className="text-red-600 text-[10px] font-bold uppercase">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full mt-2 bg-[#8C3A7A] hover:bg-[#7a326a] text-white font-bold text-sm py-3.5 rounded-lg transition-all flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed shadow-md"
        >
          {isLoading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <>
              Sign In{" "}
              <ArrowRight
                size={16}
                className="group-hover:translate-x-1 transition-transform"
              />
            </>
          )}
        </button>
      </form>

      {/* Dev Mode Fill */}
      <button
        type="button"
        onClick={() => {
          setEmail("alice@test.com");
          setPassword("TestPassword123@");
        }}
        className="w-full mt-4 py-2 border border-dashed border-gray-200 rounded-lg text-[10px] uppercase font-bold text-gray-400 hover:border-gray-400 transition-all"
      >
        Auto-fill test account
      </button>

      {/* Social Entry */}
      <div className="mt-8 text-center pt-6 border-t border-gray-100 relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-3">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Social Entry</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button type="button" className="py-2.5 border border-gray-200 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors">
             <img src="https://fonts.gstatic.com/s/i/productlogos/googleg/v6/24px.svg" alt="Google" className="w-4 h-4" />
             <span className="text-[11px] font-bold text-gray-700">Google</span>
          </button>
          <button type="button" className="py-2.5 border border-gray-200 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors">
             <div className="w-4 h-4 bg-gray-800 rounded flex items-center justify-center">
                <span className="text-white text-[8px] font-black">A</span>
             </div>
             <span className="text-[11px] font-bold text-gray-700">Academic</span>
          </button>
        </div>
      </div>
    </div>
  );
}
