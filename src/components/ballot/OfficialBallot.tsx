import { Calendar, Share2, History, Trophy, ClipboardList, Download, Star, MessageSquare } from "lucide-react";
import type { EvaluationBallot, FeedbackItem } from "../../services/evaluation-api";

interface SparMember {
  userId: string;
  name: string;
  avatarUrl?: string;
  role: string;
  judgeLevel?: string;
}

interface Props {
  ballot: EvaluationBallot;
  format: "BP" | "WSDC";
  motion?: string;
  sparName?: string;
  members: SparMember[];
  feedbacks?: FeedbackItem[];
  onBackToHistory: () => void;
}

const BP_TEAM_LABELS: Record<string, string> = {
  OG: "Opening Gov",
  OO: "Opening Opp",
  CG: "Closing Gov",
  CO: "Closing Opp",
};

const BP_FULL_LABELS: Record<string, string> = {
  OG: "Opening Government",
  OO: "Opening Opposition",
  CG: "Closing Government",
  CO: "Closing Opposition",
};

const BP_POSITIONS: Record<string, string[]> = {
  OG: ["Prime Minister", "Deputy Prime Minister"],
  OO: ["Leader of Opposition", "Deputy Leader of Opposition"],
  CG: ["Member of Government", "Government Whip"],
  CO: ["Member of Opposition", "Opposition Whip"],
};

const WSDC_POSITIONS = ["Speaker 1", "Speaker 2", "Speaker 3"];

const RANK_PLACE_LABEL = ["1st Place", "2nd Place", "3rd Place", "4th Place"];
const RANK_PLACE_STYLE = [
  "border-yellow-300 bg-yellow-50 text-yellow-700",
  "border-neutral-300 bg-neutral-50 text-neutral-600",
  "border-amber-300 bg-amber-50 text-amber-700",
  "border-neutral-200 bg-white text-neutral-400",
];

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  } catch {
    return iso;
  }
}

function timeAgo(iso: string) {
  try {
    const diff = Date.now() - new Date(iso).getTime();
    const hours = Math.floor(diff / 3600000);
    if (hours < 1) return "Just now";
    if (hours < 24) return `${hours} hours ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? "s" : ""} ago`;
  } catch {
    return "";
  }
}

export function OfficialBallot({ ballot, format, motion, sparName, members, feedbacks, onBackToHistory }: Props) {
  const placements = [...(ballot.placementsJson || [])].sort((a, b) => a.rank - b.rank);
  const judge = members.find(m => m.userId === ballot.judgeId);
  const debaters = members.filter(m => m.role === "debater");

  const findDebater = (userId: string) => debaters.find(d => d.userId === userId);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href).catch(() => {});
  };

  return (
    <div className="min-h-screen bg-primary-50/30">
      {/* Sticky header */}
      <div className="bg-white border-b border-neutral-100 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-3 flex items-center justify-between">
          <h1 className="font-black text-primary-600 text-base">Official Ballot</h1>
          <button onClick={onBackToHistory} className="flex items-center gap-1.5 text-xs font-bold text-primary-400 hover:text-primary-600 transition-colors">
            <History size={14} /> Back to History
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        {/* Motion card */}
        <div className="bg-white rounded-3xl p-8 border border-neutral-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2 text-xs text-primary-400 font-bold">
              <Calendar size={14} />
              <span>{sparName || "Spar"}</span>
            </div>
            <span className="px-3 py-1.5 bg-primary-600 text-white rounded-full text-[10px] font-black uppercase tracking-wider">
              Official Ballot
            </span>
          </div>
          {motion && (
            <h2 className="text-xl font-black text-primary-600 leading-snug">{motion}</h2>
          )}
          <div className="flex items-center gap-4 flex-wrap text-xs text-primary-400 font-medium">
            {judge && (
              <div className="flex items-center gap-1.5">
                <span className="font-bold">Chief Adjudicator:</span> {judge.name}
              </div>
            )}
            <div className="flex items-center gap-1.5 bg-accent-50/30 text-accent-500 px-3 py-1.5 rounded-full border border-accent-50">
              Completed {timeAgo(ballot.createdAt)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Rankings + Speaker scores */}
          <div className="lg:col-span-2 space-y-6">
            {/* Final Rankings */}
            <div className="bg-white rounded-3xl p-6 border border-neutral-100 shadow-sm">
              <div className="flex items-center gap-2 mb-5">
                <Trophy size={16} className="text-primary-300" />
                <h3 className="font-black text-primary-600 text-sm">Final Rankings</h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {placements.map((p) => (
                  <div key={p.team} className={`border-2 rounded-2xl p-4 text-center space-y-1 ${RANK_PLACE_STYLE[p.rank - 1] || RANK_PLACE_STYLE[3]}`}>
                    <p className="text-[9px] font-black uppercase tracking-wider opacity-70">{RANK_PLACE_LABEL[p.rank - 1]}</p>
                    <p className="text-2xl font-black">{p.team}</p>
                    {format === "BP" && (
                      <p className="text-[9px] font-bold opacity-60">{BP_TEAM_LABELS[p.team]}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Detailed speaker scores */}
            <div className="bg-white rounded-3xl p-6 border border-neutral-100 shadow-sm">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <ClipboardList size={16} className="text-primary-300" />
                  <h3 className="font-black text-primary-600 text-sm">Detailed Speaker Scores</h3>
                </div>
                <span className="text-[10px] font-bold text-primary-400/60 uppercase tracking-wider">
                  Standard {format} Scale: {format === "WSDC" ? "60-80" : "60-80"}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-100">
                      <th className="text-left pb-3 text-[10px] font-black text-primary-400/60 uppercase tracking-wider">Team</th>
                      <th className="text-left pb-3 text-[10px] font-black text-primary-400/60 uppercase tracking-wider">Speaker</th>
                      <th className="text-left pb-3 text-[10px] font-black text-primary-400/60 uppercase tracking-wider">Position</th>
                      <th className="text-right pb-3 text-[10px] font-black text-primary-400/60 uppercase tracking-wider">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-50">
                    {format === "BP" && Object.entries(ballot.resultsJson?.teams || {}).map(([teamKey, speakers]) => {
                      const positions = BP_POSITIONS[teamKey] || [];
                      return (speakers as any[]).map((spk, idx) => {
                        const debater = findDebater(spk.userId);
                        return (
                          <>
                            <tr key={`${teamKey}-${idx}`} className="hover:bg-neutral-50/50 transition-colors">
                              <td className="py-3 pr-4">
                                <span className="text-xs font-black text-primary-600">{teamKey}</span>
                              </td>
                              <td className="py-3 pr-4">
                                <p className="font-bold text-primary-600">{debater?.name || spk.userId}</p>
                              </td>
                              <td className="py-3 pr-4">
                                <span className="text-xs text-primary-400 font-medium">{positions[idx] || `Speaker ${idx + 1}`}</span>
                              </td>
                              <td className="py-3 text-right">
                                <span className="text-lg font-black text-primary-600">{Number(spk.score).toFixed(1)}</span>
                              </td>
                            </tr>
                            {spk.reason && (
                              <tr key={`${teamKey}-${idx}-reason`} className="bg-primary-50/30">
                                <td colSpan={4} className="pb-3 pt-0 px-0">
                                  <p className="text-xs text-primary-400 italic leading-relaxed pl-2 border-l-2 border-primary-200 ml-1">
                                    "{spk.reason}"
                                  </p>
                                </td>
                              </tr>
                            )}
                          </>
                        );
                      });
                    })}

                    {format === "WSDC" && Object.entries(ballot.resultsJson?.teams || {}).map(([teamKey, speakers]) => {
                      const reply = ballot.resultsJson?.replySpeeches?.[teamKey];
                      return [
                        ...(speakers as any[]).flatMap((spk, idx) => {
                          const debater = findDebater(spk.userId);
                          const rows = [
                            <tr key={`${teamKey}-${idx}`} className="hover:bg-neutral-50/50 transition-colors">
                              <td className="py-3 pr-4">
                                <span className="text-xs font-black text-primary-600">{teamKey}</span>
                              </td>
                              <td className="py-3 pr-4">
                                <p className="font-bold text-primary-600">{debater?.name || spk.userId}</p>
                              </td>
                              <td className="py-3 pr-4">
                                <span className="text-xs text-primary-400 font-medium">{WSDC_POSITIONS[idx]}</span>
                              </td>
                              <td className="py-3 text-right">
                                <span className="text-lg font-black text-primary-600">{Number(spk.score).toFixed(1)}</span>
                              </td>
                            </tr>,
                          ];
                          if (spk.reason) {
                            rows.push(
                              <tr key={`${teamKey}-${idx}-reason`} className="bg-primary-50/30">
                                <td colSpan={4} className="pb-3 pt-0 px-0">
                                  <p className="text-xs text-primary-400 italic leading-relaxed pl-2 border-l-2 border-primary-200 ml-1">
                                    "{spk.reason}"
                                  </p>
                                </td>
                              </tr>
                            );
                          }
                          return rows;
                        }),
                        reply && (() => {
                          const replyDebater = findDebater(reply.userId);
                          const rows = [
                            <tr key={`${teamKey}-reply`} className="bg-pink-50/50 hover:bg-pink-50 transition-colors">
                              <td className="py-3 pr-4">
                                <span className="text-xs font-black text-pink-500">{teamKey}</span>
                              </td>
                              <td className="py-3 pr-4">
                                <p className="font-bold text-pink-600">{replyDebater?.name || reply.userId}</p>
                              </td>
                              <td className="py-3 pr-4">
                                <span className="text-xs text-pink-400 font-medium">Reply Speech</span>
                              </td>
                              <td className="py-3 text-right">
                                <span className="text-lg font-black text-pink-600">{Number(reply.score).toFixed(1)}</span>
                              </td>
                            </tr>,
                          ];
                          if ((reply as any).reason) {
                            rows.push(
                              <tr key={`${teamKey}-reply-reason`} className="bg-pink-50/30">
                                <td colSpan={4} className="pb-3 pt-0 px-0">
                                  <p className="text-xs text-pink-400 italic leading-relaxed pl-2 border-l-2 border-pink-200 ml-1">
                                    "{(reply as any).reason}"
                                  </p>
                                </td>
                              </tr>
                            );
                          }
                          return rows;
                        })(),
                      ].filter(Boolean);
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Team Feedback */}
            {ballot.resultsJson.teamFeedbacks && Object.keys(ballot.resultsJson.teamFeedbacks).length > 0 && (
              <div className="bg-white rounded-3xl p-6 border border-neutral-100 shadow-sm">
                <div className="flex items-center gap-2 mb-5">
                  <MessageSquare size={16} className="text-primary-300" />
                  <h3 className="font-black text-primary-600 text-sm">Team Feedback</h3>
                </div>
                <div className="space-y-4">
                  {Object.entries(ballot.resultsJson.teamFeedbacks).map(([teamKey, feedback]) => (
                    <div key={teamKey} className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-primary-600 bg-primary-50 px-2.5 py-1 rounded-lg">
                          {format === "BP" ? (BP_FULL_LABELS[teamKey] || teamKey) : teamKey}
                        </span>
                      </div>
                      <p className="text-sm text-primary-500 leading-relaxed pl-1 border-l-2 border-primary-100">
                        {feedback}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right sidebar */}
          <div className="space-y-4">
            {/* RFD placeholder — RFD isn't stored separately yet, shown if available */}
            <div className="bg-primary-600 rounded-3xl p-6 text-white space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-black text-sm">Reason for Decision</h3>
                <button className="p-1.5 hover:bg-white/20 rounded-lg transition-colors">
                  <Download size={14} />
                </button>
              </div>
              <p className="text-sm text-primary-100 leading-relaxed">
                {ballot.resultsJson.rfd || (
                  <span className="italic opacity-60">No written RFD provided.</span>
                )}
              </p>
              <button className="w-full flex items-center justify-center gap-2 py-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold transition-colors">
                <Download size={12} /> Download Full Script
              </button>
            </div>

            {/* Adjudication panel */}
            {judge && (
              <div className="bg-white rounded-3xl p-5 border border-neutral-100 shadow-sm space-y-3">
                <p className="text-[10px] font-black text-primary-400/60 uppercase tracking-wider">Adjudication Panel</p>
                <div className="flex items-center gap-3">
                  <img
                    src={judge.avatarUrl || "/1.webp"}
                    alt={judge.name}
                    className="w-10 h-10 rounded-full border-2 border-primary-300/20 object-cover"
                  />
                  <div>
                    <p className="font-bold text-primary-600 text-sm">{judge.name}</p>
                    <p className="text-[10px] text-primary-400 font-medium">{judge.judgeLevel || "Judge"}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Debater Feedback Section */}
            {feedbacks && feedbacks.length > 0 && (
              <div className="bg-white rounded-3xl p-5 border border-neutral-100 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MessageSquare size={14} className="text-primary-300" />
                    <p className="text-[10px] font-black text-primary-400/60 uppercase tracking-wider">Debater Feedback</p>
                  </div>
                  <span className="text-[10px] font-black text-primary-400/60 bg-primary-50 px-2 py-0.5 rounded-full">
                    {feedbacks.length} {feedbacks.length === 1 ? "review" : "reviews"}
                  </span>
                </div>
                {(() => {
                  const avg = feedbacks.reduce((s, f) => s + f.rating, 0) / feedbacks.length;
                  return (
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-black text-primary-700">{avg.toFixed(1)}</span>
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 10 }, (_, n) => (
                            <Star key={n} size={10} className={n < Math.round(avg) ? "text-amber-400 fill-amber-400" : "text-neutral-200 fill-neutral-200"} />
                          ))}
                        </div>
                        <span className="text-[9px] text-primary-400 font-bold">avg. out of 10</span>
                      </div>
                    </div>
                  );
                })()}
                <div className="space-y-2 pt-1 border-t border-neutral-100">
                  {feedbacks.map((fb, i) => (
                    <div key={i} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 10 }, (_, n) => (
                            <Star key={n} size={9} className={n < fb.rating ? "text-amber-400 fill-amber-400" : "text-neutral-200 fill-neutral-200"} />
                          ))}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-black text-primary-700">{fb.rating}<span className="text-[9px] font-bold text-primary-400">/10</span></span>
                          {fb.isAnonymous && <span className="text-[8px] font-black text-primary-300 uppercase tracking-wider bg-primary-50 px-1.5 py-0.5 rounded-full">Anon</span>}
                        </div>
                      </div>
                      {fb.comment && (
                        <p className="text-xs text-primary-400 italic leading-relaxed">"{fb.comment}"</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="space-y-2">
              <button
                onClick={handleShare}
                className="w-full flex items-center justify-center gap-2 py-3 bg-white border border-neutral-100 rounded-2xl text-sm font-bold text-primary-600 hover:bg-primary-50 transition-colors shadow-sm"
              >
                <Share2 size={14} /> Share Ballot Link
              </button>
              <button
                onClick={onBackToHistory}
                className="w-full flex items-center justify-center gap-2 py-3 bg-white border border-neutral-100 rounded-2xl text-sm font-bold text-primary-400 hover:bg-neutral-50 transition-colors"
              >
                <History size={14} /> Back to Spar History
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
