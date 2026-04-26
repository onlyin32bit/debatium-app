import { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { register, login, ApiException } from "../services/auth-api";
import { setUser } from "../stores/userStore";

interface RegisterFormProps {
  onSuccess: () => void;
}

export function RegisterForm({ onSuccess }: RegisterFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeEthics, setAgreeEthics] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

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
    if (!agreeEthics) {
      setError("You must agree to the Ethics Code");
      return;
    }

    setIsLoading(true);
    try {
      // In a real app we might ask for fullName and username here, but the mockup only shows Email, Password, Confirm Password
      // We will generate temporary fullName and username, the user will complete them in Setup step 1.
      const tempUsername = "user_" + Math.random().toString(36).substring(2, 9);
      await register({ fullName: "New User", username: tempUsername, email, password });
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
            className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-sm text-gray-800 outline-none focus:ring-1 focus:ring-[#8C3A7A] focus:border-[#8C3A7A] transition-all placeholder-gray-400"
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
            className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-sm text-gray-800 outline-none focus:ring-1 focus:ring-[#8C3A7A] focus:border-[#8C3A7A] transition-all placeholder-gray-400"
            placeholder="••••••••"
          />
        </div>

        {/* Confirm Password */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-800 uppercase tracking-widest ml-1">
            CONFIRM PASSWORD *
          </label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-sm text-gray-800 outline-none focus:ring-1 focus:ring-[#8C3A7A] focus:border-[#8C3A7A] transition-all placeholder-gray-400"
            placeholder="••••••••"
          />
        </div>

        {/* Ethics Checkbox */}
        <div className="flex items-start gap-3 mt-4 mb-2">
           <input 
             type="checkbox" 
             checked={agreeEthics}
             onChange={(e) => setAgreeEthics(e.target.checked)}
             className="mt-1 shrink-0 text-[#8C3A7A] focus:ring-[#8C3A7A] border-gray-300 rounded"
           />
           <label className="text-[10px] leading-relaxed text-gray-500 font-medium">
             I agree to the <span className="text-[#8C3A7A] font-bold">Ethics Code</span> and acknowledge that my arguments will be judged on merit.
           </label>
        </div>

        {error && (
          <div className="p-2 bg-red-50 border border-red-100 rounded-lg flex items-center gap-2">
            <p className="text-red-600 text-[10px] font-bold uppercase">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full mt-2 bg-[#8C3A7A] hover:bg-[#7a326a] text-white font-bold text-sm py-3.5 rounded-lg shadow-md transition-all flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <>
              Create Account{" "}
              <ArrowRight
                size={16}
                className="group-hover:translate-x-1 transition-transform"
              />
            </>
          )}
        </button>
      </form>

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
