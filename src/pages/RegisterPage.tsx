import { useNavigate } from "react-router-dom";
import { Shield } from "lucide-react";
import { RegisterForm } from "../forms/RegisterForm";

export function RegisterPage() {
  const navigate = useNavigate();

  return (
    <div className="h-screen flex items-center justify-center p-4 md:p-8 bg-primary-50 bg-gradient-to-br from-primary-50 via-primary-100 to-secondary-100 overflow-hidden">
      <div className="w-full max-w-5xl bg-white/90 backdrop-blur-2xl border border-white/60 shadow-2xl rounded-[3rem] overflow-hidden flex flex-col md:flex-row max-h-[calc(100vh-4rem)]">

        {/* Left Side */}
        <div className="hidden md:flex w-1/2 bg-primary-600 text-white flex-col justify-between p-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary-400/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary-400/30 rounded-full blur-3xl translate-y-1/3 -translate-x-1/3" />

          <div className="relative z-10">
            <div className="w-14 h-14 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl flex items-center justify-center mb-6">
              <Shield size={32} className="text-white" />
            </div>
            <h1 className="text-4xl font-black tracking-tight mb-4">Debatium.</h1>
            <p className="text-lg text-primary-100 font-medium">
              The modern arena for debate sparring, tracking, and growth.
            </p>
          </div>

          <div className="relative z-10 space-y-6">
            <div className="p-6 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-sm">
              <p className="text-2xl font-bold mb-1">120+</p>
              <p className="text-sm text-primary-100">Active Spar Rooms Today</p>
            </div>
            <div className="p-6 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-sm">
              <p className="text-2xl font-bold mb-1">BP & WSDC</p>
              <p className="text-sm text-primary-100">Supported Formats</p>
            </div>
          </div>
        </div>

        {/* Right Side: Register Form */}
        <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center bg-white/50 overflow-y-auto">
          <RegisterForm
            onSuccess={() => navigate("/dashboard")}
            onSwitchToLogin={() => navigate("/login")}
          />
        </div>
      </div>
    </div>
  );
}
