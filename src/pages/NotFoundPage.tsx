import { useNavigate } from "react-router-dom";
import { Home, ArrowLeft } from "lucide-react";

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-primary-50/30 p-6">
      <div className="max-w-md w-full text-center">
        {/* Floating shapes */}
        <div className="relative mb-8">
          <div className="absolute -top-10 left-1/4 w-20 h-20 bg-primary-100/50 rounded-full blur-2xl animate-pulse" />
          <div className="absolute -top-6 right-1/4 w-14 h-14 bg-secondary-100/40 rounded-full blur-xl animate-pulse delay-500" />
          <div className="absolute top-4 left-1/3 w-10 h-10 bg-accent-50/40 rounded-full blur-lg animate-pulse delay-1000" />

          {/* 404 number */}
          <h1 className="relative text-[10rem] font-black leading-none text-primary-100 select-none">
            4
            <span className="inline-block animate-bounce text-primary-200">0</span>
            4
          </h1>
        </div>

        {/* Message */}
        <div className="bg-white/80 backdrop-blur-xl rounded-[2rem] border border-white/60 shadow-xl p-8 mb-6">
          <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <span className="text-3xl">🧭</span>
          </div>
          <h2 className="text-2xl font-black text-primary-600 tracking-tight mb-2">
            Page not found
          </h2>
          <p className="text-primary-400 font-medium text-sm leading-relaxed">
            The page you're looking for doesn't exist or has been moved. Let's get you back on track.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center justify-center gap-2 px-6 py-3.5 bg-white border border-primary-100 text-primary-600 rounded-2xl text-sm font-bold hover:bg-primary-50 transition-all shadow-sm"
          >
            <ArrowLeft size={16} />
            Go Back
          </button>
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center justify-center gap-2 px-6 py-3.5 bg-primary-600 text-white rounded-2xl text-sm font-bold hover:bg-primary-500 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
          >
            <Home size={16} />
            Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
