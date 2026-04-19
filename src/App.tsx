import { lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { LazyLoader } from "./components/LazyLoader";
import { ProtectedLayout } from "./layouts/ProtectedLayout";
import { RootLayout } from "./layouts/RootLayout";
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      retry: 1,
    },
  },
});

const LoginPage = lazy(() => import("./pages/LoginPage").then(m => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import("./pages/RegisterPage").then(m => ({ default: m.RegisterPage })));
const SetupPage = lazy(() => import("./pages/SetupPage").then(m => ({ default: m.SetupPage })));
const DashboardPage = lazy(() => import("./pages/DashboardPage").then(m => ({ default: m.DashboardPage })));
const NotificationsPage = lazy(() => import("./pages/NotificationsPage").then(m => ({ default: m.NotificationsPage })));
const EvaluationPage = lazy(() => import("./pages/EvaluationPage").then(m => ({ default: m.EvaluationPage })));
const BallotPage = lazy(() => import("./pages/BallotPage").then(m => ({ default: m.BallotPage })));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage").then(m => ({ default: m.NotFoundPage })));
const WalletPage = lazy(() => import("./pages/WalletPage").then(m => ({ default: m.WalletPage })));
const WalletResultPage = lazy(() => import("./pages/WalletResultPage").then(m => ({ default: m.WalletResultPage })));
const CoinsPage = lazy(() => import("./pages/CoinsPage").then(m => ({ default: m.CoinsPage })));
const CoinsResultPage = lazy(() => import("./pages/CoinsResultPage").then(m => ({ default: m.CoinsResultPage })));

function App() {
  return (
    <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <Routes>
        {/* Root — ProtectedLayout handles auth check via cookie */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* Public — no navbar, no auth */}
        <Route path="/login" element={<LazyLoader><LoginPage /></LazyLoader>} />
        <Route path="/register" element={<LazyLoader><RegisterPage /></LazyLoader>} />

        {/* Protected — checks JWT, redirects to /login if invalid */}
        <Route element={<ProtectedLayout />}>
          <Route element={<RootLayout />}>
            <Route path="/setup" element={<LazyLoader><SetupPage /></LazyLoader>} />
            <Route path="/dashboard" element={<LazyLoader><DashboardPage /></LazyLoader>} />
            <Route path="/notifications" element={<LazyLoader><NotificationsPage /></LazyLoader>} />
            <Route path="/evaluation/:sparId" element={<LazyLoader><EvaluationPage /></LazyLoader>} />
            <Route path="/ballot/:sparId" element={<LazyLoader><BallotPage /></LazyLoader>} />
            <Route path="/wallet" element={<LazyLoader><WalletPage /></LazyLoader>} />
            <Route path="/wallet/success" element={<LazyLoader><WalletResultPage /></LazyLoader>} />
            <Route path="/wallet/cancel" element={<LazyLoader><WalletResultPage /></LazyLoader>} />
            <Route path="/coins" element={<LazyLoader><CoinsPage /></LazyLoader>} />
            <Route path="/coins/success" element={<LazyLoader><CoinsResultPage /></LazyLoader>} />
            <Route path="/coins/cancel" element={<LazyLoader><CoinsResultPage /></LazyLoader>} />
          </Route>
        </Route>

        {/* 404 */}
        <Route path="*" element={<LazyLoader><NotFoundPage /></LazyLoader>} />
      </Routes>
    </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
