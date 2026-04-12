import { CheckCircle2, Trophy, ClipboardList, History } from "lucide-react";

interface Placement {
  team: string;
  totalScore: number;
  rank: number;
}

interface Props {
  sparId: string;
  motion?: string;
  placements: Placement[];
  format: "BP" | "WSDC";
  onViewFullBallot: () => void;
  onBackToHistory: () => void;
}

const RANK_ORDINAL = ["1st", "2nd", "3rd", "4th"];

export function BallotSuccess({ placements, format, motion, onViewFullBallot, onBackToHistory }: Props) {
  const sorted = [...placements].sort((a, b) => a.rank - b.rank);
  const winner = sorted[0];

  return (
    <div className="min-h-screen bg-primary-50/30 flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-2xl space-y-8">
        {/* Success header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 rounded-2xl mx-auto">
            <CheckCircle2 size={32} className="text-primary-600" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-primary-600">Ballot Submitted Successfully!</h1>
            {motion && (
              <p className="text-sm text-primary-400 font-medium mt-2 max-w-md mx-auto leading-relaxed">"{motion}"</p>
            )}
          </div>
        </div>

        {/* Main content: winner + rankings */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Winner card */}
          <div className="bg-white rounded-3xl p-10 border border-primary-400/10 shadow-md text-center space-y-6 flex flex-col items-center justify-center">
            <p className="text-xs font-black text-primary-300 uppercase tracking-[0.2em]">The Winner</p>
            <Trophy size={56} className="text-primary-300 mx-auto" />
            <div className="space-y-2">
              <h2 className="text-6xl font-black text-primary-600 leading-none">{winner?.team}</h2>
              {format === "BP" && (
                <p className="text-base text-primary-400 font-semibold mt-2">
                  {winner?.team === "OG" ? "Opening Government" : winner?.team === "OO" ? "Opening Opposition" : winner?.team === "CG" ? "Closing Government" : "Closing Opposition"}
                </p>
              )}
              {format === "WSDC" && winner?.team && (
                <p className="text-base text-primary-400 font-semibold mt-2">{winner.team}</p>
              )}
            </div>
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <span className="px-4 py-2 bg-primary-50 text-primary-500 rounded-full text-sm font-bold border border-primary-300/20">
                Total Score: {winner?.totalScore.toFixed(1)}
              </span>
              <span className="px-4 py-2 bg-primary-600 text-white rounded-full text-sm font-black shadow-sm">
                1st Place
              </span>
            </div>
          </div>

          {/* Final rankings */}
          <div className="bg-neutral-900 rounded-3xl p-8 text-white flex flex-col gap-5">
            <div className="flex items-center gap-2.5">
              <ClipboardList size={18} className="opacity-70" />
              <h3 className="font-black text-base">Final Rankings</h3>
            </div>
            <div className="space-y-3 flex-1">
              {sorted.map((placement) => (
                <div key={placement.team} className={`flex items-center justify-between px-5 py-4 rounded-2xl ${placement.rank === 1 ? "bg-white/15" : "bg-white/5"}`}>
                  <div className="flex items-center gap-4">
                    <span className={`text-sm font-black w-6 text-center ${placement.rank === 1 ? "text-yellow-400" : "opacity-50"}`}>
                      {placement.rank}
                    </span>
                    <div>
                      <p className="font-black text-lg leading-tight">{placement.team}</p>
                      {format === "BP" && (
                        <p className="text-xs opacity-50 mt-0.5">
                          {placement.team === "OG" ? "Opening Gov" : placement.team === "OO" ? "Opening Opp" : placement.team === "CG" ? "Closing Gov" : "Closing Opp"}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="text-base font-black opacity-80">{placement.totalScore.toFixed(1)} pts</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={onViewFullBallot}
            className="flex items-center justify-center gap-2 px-8 py-4 bg-neutral-900 text-white rounded-2xl font-bold text-sm hover:bg-neutral-800 transition-colors shadow-lg"
          >
            <ClipboardList size={16} /> View Full Ballot
          </button>
          <button
            onClick={onBackToHistory}
            className="flex items-center justify-center gap-2 px-8 py-4 bg-white text-primary-600 border border-primary-400/10 rounded-2xl font-bold text-sm hover:bg-primary-50 transition-colors shadow-sm"
          >
            <History size={16} /> Back to Spar History
          </button>
        </div>
      </div>
    </div>
  );
}
