import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { getEvaluation } from "../services/evaluation-api";
import { getMySpars, getSparHistory } from "../services/spars-api";
import { OfficialBallot } from "../components/ballot/OfficialBallot";
import { avatarUrlFromApi } from "../utils/apiMappers";

function LoadingSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-primary-50/30">
      <div className="text-center space-y-3">
        <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto" />
        <p className="text-sm font-bold text-primary-400">Loading ballot...</p>
      </div>
    </div>
  );
}

export function BallotPage() {
  const { sparId } = useParams<{ sparId: string }>();
  const navigate = useNavigate();

  const { data: myRaw = [], isLoading: loadingMy } = useQuery({ queryKey: ["spars", "my"], queryFn: getMySpars });
  const { data: historyRaw = [], isLoading: loadingHistory } = useQuery({ queryKey: ["spars", "history"], queryFn: getSparHistory });

  const { data: evalData, isLoading: loadingEval, error } = useQuery({
    queryKey: ["evaluation", sparId],
    queryFn: () => getEvaluation(sparId!),
    enabled: !!sparId,
  });

  const allSpars = [...myRaw, ...historyRaw];
  const sparRaw = allSpars.find((s: any) => s.id === sparId);

  const handleBackToHistory = () => navigate("/dashboard");

  if (!sparId) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-primary-400 font-bold">No spar ID provided.</p>
    </div>
  );

  const isLoading = loadingEval || loadingMy || loadingHistory;

  if (isLoading) return <LoadingSpinner />;

  if (error || !evalData) {
    return (
      <div className="min-h-screen bg-primary-50/30 flex items-center justify-center px-6">
        <div className="text-center space-y-4 max-w-sm">
          <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mx-auto">
            <AlertCircle size={24} className="text-red-400" />
          </div>
          <div>
            <h2 className="font-black text-primary-600 text-lg">Could not load ballot</h2>
            <p className="text-sm text-primary-400 mt-1">{(error as Error)?.message || "An error occurred."}</p>
          </div>
          <button onClick={handleBackToHistory} className="flex items-center gap-2 text-primary-600 font-bold text-sm mx-auto hover:text-primary-400 transition-colors">
            <ArrowLeft size={14} /> Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (evalData.status !== "complete" || !evalData.ballot?.placementsJson) {
    return (
      <div className="min-h-screen bg-primary-50/30 flex items-center justify-center px-6">
        <div className="text-center space-y-4 max-w-sm">
          <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto">
            <AlertCircle size={24} className="text-amber-400" />
          </div>
          <div>
            <h2 className="font-black text-primary-600 text-lg">Ballot Not Yet Available</h2>
            <p className="text-sm text-primary-400 mt-1">
              {evalData.status === "draw"
                ? "No ballot was submitted — this match was recorded as a draw."
                : evalData.message || "The judge has not submitted the ballot yet."}
            </p>
          </div>
          <button onClick={handleBackToHistory} className="flex items-center gap-2 text-primary-600 font-bold text-sm mx-auto hover:text-primary-400 transition-colors">
            <ArrowLeft size={14} /> Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const spar = sparRaw as Record<string, any> | undefined;
  const members: any[] = spar?.members || [];
  const allMembers = members.map((m: any) => ({
    userId: m.userId as string,
    name: m.fullName as string,
    avatarUrl: avatarUrlFromApi(m.avatarURL as string | number),
    role: m.role as string,
    judgeLevel: m.judgeLevel as string | undefined,
  }));

  const format: "BP" | "WSDC" = spar?.rule === "wsdc" ? "WSDC" : "BP";
  const motion: string | undefined = spar?.motion;
  const sparName: string = spar?.name || "Spar";

  return (
    <OfficialBallot
      ballot={evalData.ballot}
      format={format}
      motion={motion}
      sparName={sparName}
      members={allMembers}
      feedbacks={evalData.feedbacks}
      onBackToHistory={handleBackToHistory}
    />
  );
}
