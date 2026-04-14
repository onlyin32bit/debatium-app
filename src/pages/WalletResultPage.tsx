import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getTransactionStatus } from "../services/wallet-api";

export const WalletResultPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [statusData, setStatusData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const queryParams = new URLSearchParams(location.search);
    const orderCode = queryParams.get("orderCode");

    useEffect(() => {
        if (!orderCode) {
            setError("No order code found in URL.");
            setLoading(false);
            return;
        }

        const fetchStatus = async () => {
            try {
                const data = await getTransactionStatus(orderCode);
                setStatusData(data);
            } catch (err: any) {
                setError(err.message || "Failed to fetch transaction status");
            } finally {
                setLoading(false);
            }
        };

        fetchStatus();
    }, [orderCode]);

    if (loading) return <div style={{ padding: 20 }}>Checking transaction status...</div>;

    const isSuccess = statusData?.payosInfo?.status === "PAID" || statusData?.transaction?.status === "success";

    return (
        <div style={{ padding: "40px 20px", fontFamily: "sans-serif", maxWidth: 600, margin: "0 auto", textAlign: "center" }}>
            <div style={{ 
                padding: "30px", 
                border: "1px solid #ccc", 
                borderRadius: 12,
                backgroundColor: isSuccess ? "#f6ffed" : "#fff1f0",
                borderColor: isSuccess ? "#b7eb8f" : "#ffa39e"
            }}>
                <h1 style={{ color: isSuccess ? "#52c41a" : "#f5222d", marginTop: 0 }}>
                    {isSuccess ? "Payment Successful!" : "Payment Failed / Cancelled"}
                </h1>
                
                <p style={{ fontSize: 18 }}>
                    {isSuccess 
                        ? "Your coins have been added to your balance." 
                        : "Something went wrong or you cancelled the transaction."}
                </p>

                <div style={{ margin: "20px 0", textAlign: "left", display: "inline-block" }}>
                    <p><strong>Order Code:</strong> {orderCode}</p>
                    <p><strong>Amount:</strong> {statusData?.transaction?.amountVnd?.toLocaleString()} VND</p>
                    <p><strong>Coins:</strong> {statusData?.transaction?.amountCoin} Coins</p>
                    <p><strong>Status:</strong> {statusData?.payosInfo?.status || statusData?.transaction?.status}</p>
                </div>

                {error && <p style={{ color: "red" }}>{error}</p>}

                <div style={{ marginTop: "20px" }}>
                    <button 
                        onClick={() => navigate("/wallet")}
                        style={{ 
                            padding: "12px 24px", 
                            fontSize: 16, 
                            cursor: "pointer", 
                            backgroundColor: "#1890ff", 
                            color: "white", 
                            border: "none", 
                            borderRadius: 6 
                        }}
                    >
                        Back to Wallet
                    </button>
                </div>
            </div>
        </div>
    );
};
