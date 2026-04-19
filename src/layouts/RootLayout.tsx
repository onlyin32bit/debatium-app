import { useState, useRef, useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { Search, Calendar, Plus, User, LogOut } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { NotificationBell } from "../components/NotificationBell";
import { AVATAR_PRESETS, avatarUrlFromApi } from "../utils/apiMappers";
import { logout } from "../services/auth-api";
import { clearUser } from "../stores/userStore";
import { useUser } from "../hooks/useUser";
import { CreateSparModal } from "../components/CreateSparModal";
import logo from "../assets/logo/logo.png";
import coinSvg from "../assets/coin.svg";
import { getWalletBalance } from "../services/wallet-api";

export function RootLayout() {
  const navigate = useNavigate();
  const user = useUser();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showCreateSpar, setShowCreateSpar] = useState(false);
  const [showCoinDropdown, setShowCoinDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const coinDropdownRef = useRef<HTMLDivElement>(null);
  const avatarSrc = user ? (avatarUrlFromApi(user.avatarURL) || AVATAR_PRESETS[0]) : AVATAR_PRESETS[0];

  const { data: balanceData } = useQuery({
    queryKey: ["walletBalance"],
    queryFn: getWalletBalance,
    refetchInterval: 30000,
  });
  const coins = balanceData?.availableBalance || 0;

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
      if (
        coinDropdownRef.current &&
        !coinDropdownRef.current.contains(e.target as Node)
      ) {
        setShowCoinDropdown(false);
      }
    };
    if (showDropdown || showCoinDropdown) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [showDropdown, showCoinDropdown]);

  const queryClient = useQueryClient();

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      /* ignore */
    }
    queryClient.removeQueries({ queryKey: ["notifications"] });
    clearUser();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-primary-50/30 font-sans text-primary-600">
      {/* Navbar */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-primary-100/50 px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Logo + Search */}
          <div className="flex items-center gap-4 flex-1">
            <button
              onClick={() => navigate("/dashboard")}
              className="flex items-center gap-2 shrink-0"
            >
              <img
                className="h-12 cursor-pointer hover:opacity-80 transition-opacity object-contain"
                src={logo}
              ></img>
            </button>

            <div className="flex-1 max-w-lg hidden md:block">
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-primary-300"
                />
                <input
                  type="text"
                  placeholder="Search tournaments, motions..."
                  className="w-full pl-11 pr-4 py-2.5 bg-primary-50 border border-transparent rounded-xl text-sm text-primary-600 placeholder-primary-300 outline-none focus:border-primary-200 focus:ring-2 focus:ring-primary-100 transition-all"
                />
              </div>
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/calendar")}
              className="hidden sm:flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-primary-400 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-colors"
            >
              <Calendar size={16} />
              <span>Calendar</span>
            </button>

            <button
              onClick={() => setShowCreateSpar(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white text-sm font-bold rounded-xl hover:bg-primary-500 transition-colors shadow-md"
            >
              <Plus size={16} />
              <span>Create</span>
            </button>

            {/* Coin Dropdown */}
            <div className="relative" ref={coinDropdownRef}>
              <button
                onClick={() => setShowCoinDropdown(!showCoinDropdown)}
                className="flex items-center gap-2 px-3 py-2 bg-yellow-50 hover:bg-yellow-100 border border-yellow-200 rounded-xl transition-colors shadow-sm"
              >
                <img src={coinSvg} alt="Coins" className="w-5 h-5" />
                <span className="font-bold text-yellow-600 text-sm">{coins}</span>
              </button>

              {showCoinDropdown && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-primary-50 py-4 z-50">
                  <div className="flex flex-col items-center px-5 mb-4">
                    <img src={coinSvg} alt="Coins" className="w-12 h-12 mb-2 drop-shadow-md" />
                    <p className="text-sm font-semibold text-primary-400">Total Balance</p>
                    <p className="text-2xl font-black text-yellow-500">{coins}</p>
                  </div>
                  <div className="px-5">
                    <button
                      onClick={() => {
                        setShowCoinDropdown(false);
                        navigate("/coins");
                      }}
                      className="w-full flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-white text-sm font-bold rounded-xl transition-all shadow-md shadow-yellow-200"
                    >
                      <span>Buy More Coins</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <NotificationBell />

            {/* Avatar + Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="w-9 h-9 rounded-full overflow-hidden border-2 border-primary-100 hover:border-primary-300 transition-colors"
              >
                <img
                  src={avatarSrc}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              </button>

              {showDropdown && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-primary-50 py-2 z-50">
                  {/* User Info */}
                  <div className="px-5 py-4 border-b border-primary-50">
                    <p className="font-bold text-primary-600 text-sm">{user?.fullName || "User"}</p>
                    <p className="text-xs text-primary-300">{user?.email || ""}</p>
                  </div>

                  {/* Profile Settings */}
                  <button
                    onClick={() => {
                      setShowDropdown(false);
                      navigate("/setup");
                    }}
                    className="w-full flex items-center gap-3 px-5 py-3 text-sm font-semibold text-primary-600 hover:bg-primary-50 transition-colors"
                  >
                    <User size={18} className="text-primary-400" />
                    Profile Settings
                  </button>

                  {/* Logout */}
                  <button
                    onClick={() => {
                      setShowDropdown(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center gap-3 px-5 py-3 text-sm font-semibold text-primary-300 hover:bg-primary-50 transition-colors"
                  >
                    <LogOut size={18} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Page Content */}
      <main>
        <Outlet />
      </main>

      {/* Create Spar Modal */}
      {showCreateSpar && (
        <CreateSparModal
          onClose={() => setShowCreateSpar(false)}
          onCreated={() => { setShowCreateSpar(false); navigate("/dashboard"); }}
          userName={user?.fullName || "User"}
        />
      )}
    </div>
  );
}
