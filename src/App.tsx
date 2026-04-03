import { lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { LazyLoader } from "./components/LazyLoader";
import { ProtectedLayout } from "./layouts/ProtectedLayout";
import { RootLayout } from "./layouts/RootLayout";
import { getAccessToken, getRefreshToken } from "./services/api-client";

function RootRedirect() {
  const hasToken = !!(getAccessToken() || getRefreshToken());
  return <Navigate to={hasToken ? "/dashboard" : "/login"} replace />;
}

const LoginPage = lazy(() => import("./pages/LoginPage").then(m => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import("./pages/RegisterPage").then(m => ({ default: m.RegisterPage })));
const SetupPage = lazy(() => import("./pages/SetupPage").then(m => ({ default: m.SetupPage })));
const DashboardPage = lazy(() => import("./pages/DashboardPage").then(m => ({ default: m.DashboardPage })));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage").then(m => ({ default: m.NotFoundPage })));

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Root — redirect based on token */}
        <Route path="/" element={<RootRedirect />} />

        {/* Public — no navbar, no auth */}
        <Route path="/login" element={<LazyLoader><LoginPage /></LazyLoader>} />
        <Route path="/register" element={<LazyLoader><RegisterPage /></LazyLoader>} />

        {/* Protected — checks JWT, redirects to /login if invalid */}
        <Route element={<ProtectedLayout />}>
          <Route element={<RootLayout />}>
            <Route path="/setup" element={<LazyLoader><SetupPage /></LazyLoader>} />
            <Route path="/dashboard" element={<LazyLoader><DashboardPage /></LazyLoader>} />
          </Route>
        </Route>

        {/* 404 */}
        <Route path="*" element={<LazyLoader><NotFoundPage /></LazyLoader>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
