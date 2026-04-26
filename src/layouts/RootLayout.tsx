import { useState, useRef, useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { Search, Calendar, User, LogOut } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { NotificationBell } from "../components/NotificationBell";
import { AVATAR_PRESETS, avatarUrlFromApi } from "../utils/apiMappers";
import { logout } from "../services/auth-api";
import { clearUser } from "../stores/userStore";
import { useUser } from "../hooks/useUser";
import fullLogo from "../assets/logo/full_logo.svg";
import coinSvg from "../assets/coin.svg";
import { getWalletBalance } from "../services/wallet-api";

export function RootLayout() {
  const navigate = useNavigate();
  const user = useUser();
  const [showDropdown, setShowDropdown] = useState(false);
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
      <nav className="sticky top-0 z-40 bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Logo + Search */}
          <div className="flex items-center gap-6 flex-1">
            <button
              onClick={() => navigate("/dashboard")}
              className="flex items-center gap-2 shrink-0"
            >
              <img
                className="h-7 cursor-pointer hover:opacity-80 transition-opacity object-contain"
                src={fullLogo}
                alt="Debatium"
              />
            </button>

            <div className="flex-1 max-w-md hidden md:block">
              <div className="relative group">
                <Search
                  size={14}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#8C3A7A] transition-colors"
                />
                <input
                  type="text"
                  placeholder="Search tournaments, motions..."
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-transparent rounded-lg text-xs text-gray-800 placeholder-gray-400 outline-none focus:bg-white focus:border-gray-200 transition-all"
                />
              </div>
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/calendar")}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-bold text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors"
            >
              <Calendar size={14} />
              <span>Calendar</span>
            </button>

            {/* Coin Dropdown Logic (Simplified UI) */}
            <div className="relative" ref={coinDropdownRef}>
              <button
                onClick={() => setShowCoinDropdown(!showCoinDropdown)}
                className="flex items-center gap-2 px-3 py-1.5 bg-yellow-50 border border-yellow-100 rounded-lg text-xs font-bold text-yellow-600 hover:bg-yellow-100 transition-colors shadow-sm"
              >
                <img src={coinSvg} alt="Coins" className="w-4 h-4" />
                <span>{coins} coins</span>
              </button>

              {showCoinDropdown && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-2xl border border-gray-100 py-4 z-50">
                  <div className="flex flex-col items-center px-5 mb-4">
                    <img src={coinSvg} alt="Coins" className="w-12 h-12 mb-2 drop-shadow-md" />
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Balance</p>
                    <p className="text-2xl font-black text-yellow-500">{coins}</p>
                  </div>
                  <div className="px-5">
                    <button
                      onClick={() => {
                        setShowCoinDropdown(false);
                        navigate("/coins");
                      }}
                      className="w-full py-2.5 bg-yellow-400 hover:bg-yellow-500 text-white text-xs font-bold rounded-lg transition-all shadow-md"
                    >
                      Buy More Coins
                    </button>
                  </div>
                </div>
              )}
            </div>

            <NotificationBell />

            {/* Avatar + Dropdown */}
            <div className="relative pl-2 border-l border-gray-100" ref={dropdownRef}>
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-2"
              >
                <div className="w-8 h-8 rounded-full overflow-hidden border border-gray-200 hover:border-[#8C3A7A] transition-colors">
                  <img
                    src={avatarSrc}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="hidden lg:block text-xs font-bold text-gray-800">{user?.fullName || "User"}</span>
              </button>

              {showDropdown && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-2xl border border-gray-100 py-2 z-50">
                  <div className="px-5 py-3 border-b border-gray-50">
                    <p className="font-bold text-gray-800 text-xs">{user?.fullName || "User"}</p>
                    <p className="text-[10px] text-gray-400 truncate">{user?.email || ""}</p>
                  </div>

                  <button
                    onClick={() => {
                      setShowDropdown(false);
                      navigate("/setup");
                    }}
                    className="w-full flex items-center gap-3 px-5 py-2.5 text-xs font-bold text-gray-600 hover:bg-gray-50 transition-colors"
                  >
                    <User size={14} className="text-gray-400" />
                    Profile Settings
                  </button>

                  <button
                    onClick={() => {
                      setShowDropdown(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center gap-3 px-5 py-2.5 text-xs font-bold text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={14} />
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
    </div>
  );
}
