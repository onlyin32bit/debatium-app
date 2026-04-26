import { useState } from "react";
import { Crown, Video, CheckCircle2, XCircle, X, Bell, Check, MoreVertical, LogOut, Trash2, UserPlus, Pencil, BarChart2, PlayCircle, ClipboardList, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";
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
  const navigate = useNavigate();
  const [requestMode, setRequestMode] = useState(false);
  const [showMenu, setShowMenu] = useState<false | "menu" | "requests" | "invite">(false);

  const isHost = match.role === "Host";
  const isParticipant = currentUsername && match.participants?.some(p => p.username === currentUsername);
  const isJudge = currentUsername && match.judges?.some(j => j.username === currentUsername);
  const isApproved = isParticipant || isJudge || isHost;
  const isCompleted = match.status === "Completed";
  const isCancelled = match.status === "Cancelled";
  const isLive = match.status === "Live" || match.status === "Ongoing";
  const pendingRequests = match.requests?.filter(r => r.status === "Pending") || [];

  const getStatusBadge = () => {
     if (isCancelled) return { text: "CANCELLED BY HOST", color: "text-red-500", bg: "" };
     if (isLive) return { text: "TODAY • STARTS IN 8M", color: "text-gray-900", bg: "" };
     return { text: match.date || "", color: "text-gray-400", bg: "" };
  };
  const status = getStatusBadge();

  return (
    <div 
      className={`relative bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all p-8 flex flex-col gap-6 ${isCancelled ? 'opacity-80' : ''}`}
      onClick={() => onViewDetails?.()}
    >
      {/* Top Row: Badges & Status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isHost && (
            <span className="px-3 py-1 bg-[#55691D] text-white text-[10px] font-black rounded-md uppercase tracking-wider">HOST</span>
          )}
          <span className="px-3 py-1 bg-[#FCE7EF] text-[#8C3A7A] text-[10px] font-black rounded-md uppercase tracking-wider">{match.format}</span>
          <span className="px-3 py-1 bg-gray-800 text-white text-[10px] font-black rounded-md uppercase tracking-wider">{match.competitorLevel || "INTERMEDIATE"}</span>
          <span className="px-3 py-1 bg-[#DCF8A1] text-[#55691D] text-[10px] font-black rounded-md uppercase tracking-wider">VIE</span>
        </div>
        <div className={`text-[10px] font-black uppercase tracking-widest ${status.color}`}>
          {status.text}
        </div>
      </div>

      {/* Content: Title & Description */}
      <div>
        <h3 className="text-2xl font-black text-gray-900 leading-tight mb-2">
          {match.tournamentName}
        </h3>
        <p className="text-sm font-medium text-gray-500 line-clamp-2 leading-relaxed">
          {match.motion || "This house would replace traditional grades with competency-based assessment"}
        </p>
      </div>

      {/* Participants Row */}
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="flex -space-x-2">
            {(match.participants || []).slice(0, 5).map((p, i) => (
               <img key={i} src={p.avatarUrl || `https://api.dicebear.com/7.x/notionists/svg?seed=${p.id}`} className="w-8 h-8 rounded-full border-2 border-white object-cover" alt="Debater" />
            ))}
            {(match.participants || []).length > 5 && (
               <div className="w-8 h-8 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-gray-400">
                 +{(match.participants || []).length - 5}
               </div>
            )}
          </div>
          <div className="flex items-center gap-1 text-[10px] font-black text-gray-400 uppercase tracking-widest">
            <UserPlus size={14} className="text-[#8C3A7A]" />
            {(match.participants || []).length}/8 debaters
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden border-2 border-white shadow-sm">
             {match.judges?.[0] ? (
               <img src={match.judges[0].avatarUrl} className="w-full h-full object-cover" alt="Judge" />
             ) : (
               <div className="w-full h-full bg-gray-400" />
             )}
          </div>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
            {match.judges?.[0] ? `Judge: ${match.judges[0].name}` : "0/1 Judge"}
          </p>
        </div>
      </div>

      {/* Progress / Stats Area (for History) */}
      {isCompleted && (
        <div className="bg-[#EBF8FE] rounded-xl p-6 flex flex-col gap-4">
           <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-[#1A779C]">
              <div>Final Ranking</div>
              <div>Judge Score</div>
           </div>
           <div className="flex items-center justify-between text-xl font-black text-gray-900">
              <div>1st OG</div>
              <div>10</div>
           </div>
           <div className="flex items-center gap-2 text-[#55691D] text-[10px] font-black uppercase tracking-widest">
              <CheckCircle2 size={14} /> Ballot Submitted
           </div>
        </div>
      )}

      {/* Ballot Not Submitted Placeholder (for History) */}
      {isCompleted && !isApproved && (
        <div className="w-full py-8 border border-dashed border-[#BCE6F5] rounded-xl flex items-center justify-center gap-3 text-[#1A779C] text-[10px] font-black uppercase tracking-widest">
           <Lock size={14} /> Ballot not yet submitted by judge
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <button 
          onClick={(e) => { e.stopPropagation(); onViewDetails?.(); }}
          className="px-8 py-2.5 bg-[#FCE7EF] text-[#8C3A7A] text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-[#f8d7e4] transition-colors"
        >
          VIEW FULL
        </button>
        {isApproved ? (
          <button 
            onClick={(e) => { e.stopPropagation(); navigate(`/meeting/${match.id}`); }}
            className="px-8 py-2.5 bg-[#8C3A7A] text-white text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-[#7a326a] transition-colors shadow-md"
          >
            JOIN MEETING ROOM
          </button>
        ) : (
          <button 
            onClick={(e) => { e.stopPropagation(); setRequestMode(true); }}
            className="px-8 py-2.5 bg-[#8C3A7A] text-white text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-[#7a326a] transition-colors shadow-md"
          >
            REQUEST TO JOIN
          </button>
        )}
        
        {/* Three dot menu */}
        <button className="p-2 text-gray-400 hover:text-gray-600">
           <MoreVertical size={16} />
        </button>
      </div>

      {/* Host Avatar (for absolute positioning in history if needed as per mockup) */}
      {isCancelled && (
        <div className="absolute top-4 right-4 w-12 h-12 rounded-full border-4 border-white shadow-xl overflow-hidden -mt-6 -mr-6">
           <img src="https://api.dicebear.com/7.x/notionists/svg?seed=Ngoc" className="w-full h-full object-cover" />
        </div>
      )}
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
