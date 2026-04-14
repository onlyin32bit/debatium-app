import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getWalletBalance, topUpWallet } from "../services/wallet-api";

const PACKAGES = [
  { id: "PKG_50", name: "50 Coins", price: "50,000 VND" },
  { id: "PKG_100", name: "100 Coins", price: "100,000 VND" },
  { id: "PKG_200", name: "220 Coins", price: "200,000 VND" },
  { id: "PKG_500", name: "575 Coins", price: "500,000 VND" },
];

export const WalletPage = () => {
  const {
    data: balance,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["walletBalance"],
    queryFn: getWalletBalance,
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

  if (isLoading) return <div style={{ padding: 20 }}>Loading...</div>;

  return (
    <div
      style={{
        padding: "20px",
        fontFamily: "sans-serif",
        maxWidth: 600,
        margin: "0 auto",
      }}
    >
      <h1>Wallet Test</h1>

      {error && (
        <div
          style={{
            color: "red",
            border: "1px solid red",
            padding: 10,
            marginBottom: 20,
          }}
        >
          {error}
        </div>
      )}

      <div
        style={{
          marginBottom: "30px",
          padding: "20px",
          border: "1px solid #ccc",
          borderRadius: 8,
        }}
      >
        <h2>My Coins</h2>
        <p style={{ fontSize: 18 }}>
          Available: <strong>{balance?.availableBalance || 0}</strong>
        </p>
        <p style={{ fontSize: 18 }}>
          Frozen: <strong>{balance?.frozenBalance || 0}</strong>
        </p>
        <button
          onClick={() => refetch()}
          style={{ padding: "8px 16px", cursor: "pointer", marginTop: 10 }}
        >
          Refresh Balance
        </button>
      </div>

      <div
        style={{ padding: "20px", border: "1px solid #ccc", borderRadius: 8 }}
      >
        <h2>Buy More Coins</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {PACKAGES.map((pkg) => (
            <div
              key={pkg.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                border: "1px solid #eee",
                padding: "10px",
                borderRadius: 4,
              }}
            >
              <div>
                <h3 style={{ margin: "0 0 5px 0" }}>{pkg.name}</h3>
                <p style={{ margin: 0, color: "#666" }}>{pkg.price}</p>
              </div>
              <button
                onClick={() => handleTopUp(pkg.id)}
                disabled={loadingPkg === pkg.id}
                style={{ padding: "10px 20px", cursor: "pointer" }}
              >
                {loadingPkg === pkg.id ? "Processing..." : "Select"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
