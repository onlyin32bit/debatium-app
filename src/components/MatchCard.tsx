import { useState } from "react";
import { Crown, Video, CheckCircle2, XCircle, X, Bell, Check, MoreVertical, LogOut, Trash2, UserPlus, Pencil, BarChart2, PlayCircle, ClipboardList } from "lucide-react";
import { InviteUserPanel } from "./InviteUserPanel";

interface MatchUser {
  id: string;
  username?: string;
  name?: string;
  avatarUrl?: string;
  rank?: string;
  level?: string;
  institution?: string;
  role?: string;
}

export interface MatchData {
  id: string;
  tournamentName: string;
  status: "Seeking" | "Matching" | "Ready" | "Live" | "Ongoing" | "Evaluating" | "Completed" | "Cancelled";
  date?: string;
  startTime?: string;
  format: string;
  motion?: string;
  competitorLevel?: string;
  currentSlots?: number;
  maxSlots?: number;
  hostUser?: string;
  hostAvatarUrl?: string;
  meetingLink?: string;
  role: "Host" | "Debater" | "Adjudicator" | "Spectator" | "None";
  isPending?: boolean;
  isInvited?: boolean;
  expectedJudgeLevel?: string;
  expectingJudge?: boolean;
  participants?: MatchUser[];
  judges?: MatchUser[];
  requests?: { id: string; userId: string; userName: string; username?: string; role: string; status: string; avatarUrl?: string; rank?: string; level?: string }[];
}

interface Props {
  match: MatchData;
  currentUsername?: string;
  onRequestJoin?: (id: string, role: "Debater" | "Judge") => void;
  onQuit?: () => void;
  onCancel?: () => void;
  onViewDetails?: () => void;
  onEdit?: () => void;
  onInvite?: (sparId: string, userId: string, role: string) => void;
  onAcceptRequest?: (sparId: string, targetUserId: string) => void;
  onDeclineRequest?: (sparId: string, targetUserId: string) => void;
  onKick?: (sparId: string, targetUserId: string) => void;
  onEvaluate?: () => void;
  onStartDebate?: () => void;
  onStartEvaluation?: () => void;
}

function AvatarStack({ participants, judges, hostUser }: { participants: MatchUser[]; judges: MatchUser[]; hostUser?: string }) {
  const allUsers = [...(participants || []).map(p => ({ ...p, role: "Debater" })), ...(judges || []).map(j => ({ ...j, role: "Judge" }))];
  if (hostUser) allUsers.sort((a, b) => (a.id === hostUser ? -1 : b.id === hostUser ? 1 : 0));
  const maxVisible = 4;
  const visible = allUsers.length > maxVisible ? allUsers.slice(0, maxVisible - 1) : allUsers;
  const remaining = allUsers.length - visible.length;

  return (
    <div className="flex gap-1.5 flex-wrap">
      {visible.map((u, i) => {
        const isHost = u.id === hostUser;
        return (
          <div key={i} className="relative">
            {isHost && (
              <div className="absolute -top-2 -right-2 bg-yellow-400 text-primary-600 rounded-full p-0.5 border-2 border-white shadow-md z-20">
                <Crown size={8} fill="currentColor" />
              </div>
            )}
            <img src={u.avatarUrl || "/1.webp"} alt={u.name} className={`w-8 h-8 rounded-full border-2 object-cover shadow-sm ${isHost ? "border-yellow-400" : "border-white/50"}`} />
          </div>
        );
      })}
      {remaining > 0 && (
        <div className="w-8 h-8 rounded-full border-2 border-white/50 bg-primary-50 text-primary-400 text-[10px] font-bold flex items-center justify-center shadow-sm">
          +{remaining}
        </div>
      )}
    </div>
  );
}

export function MatchCard({ match, currentUsername, onRequestJoin, onQuit, onCancel, onViewDetails, onEdit, onInvite, onAcceptRequest, onDeclineRequest, onKick: _onKick, onEvaluate, onStartDebate, onStartEvaluation }: Props) {
  const [requestMode, setRequestMode] = useState(false);
  const [showMenu, setShowMenu] = useState<false | "menu" | "requests" | "invite">(false);

  const isHost = match.role === "Host";
  const isParticipant = currentUsername && match.participants?.some(p => p.username === currentUsername);
  const isJudge = currentUsername && match.judges?.some(j => j.username === currentUsername);
  const isApproved = isParticipant || isJudge || isHost;
  const isCompleted = match.status === "Completed";
  const isEvaluating = match.status === "Evaluating";
  const isLive = match.status === "Live";
  const isReady = match.status === "Ready";
  const isOngoing = match.status === "Ongoing";
  const isFull = (match.currentSlots || 0) >= (match.maxSlots || 8);
  const pendingRequests = match.requests?.filter(r => r.status === "Pending") || [];

  const todayStr = new Date().toISOString().split("T")[0];
  const isToday = match.date === todayStr;

  const getTimeDisplay = () => {
    if (isOngoing) return { text: "DEBATING", style: "text-secondary-100 font-bold" };
    if (isReady) return { text: "READY", style: "text-primary-300 font-bold animate-pulse" };
    if (match.status === "Matching") return { text: "MATCHING...", style: "text-primary-300 font-bold animate-pulse" };
    if (isEvaluating) return { text: "EVALUATING", style: "text-amber-500 font-bold animate-pulse" };
    if (isCompleted) return { text: "DONE", style: "text-accent-300 font-bold" };
    if (match.status === "Cancelled") return { text: "Cancelled", style: "text-red-500 font-bold" };
    if (isToday && match.startTime) return { text: `Today \u2022 ${match.startTime}`, style: "text-primary-400 font-medium" };
    return { text: `${match.date || ""} \u2022 ${match.startTime || ""}`, style: "text-primary-400/70" };
  };
  const timeInfo = getTimeDisplay();

  return (
    <div onClick={() => onViewDetails?.()}
      className="group relative bg-white rounded-[2rem] border border-primary-400/5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col h-full cursor-pointer">
      <div className="p-6 flex flex-col h-full">

        {/* Header */}
        <div className="flex justify-between items-start mb-4">
          <div className="flex gap-3 items-center">
            {match.hostAvatarUrl && (
              <img src={match.hostAvatarUrl} alt="Host" className="w-10 h-10 rounded-full border-2 border-primary-300/20 object-cover shadow-sm bg-white" />
            )}
            <div className="flex gap-2">
              <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${match.format === "BP" ? "bg-secondary-50 text-secondary-300" : "bg-primary-50 text-primary-300"}`}>
                {match.format}
              </span>
              <span className="px-2.5 py-1 bg-neutral-50 text-neutral-400 rounded-lg text-[10px] font-bold uppercase tracking-wider border border-neutral-100">
                {match.competitorLevel || "Open"}
              </span>
            </div>
          </div>
          <div className={`text-xs flex items-center gap-1.5 ${timeInfo.style}`}>
            {(isLive || isReady) && <div className="w-1.5 h-1.5 rounded-full bg-primary-300" />}
            {timeInfo.text}
          </div>
        </div>

        {/* Title & Motion */}
        <div className="mb-6 flex-1">
          <h3 className="text-lg font-black text-primary-600 leading-tight mb-2 tracking-tight group-hover:text-primary-300 transition-colors">
            {match.tournamentName}
          </h3>
          {match.motion ? (
            <p className="text-sm text-primary-400 font-medium leading-relaxed line-clamp-2">"{match.motion}"</p>
          ) : (
            <p className="text-xs text-primary-400/40 italic">Motion to be announced</p>
          )}
          {(match.expectedJudgeLevel || (match.judges && match.judges.length > 0)) && (
            <div className="mt-3 flex items-center gap-2">
              {match.judges && match.judges.length > 0 ? (
                <>
                  <div className="flex gap-1">
                    {match.judges.map((j, i) => (
                      <img key={i} src={j.avatarUrl || "/1.webp"} alt={j.name} className="w-6 h-6 rounded-full border border-white shadow-sm object-cover" />
                    ))}
                  </div>
                  <span className="text-[10px] font-bold text-primary-400 bg-primary-50 px-2 py-0.5 rounded-full border border-primary-300/10">Judge</span>
                </>
              ) : (
                <>
                  <div className="w-6 h-6 rounded-full border border-dashed border-primary-400/30 flex items-center justify-center bg-primary-50/50">
                    <span className="text-[10px] text-primary-400/50">?</span>
                  </div>
                  <span className="text-[10px] font-bold text-primary-400/60 uppercase tracking-wider">Seeking Judge</span>
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-end justify-between gap-4 border-t border-primary-400/5 pt-4">
          <div className="space-y-1.5">
            <div className="text-[10px] font-bold text-primary-400/40 uppercase tracking-wider">
              {match.currentSlots}/{match.maxSlots} Slots
            </div>
            <AvatarStack participants={match.participants || []} judges={match.judges || []} hostUser={match.hostUser} />
          </div>

          <div className="flex-1 flex justify-end gap-2 relative">
            {isHost && pendingRequests.length > 0 && (
              <button onClick={(e) => { e.stopPropagation(); setShowMenu("requests"); }}
                className="flex items-center gap-1.5 px-3 py-2.5 bg-blue-50 text-blue-600 rounded-xl text-xs font-bold hover:bg-blue-100 transition-colors animate-pulse shadow-sm">
                <Bell size={14} /><span>{pendingRequests.length}</span>
              </button>
            )}

            {match.status === "Cancelled" ? (
              <div className="w-full py-2.5 bg-red-50 text-red-500 rounded-xl text-xs font-bold flex items-center justify-center gap-1">
                <XCircle size={12} /> Cancelled
              </div>
            ) : isApproved ? (
              /* Host lifecycle action buttons — shown as primary CTA */
              isHost && isReady ? (
                <div className="flex flex-col gap-1.5 w-full">
                  {match.meetingLink && (
                    <a href={match.meetingLink} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}
                      className="w-full py-2 bg-primary-50 text-primary-500 border border-primary-100 rounded-xl text-xs font-bold hover:bg-primary-100 transition-all flex items-center justify-center gap-1.5">
                      <Video size={11} /> Join room
                    </a>
                  )}
                  <button onClick={(e) => { e.stopPropagation(); onStartDebate?.(); }}
                    className="w-full py-2.5 bg-secondary-500 text-white rounded-xl text-xs font-bold hover:bg-secondary-400 transition-all shadow-lg flex items-center justify-center gap-1.5">
                    <PlayCircle size={12} /> Start Debate
                  </button>
                </div>
              ) : isHost && isLive && match.expectingJudge ? (
                <div className="flex flex-col gap-1.5 w-full">
                  {match.meetingLink && (
                    <a href={match.meetingLink} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}
                      className="w-full py-2 bg-primary-50 text-primary-500 border border-primary-100 rounded-xl text-xs font-bold hover:bg-primary-100 transition-all flex items-center justify-center gap-1.5">
                      <Video size={11} /> Join room
                    </a>
                  )}
                  <button onClick={(e) => { e.stopPropagation(); onStartEvaluation?.(); }}
                    className="w-full py-2.5 bg-amber-500 text-white rounded-xl text-xs font-bold hover:bg-amber-400 transition-all shadow-lg flex items-center justify-center gap-1.5">
                    <PlayCircle size={12} /> Start Evaluation
                  </button>
                </div>
              ) : match.meetingLink && !isCompleted && !isEvaluating ? (
                <a href={match.meetingLink} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}
                  className="w-full py-2.5 bg-primary-600 text-white rounded-xl text-xs font-bold hover:bg-primary-500 transition-all shadow-lg flex items-center justify-center gap-2">
                  <Video size={12} /> Join main room
                </a>
              ) : isHost && match.status === "Matching" ? (
                <button onClick={(e) => { e.stopPropagation(); }}
                  className="w-full py-2.5 bg-red-50 text-red-600 border border-red-100 rounded-xl text-xs font-bold hover:bg-red-100 transition-all shadow-sm flex items-center justify-center gap-2">
                  <XCircle size={12} /> Stop Matching
                </button>
              ) : isEvaluating && match.expectingJudge ? (
                match.role === "Adjudicator" ? (
                  <button onClick={(e) => { e.stopPropagation(); onEvaluate?.(); }}
                    className="w-full py-2.5 bg-primary-600 text-white rounded-xl text-xs font-bold hover:bg-primary-500 transition-all shadow-lg flex items-center justify-center gap-1.5">
                    <ClipboardList size={12} /> Submit Ballot
                  </button>
                ) : isHost ? (
                  <button onClick={(e) => { e.stopPropagation(); onEvaluate?.(); }}
                    className="w-full py-2.5 bg-amber-500 text-white rounded-xl text-xs font-bold hover:bg-amber-400 transition-all shadow-lg flex items-center justify-center gap-1.5">
                    <ClipboardList size={12} /> Manage Evaluation
                  </button>
                ) : (
                  <button onClick={(e) => { e.stopPropagation(); onEvaluate?.(); }}
                    className="w-full py-2.5 bg-primary-600 text-white rounded-xl text-xs font-bold hover:bg-primary-500 transition-all shadow-lg flex items-center justify-center gap-1.5">
                    <ClipboardList size={12} /> Evaluate
                  </button>
                )
              ) : isCompleted && match.expectingJudge ? (
                <button onClick={(e) => { e.stopPropagation(); onEvaluate?.(); }}
                  className="w-full py-2.5 bg-accent-400 text-white rounded-xl text-xs font-bold hover:bg-accent-300 transition-all shadow-lg flex items-center justify-center gap-1.5">
                  <BarChart2 size={12} /> View Results
                </button>
              ) : isCompleted ? (
                <div className="w-full py-2.5 bg-accent-50/20 text-accent-400 rounded-xl text-xs font-bold flex items-center justify-center gap-1">
                  <CheckCircle2 size={12} /> Completed
                </div>
              ) : (
                <div className="w-full py-2.5 bg-accent-50/20 text-accent-400 rounded-xl text-xs font-bold flex items-center justify-center gap-1">
                  <CheckCircle2 size={12} /> Confirmed
                </div>
              )
            ) : match.isPending ? (
              <div className="w-full py-2 bg-accent-50/20 text-accent-400 border border-accent-50/50 rounded-xl text-[10px] font-bold flex flex-col items-center justify-center text-center">
                <div className="flex items-center gap-1"><CheckCircle2 size={10} /> Request Pending</div>
                <span className="font-medium opacity-80 italic">Waiting for host approval</span>
              </div>
            ) : requestMode ? (
              <div className="flex flex-col gap-1 w-full">
                <button onClick={(e) => { e.stopPropagation(); onRequestJoin?.(match.id, "Debater"); }} disabled={isFull}
                  className="py-2 bg-primary-600 text-white rounded-lg text-[10px] font-bold hover:bg-primary-500 disabled:opacity-40 disabled:cursor-not-allowed">Debater</button>
                <button onClick={(e) => { e.stopPropagation(); onRequestJoin?.(match.id, "Judge"); }} disabled={(match.judges?.length || 0) >= 1}
                  className="py-2 bg-primary-50 text-primary-300 rounded-lg text-[10px] font-bold hover:bg-primary-100 disabled:opacity-40 disabled:cursor-not-allowed">Judge</button>
                <button onClick={(e) => { e.stopPropagation(); setRequestMode(false); }}
                  className="py-1.5 text-primary-400/50 text-[10px] font-medium hover:text-primary-400">Cancel</button>
              </div>
            ) : !isCompleted && !isOngoing ? (
              <button onClick={(e) => { e.stopPropagation(); setRequestMode(true); }} disabled={isReady}
                className="w-full py-2.5 bg-white border border-primary-600/10 text-primary-600 rounded-xl text-xs font-bold hover:bg-primary-600 hover:text-white transition-all shadow-sm flex items-center justify-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed">
                Join
              </button>
            ) : null}

            {(isApproved || isHost) && !isCompleted && (
              <div className="relative flex items-center">
                <button onClick={(e) => { e.stopPropagation(); setShowMenu(showMenu === "menu" ? false : "menu"); }}
                  className="p-2 text-primary-400/50 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-colors">
                  <MoreVertical size={16} />
                </button>
                {showMenu === "menu" && (
                  <div className="absolute bottom-full right-0 mb-2 w-44 bg-white rounded-xl shadow-xl border border-primary-50 p-1 z-50">
                    {isHost && (
                      <>
                        {match.status === "Seeking" && (
                          <button onClick={(e) => { e.stopPropagation(); setShowMenu(false); onEdit?.(); }}
                            className="w-full text-left px-3 py-2 text-[10px] font-bold text-primary-600 hover:bg-primary-50 rounded-lg flex items-center gap-2"><Pencil size={12} /> Edit Spar</button>
                        )}
                        <button onClick={(e) => { e.stopPropagation(); setShowMenu("invite"); }}
                          className="w-full text-left px-3 py-2 text-[10px] font-bold text-primary-600 hover:bg-primary-50 rounded-lg flex items-center gap-2"><UserPlus size={12} /> Invite User</button>
                        <div className="h-px bg-primary-400/5 my-1" />
                      </>
                    )}
                    <button onClick={(e) => { e.stopPropagation(); onQuit?.(); }} className="w-full text-left px-3 py-2 text-[10px] font-bold text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2"><LogOut size={12} /> Leave Spar</button>
                    {isHost && (
                      <button onClick={(e) => { e.stopPropagation(); onCancel?.(); }} className="w-full text-left px-3 py-2 text-[10px] font-bold text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2"><Trash2 size={12} /> Cancel Spar</button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Host Request Overlay */}
      {isHost && pendingRequests.length > 0 && showMenu === "requests" && (
        <div className="absolute inset-0 bg-white/98 z-40 p-4 flex flex-col rounded-[2rem]">
          <div className="flex justify-between items-center mb-3">
            <h4 className="font-bold text-primary-600 text-xs flex items-center gap-2"><Bell size={14} className="text-primary-300" /> Requests ({pendingRequests.length})</h4>
            <button onClick={() => setShowMenu(false)} className="p-1 hover:bg-neutral-50 rounded-full"><X size={14} /></button>
          </div>
          <div className="flex-1 overflow-y-auto space-y-2">
            {pendingRequests.map(req => (
              <div key={req.id} className="flex items-center justify-between p-2.5 bg-primary-50/50 rounded-xl border border-primary-50">
                <div className="flex items-center gap-2">
                  <img src={req.avatarUrl || "/1.webp"} className="w-8 h-8 rounded-full border border-white shadow-sm" />
                  <div>
                    <p className="text-xs font-bold text-primary-600">{req.userName}</p>
                    <span className="text-[9px] font-bold text-primary-400 bg-white px-1.5 py-0.5 rounded-md border border-primary-400/10">{req.role}</span>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button onClick={(e) => { e.stopPropagation(); onAcceptRequest?.(match.id, req.userId); }} className="p-2 bg-accent-50 text-accent-400 rounded-lg hover:bg-accent-200 transition-colors shadow-sm"><Check size={14} /></button>
                  <button onClick={(e) => { e.stopPropagation(); onDeclineRequest?.(match.id, req.userId); }} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors shadow-sm"><X size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Invite User Overlay */}
      {showMenu === "invite" && (
        <InviteUserPanel
          sparId={match.id}
          onClose={() => setShowMenu(false)}
          onInvite={(sparId, userId, role) => { onInvite?.(sparId, userId, role); setShowMenu(false); }}
        />
      )}
    </div>
  );
}
