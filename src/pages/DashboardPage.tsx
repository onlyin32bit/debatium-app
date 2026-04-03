import { useState, useEffect } from "react";
import { Dashboard } from "../components/Dashboard";
import { useUser } from "../hooks/useUser";
import { request, handleResponse } from "../services/api-client";
import type { MatchData } from "../components/MatchCard";

export function DashboardPage() {
  const user = useUser();
  const [discoverMatches, setDiscoverMatches] = useState<MatchData[]>([]);
  const [myMatches, setMyMatches] = useState<MatchData[]>([]);
  const [historyMatches, setHistoryMatches] = useState<MatchData[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchSpars = async () => {
    setIsLoading(true);
    try {
      const res = await request("GET", "/spars/");
      const data = await handleResponse<MatchData[]>(res);
      setDiscoverMatches(data);
    } catch {
      // API not ready yet — that's fine
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchSpars();
  }, []);

  return (
    <Dashboard
      discoverMatches={discoverMatches}
      myMatches={myMatches}
      historyMatches={historyMatches}
      currentUsername={user?.username}
      isLoading={isLoading}
      onRefresh={fetchSpars}
    />
  );
}
