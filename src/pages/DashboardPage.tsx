import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Dashboard } from "../components/Dashboard";
import { useUser } from "../hooks/useUser";
import { getAvailableSpars, getMySpars, getSparHistory } from "../services/spars-api";
import { sparFromApi } from "../utils/sparMappers";

export function DashboardPage() {
  const user = useUser();
  const queryClient = useQueryClient();

  const { data: discoverRaw = [], isLoading: loadingDiscover } = useQuery({
    queryKey: ["spars", "discover"],
    queryFn: getAvailableSpars,
  });

  const { data: myRaw = [], isLoading: loadingMy } = useQuery({
    queryKey: ["spars", "my"],
    queryFn: getMySpars,
  });

  const { data: historyRaw = [], isLoading: loadingHistory } = useQuery({
    queryKey: ["spars", "history"],
    queryFn: getSparHistory,
  });

  const discoverMatches = discoverRaw.map((s) => sparFromApi(s, user?.id));
  const myMatches = myRaw.map((s) => sparFromApi(s, user?.id));
  const historyMatches = historyRaw.map((s) => sparFromApi(s, user?.id));

  const isLoading = loadingDiscover || loadingMy || loadingHistory;

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ["spars"] });
  };

  return (
    <Dashboard
      discoverMatches={discoverMatches}
      myMatches={myMatches}
      historyMatches={historyMatches}
      currentUsername={user?.username}
      isLoading={isLoading}
      onRefresh={handleRefresh}
    />
  );
}
