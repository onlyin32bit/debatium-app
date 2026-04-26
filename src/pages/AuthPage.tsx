import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { LoginForm } from "../forms/LoginForm";
import { RegisterForm } from "../forms/RegisterForm";
import fullLogo from "../assets/logo/full_logo.svg";

export function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<"login" | "register">(
    location.pathname === "/register" ? "register" : "login"
  );

  useEffect(() => {
    setActiveTab(location.pathname === "/register" ? "register" : "login");
  }, [location.pathname]);

  const handleTabChange = (tab: "login" | "register") => {
    setActiveTab(tab);
    navigate(tab === "login" ? "/login" : "/register", { replace: true });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 md:p-8 bg-gradient-to-br from-[#FDF8F9] to-[#FCE7EF] overflow-hidden relative">
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
         <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-[#F6C5D9]/40 rounded-full blur-[100px]" />
         <div className="absolute bottom-1/4 left-1/3 w-96 h-96 bg-white/60 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 w-full max-w-[420px] bg-white rounded-[2rem] shadow-2xl shadow-primary-200/50 p-8 flex flex-col items-center">
        {/* Logo */}
        <div className="mb-8 mt-2">
          <img src={fullLogo} alt="Debatium Logo" className="h-10 object-contain mx-auto" />
        </div>

        {/* Tabs */}
        <div className="w-full flex border-b border-gray-200 mb-8 relative">
          <button
            onClick={() => handleTabChange("login")}
            className={`flex-1 pb-3 text-xs font-bold tracking-wider transition-colors uppercase ${activeTab === 'login' ? 'text-gray-800' : 'text-gray-400 hover:text-gray-600'}`}
          >
            SIGN IN
          </button>
          <button
            onClick={() => handleTabChange("register")}
            className={`flex-1 pb-3 text-xs font-bold tracking-wider transition-colors uppercase ${activeTab === 'register' ? 'text-secondary-600' : 'text-gray-400 hover:text-gray-600'}`}
          >
            REGISTER
          </button>
          
          {/* Active Tab Indicator */}
          <div className="absolute bottom-0 left-0 w-full h-[2px] bg-transparent">
             <motion.div
               layoutId="activeTabIndicator"
               className={`h-[2px] absolute ${activeTab === 'login' ? 'bg-gray-800' : 'bg-[#8C3A7A]'} w-1/2`}
               initial={false}
               animate={{ x: activeTab === 'login' ? 0 : '100%' }}
               transition={{ type: "spring", stiffness: 400, damping: 30 }}
             />
          </div>
        </div>

        {/* Forms Container */}
        <div className="w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: activeTab === 'login' ? -10 : 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: activeTab === 'login' ? 10 : -10 }}
              transition={{ duration: 0.15 }}
            >
              {activeTab === "login" ? (
                <LoginForm onSuccess={() => navigate("/dashboard")} />
              ) : (
                <RegisterForm onSuccess={() => navigate("/setup")} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
