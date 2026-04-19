import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getWalletBalance, topUpWallet, getTransactionHistory } from "../services/wallet-api";
import { Coins, History, ArrowUpRight, ArrowDownRight, CreditCard, Loader2 } from "lucide-react";
import coinSvg from "../assets/coin.svg";

const PACKAGES = [
  { id: "PKG_50", name: "Starter Pack", coins: 50, price: "50,000 VND", bonus: null },
  { id: "PKG_100", name: "Standard Pack", coins: 100, price: "100,000 VND", bonus: null },
  { id: "PKG_200", name: "Pro Pack", coins: 220, price: "200,000 VND", bonus: "+20 Coins" },
  { id: "PKG_500", name: "Premium Pack", coins: 575, price: "500,000 VND", bonus: "+75 Coins" },
];

export const CoinsPage = () => {
  const { data: balanceData, isLoading: loadingBalance } = useQuery({
    queryKey: ["walletBalance"],
    queryFn: getWalletBalance,
  });

  const { data: historyData, isLoading: loadingHistory } = useQuery({
    queryKey: ["transactionHistory"],
    queryFn: getTransactionHistory,
  });

  const [loadingPkg, setLoadingPkg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleTopUp = async (packageId: string) => {
    setLoadingPkg(packageId);
    setError(null);
    try {
      const data = await topUpWallet(packageId);
      if (data && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        setError("Failed to get checkout URL from server.");
      }
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoadingPkg(null);
    }
  };

  const getTransactionIcon = (type: string) => {
    if (type === "top_up") return <ArrowDownRight className="text-green-500" size={20} />;
    if (type === "payment") return <ArrowUpRight className="text-red-500" size={20} />;
    if (type === "withdrawal") return <CreditCard className="text-blue-500" size={20} />;
    return <History className="text-primary-400" size={20} />;
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "success": return "bg-green-100 text-green-700 border-green-200";
      case "pending": return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "failed":
      case "cancelled": return "bg-red-100 text-red-700 border-red-200";
      default: return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-black text-primary-600 mb-2">Coin Management</h1>
        <p className="text-primary-500 font-medium">Manage your balance, purchase coin packages, and view transaction history.</p>
      </div>

      {error && (
        <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3">
          <div className="w-2 h-full bg-red-500 rounded-full"></div>
          <p className="text-red-700 font-medium">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column - Balance & Packages */}
        <div className="lg:col-span-5 space-y-8">
          {/* Balance Card */}
          <div className="bg-gradient-to-br from-primary-600 to-primary-500 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
            {/* Background Decoration */}
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-48 h-48 bg-yellow-400/20 rounded-full blur-2xl"></div>

            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6 opacity-90">
                <Coins size={24} className="text-yellow-400" />
                <h2 className="text-xl font-bold uppercase tracking-wider">Your Balance</h2>
              </div>
              
              <div className="flex items-end gap-4 mb-2">
                <img src={coinSvg} alt="Coins" className="w-16 h-16 drop-shadow-lg" />
                {loadingBalance ? (
                  <div className="h-12 w-32 bg-white/20 rounded-xl animate-pulse"></div>
                ) : (
                  <div className="text-6xl font-black text-yellow-400 drop-shadow-md">
                    {balanceData?.availableBalance || 0}
                  </div>
                )}
              </div>
              <p className="text-primary-200 font-medium ml-20">Available Coins</p>

              {balanceData?.frozenBalance > 0 && (
                <div className="mt-6 inline-flex border border-white/20 bg-white/5 rounded-xl px-4 py-2 backdrop-blur-sm">
                  <span className="text-white/70 text-sm font-medium">Frozen Balance: </span>
                  <span className="text-white font-bold ml-2">{balanceData.frozenBalance} Coins</span>
                </div>
              )}
            </div>
          </div>

          {/* Buy Packages */}
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-primary-100">
            <h2 className="text-xl font-bold text-primary-600 mb-6 flex items-center gap-2">
              Buy Coins
            </h2>
            <div className="space-y-4">
              {PACKAGES.map((pkg) => (
                <div 
                  key={pkg.id}
                  className="flex items-center justify-between p-4 rounded-2xl border-2 border-primary-50 hover:border-yellow-300 hover:bg-yellow-50/50 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                      <img src={coinSvg} className="w-7 h-7" alt="Coin" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-primary-500 text-lg">{pkg.coins} Coins</h3>
                        {pkg.bonus && (
                          <span className="text-xs font-bold text-white bg-red-500 px-2 py-0.5 rounded-full shadow-sm">
                            {pkg.bonus}
                          </span>
                        )}
                      </div>
                      <p className="text-primary-400 font-semibold text-sm">{pkg.price}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleTopUp(pkg.id)}
                    disabled={loadingPkg === pkg.id}
                    className="px-5 py-2.5 bg-primary-50 hover:bg-primary-600 hover:text-white text-primary-600 font-bold rounded-xl transition-all shadow-sm flex items-center gap-2 group-hover:bg-primary-600 group-hover:text-white"
                  >
                    {loadingPkg === pkg.id ? <Loader2 size={18} className="animate-spin" /> : "Buy"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column - Transaction History */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-primary-100 h-full">
            <h2 className="text-xl font-bold text-primary-600 mb-6 flex items-center gap-2">
              <History className="text-primary-500" />
              Transaction History
            </h2>

            {loadingHistory ? (
              <div className="flex flex-col items-center justify-center py-12 text-primary-300">
                <Loader2 size={32} className="animate-spin mb-4 text-primary-400" />
                <p className="font-medium">Loading history...</p>
              </div>
            ) : historyData?.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-20 h-20 bg-primary-50 rounded-full flex items-center justify-center mb-4">
                  <History size={32} className="text-primary-300" />
                </div>
                <h3 className="text-lg font-bold text-primary-600 mb-2">No Transactions Yet</h3>
                <p className="text-primary-400 max-w-sm">Your purchase and usage history will appear here once you make a transaction.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {historyData?.map((tx: any) => (
                  <div key={tx.id} className="flex items-center justify-between p-4 rounded-2xl border border-primary-50 hover:bg-primary-50/50 transition-colors">
                     <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          tx.type === "top_up" ? "bg-green-100" :
                          tx.type === "payment" ? "bg-red-100" : "bg-blue-100"
                        }`}>
                          {getTransactionIcon(tx.type)}
                        </div>
                        <div>
                          <p className="font-bold text-primary-500 capitalize">{tx.type.replace("_", " ")}</p>
                          <p className="text-xs text-primary-400 font-medium">
                            {new Date(tx.createdAt).toLocaleDateString()} at {new Date(tx.createdAt).toLocaleTimeString()}
                          </p>
                        </div>
                     </div>
                     <div className="flex flex-col items-end gap-1">
                        <div className="flex items-center gap-1 font-bold">
                           <span className={tx.type === "top_up" ? "text-green-600" : "text-primary-500"}>
                              {tx.type === "top_up" ? "+" : "-"}{tx.amountCoin}
                           </span>
                           <img src={coinSvg} className="w-4 h-4" alt="coins" />
                        </div>
                        <span className={`text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-md border ${getStatusColor(tx.status)}`}>
                          {tx.status}
                        </span>
                     </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
