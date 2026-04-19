import { request, handleResponse } from "./api-client";

export const topUpWallet = async (packageId: string): Promise<{ checkoutUrl: string }> => {
  const res = await request("POST", "/wallet/top-up", { packageId });
  return handleResponse(res);
};

export const getWalletBalance = async (): Promise<{ availableBalance: number; frozenBalance: number }> => {
  const res = await request("GET", "/wallet/balance");
  return handleResponse(res);
};

export const getTransactionStatus = async (orderCode: string): Promise<any> => {
  const res = await request("GET", `/wallet/transaction/${orderCode}`);
  return handleResponse(res);
};

export const getTransactionHistory = async (): Promise<any> => {
  const res = await request("GET", "/wallet/history");
  return handleResponse(res);
};
