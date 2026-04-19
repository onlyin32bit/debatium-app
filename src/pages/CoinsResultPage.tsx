import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getTransactionStatus } from "../services/wallet-api";
import { CheckCircle2, XCircle, ArrowLeft, Loader2, Receipt } from "lucide-react";
import coinSvg from "../assets/coin.svg";

export const CoinsResultPage = () => {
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

    if (loading) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center">
                <Loader2 size={48} className="animate-spin text-primary-500 mb-6 border-4 border-primary-50 rounded-full" />
                <h2 className="text-xl font-bold text-primary-500 animate-pulse">Verifying Transaction...</h2>
                <p className="text-primary-400 mt-2">Please wait while we confirm with the payment gateway.</p>
            </div>
        );
    }

    const isSuccess = statusData?.payosInfo?.status === "PAID" || statusData?.transaction?.status === "success";

    return (
        <div className="max-w-3xl mx-auto px-6 py-16">
            <div className="bg-white rounded-[2rem] p-8 md:p-12 shadow-2xl shadow-primary-600/5 border border-primary-50 relative overflow-hidden text-center">
                
                {/* Decorative Background Glow */}
                <div className={`absolute top-0 left-1/2 -translate-x-1/2 -mt-20 w-64 h-64 rounded-full blur-[80px] opacity-50 pointer-events-none
                    ${isSuccess ? "bg-green-400" : "bg-red-400"}
                `}></div>

                {isSuccess ? (
                    <div className="w-24 h-24 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner ring-8 ring-green-50">
                        <CheckCircle2 size={48} className="stroke-[2.5]" />
                    </div>
                ) : (
                    <div className="w-24 h-24 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner ring-8 ring-red-50">
                        <XCircle size={48} className="stroke-[2.5]" />
                    </div>
                )}

                <h1 className={`text-4xl font-black mb-4 ${isSuccess ? "text-green-600" : "text-red-500"}`}>
                    {isSuccess ? "Payment Successful!" : "Payment Failed"}
                </h1>
                
                <p className="text-lg text-primary-500 mb-10 max-w-md mx-auto">
                    {isSuccess 
                        ? "Your transaction has been processed successfully. Your coins have been added to your wallet." 
                        : "Something went wrong or you cancelled the transaction. No funds have been deducted."}
                </p>

                {error && (
                    <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center justify-center gap-3">
                         <p className="text-red-700 font-medium">{error}</p>
                    </div>
                )}

                {(statusData?.transaction || statusData?.payosInfo) && (
                    <div className="bg-primary-50/50 border border-primary-100 rounded-2xl p-6 md:p-8 text-left max-w-md mx-auto mb-10 relative">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <Receipt size={64} />
                        </div>
                        <h3 className="font-bold text-primary-600 mb-6 flex items-center gap-2">
                            <Receipt size={20} className="text-primary-400" />
                            Transaction Details
                        </h3>
                        <div className="space-y-4 relative z-10">
                            <div className="flex items-center justify-between border-b border-primary-100/50 pb-3">
                                <span className="text-primary-400 font-medium">Order Code</span>
                                <span className="text-primary-600 font-bold font-mono">{orderCode}</span>
                            </div>
                            <div className="flex items-center justify-between border-b border-primary-100/50 pb-3">
                                <span className="text-primary-400 font-medium">Status</span>
                                <span className={`font-bold capitalize px-3 py-1 rounded-lg text-xs tracking-wide ${
                                    isSuccess ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                                }`}>
                                    {statusData?.payosInfo?.status || statusData?.transaction?.status}
                                </span>
                            </div>
                            <div className="flex items-center justify-between border-b border-primary-100/50 pb-3">
                                <span className="text-primary-400 font-medium">Amount</span>
                                <span className="text-primary-600 font-bold">
                                    {statusData?.transaction?.amountVnd?.toLocaleString()} VND
                                </span>
                            </div>
                            {statusData?.transaction?.amountCoin && (
                                <div className="flex items-center justify-between pt-1">
                                    <span className="text-primary-400 font-medium">Coins</span>
                                    <span className="font-bold text-yellow-600 flex items-center gap-1">
                                        <img src={coinSvg} alt="coins" className="w-5 h-5" />
                                        +{statusData.transaction.amountCoin}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <button 
                    onClick={() => navigate("/coins")}
                    className="inline-flex items-center gap-2 px-8 py-4 bg-primary-600 hover:bg-primary-500 text-white font-bold rounded-xl transition-colors shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                >
                    <ArrowLeft size={20} />
                    Back to Coin Dashboard
                </button>
            </div>
        </div>
    );
};
