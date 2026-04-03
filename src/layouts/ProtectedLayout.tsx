import { useEffect, useState } from "react";
import { Outlet, Navigate } from "react-router-dom";
import { getAccessToken, getRefreshToken } from "../services/api-client";
import { getProfile } from "../services/profile-api";
import { setUser } from "../stores/userStore";
import { useUser } from "../hooks/useUser";

export function ProtectedLayout() {
  const user = useUser();
  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    const check = async () => {
      // Already have user in store
      if (user) {
        setAuthenticated(true);
        setChecking(false);
        return;
      }

      // Have access token or refresh token — try to fetch profile
      // (api-client auto-refreshes if access token is expired but refresh token exists)
      if (getAccessToken() || getRefreshToken()) {
        try {
          const profile = await getProfile();
          setUser({
            id: (profile.id as string) || "",
            fullName: (profile.fullName as string) || "",
            username: (profile.username as string) || "",
            email: (profile.email as string) || "",
            avatarURL: (profile.avatarURL as string) || "1",
          });
          setAuthenticated(true);
        } catch {
          setAuthenticated(false);
        }
      } else {
        setAuthenticated(false);
      }

      setChecking(false);
    };

    check();
  }, [user]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-primary-50/30">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-400 rounded-full animate-spin" />
      </div>
    );
  }

  if (!authenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
