import { useState, useMemo, useEffect } from "react";
import {
  X,
  Home,
  Mic2,
  Gavel,
  ChevronDown,
  Search,
  Clock,
  Zap,
  Calendar,
  Users,
  Plus,
  Activity,
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createSpar, type CreateSparPayload, type InviteEntry } from "../services/spars-api";
import { request, handleResponse, ApiException } from "../services/api-client";
import { avatarUrlFromApi } from "../utils/apiMappers";
import { AlertBadge } from "./AlertBadge";
import type {
  RuleFormatType,
  CompetitorLevelType,
  JudgeLevelType,
} from "../types";

interface InvitedUser {
  userId?: string;
  username?: string;
  email?: string;
  role: "Debater" | "Judge";
  avatarUrl?: string;
}

const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

interface Props {
  onClose: () => void;
  onCreated: () => void;
  userName: string;
}

const FORMATS: { value: RuleFormatType; label: string }[] = [
  { value: "BP", label: "British Parliamentary (BP)" },
  { value: "WSDC", label: "World Schools Debating Championship (WSDC)" },
];
const COMPETITOR_LEVELS: CompetitorLevelType[] = ["Novice", "Open", "Pro"];
const JUDGE_LEVELS: JudgeLevelType[] = [
  "Novice",
  "Intermediate",
  "Advanced",
  "Expert",
];

const isValidDMY = (dmy: string): boolean => {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(dmy)) return false;
  const [d, m, y] = dmy.split("/").map(Number);
  const date = new Date(y, m - 1, d);
  return (
    date.getFullYear() === y &&
    date.getMonth() === m - 1 &&
    date.getDate() === d
  );
};

const todayDMY = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
};

export function CreateSparModal({ onClose, onCreated, userName }: Props) {
  const [roomName, setRoomName] = useState(`${userName}'s Spar`);
  const [myRole, setMyRole] = useState<"Debater" | "Judge">("Debater");
  const [format, setFormat] = useState<RuleFormatType>("BP");
  const [targetLevel, setTargetLevel] = useState<CompetitorLevelType>("Open");
  const [dateInput, setDateInput] = useState(todayDMY());
  const [dateError, setDateError] = useState("");
  const [time, setTime] = useState("20:00");
  const [motion, setMotion] = useState("");
  const [note, setNote] = useState("");
  const [judgeLevel, setJudgeLevel] = useState("");
  const [language, setLanguage] = useState("Vietnamese");

  // Search/Invite state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [invitedUsers, setInvitedUsers] = useState<InvitedUser[]>([]);

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: CreateSparPayload) => createSpar(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["spars"] });
      onCreated();
    },
  });

  const handleSubmit = () => {
    const ruleMap: Record<string, string> = { BP: "bp", WSDC: "wsdc" };
    const levelMap: Record<string, string> = { Novice: "novice", Open: "open", Pro: "pro" };
    const invites: InviteEntry[] = invitedUsers.map((u) => u.username ? { username: u.username } : { email: u.email });

    mutation.mutate({
      name: roomName,
      time: `${dateInput} ${time}`,
      rule: ruleMap[format],
      role: myRole === "Judge" ? "judge" : "debater",
      expectedDebaterLevel: levelMap[targetLevel],
      ...(motion ? { motion } : {}),
      ...(invites.length > 0 ? { invites } : {}),
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col border border-gray-100">
        {/* Header decoration */}
        <div className="h-2 w-full bg-[#8C3A7A]" />

        <div className="p-8 space-y-8 overflow-y-auto max-h-[80vh]">
          {/* Room Name */}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">ROOM NAME</label>
            <input 
              type="text" 
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              className="w-full px-5 py-3.5 bg-white border border-gray-100 rounded-xl text-gray-800 font-bold placeholder-gray-300 outline-none focus:ring-2 focus:ring-[#8C3A7A]/20 transition-all"
              placeholder="e.g., Sunday Afternoon Practice"
            />
          </div>

          {/* Invitations */}
          <div className="space-y-4">
             <div className="flex items-center gap-4">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">INVITATIONS</label>
                <span className="px-3 py-1 bg-[#FCE7EF] text-[#8C3A7A] text-[10px] font-black rounded-full">{invitedUsers.length}/7</span>
                <div className="flex -space-x-1">
                   {invitedUsers.map((u, i) => (
                      <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center overflow-hidden">
                         <img src={u.avatarUrl || `https://api.dicebear.com/7.x/notionists/svg?seed=${i}`} className="w-full h-full object-cover" />
                      </div>
                   ))}
                </div>
             </div>
             
             <div className="relative group">
                <Users size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  className="w-full pl-12 pr-4 py-3.5 bg-white border border-gray-100 rounded-xl text-sm text-gray-800 placeholder-gray-400 outline-none focus:ring-2 focus:ring-[#8C3A7A]/20"
                  placeholder="Search by username or ID..."
                />
             </div>
          </div>

          {/* Role, Date, Time Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">ROLE</label>
                <div className="flex bg-gray-50 rounded-xl p-1 h-[52px]">
                   <button 
                     onClick={() => setMyRole("Debater")}
                     className={`flex-1 flex items-center justify-center rounded-lg text-sm font-bold transition-all ${myRole === "Debater" ? "bg-[#8C3A7A] text-white shadow-md" : "text-gray-400 hover:text-gray-600"}`}
                   >
                     Debater
                   </button>
                   <button 
                     onClick={() => setMyRole("Judge")}
                     className={`flex-1 flex items-center justify-center rounded-lg text-sm font-bold transition-all ${myRole === "Judge" ? "bg-[#8C3A7A] text-white shadow-md" : "text-gray-400 hover:text-gray-600"}`}
                   >
                     Judge
                   </button>
                </div>
             </div>
             <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">DATE</label>
                <div className="relative">
                   <Calendar size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                   <input type="text" value={dateInput} onChange={(e) => setDateInput(e.target.value)} className="w-full pl-12 pr-4 py-3.5 bg-white border border-gray-100 rounded-xl text-sm font-bold text-gray-800 outline-none" placeholder="mm/dd/yyyy" />
                </div>
             </div>
             <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">TIME</label>
                <div className="relative">
                   <Clock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                   <input type="text" value={time} onChange={(e) => setTime(e.target.value)} className="w-full pl-12 pr-4 py-3.5 bg-white border border-gray-100 rounded-xl text-sm font-bold text-gray-800 outline-none" placeholder="--:--" />
                </div>
             </div>
          </div>

          {/* Format, Level, Language Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">FORMAT</label>
                <select value={format} onChange={(e) => setFormat(e.target.value as any)} className="w-full px-4 py-3.5 bg-white border border-gray-100 rounded-xl text-sm font-bold text-gray-800 outline-none appearance-none cursor-pointer">
                   <option value="BP">BP</option>
                   <option value="WSDC">WSDC</option>
                </select>
             </div>
             <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">LEVEL</label>
                <select value={targetLevel} onChange={(e) => setTargetLevel(e.target.value as any)} className="w-full px-4 py-3.5 bg-white border border-gray-100 rounded-xl text-sm font-bold text-gray-800 outline-none appearance-none cursor-pointer">
                   <option value="Novice">Novice</option>
                   <option value="Open">Intermediate</option>
                   <option value="Pro">Pro</option>
                </select>
             </div>
             <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">LANGUAGE</label>
                <select value={language} onChange={(e) => setLanguage(e.target.value)} className="w-full px-4 py-3.5 bg-white border border-gray-100 rounded-xl text-sm font-bold text-gray-800 outline-none appearance-none cursor-pointer">
                   <option value="Vietnamese">Vietnamese</option>
                   <option value="English">English</option>
                </select>
             </div>
          </div>

          {/* Motion & Note */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">MOTION</label>
                <textarea 
                  value={motion}
                  onChange={(e) => setMotion(e.target.value)}
                  className="w-full px-4 py-3.5 bg-white border border-gray-100 rounded-xl text-sm font-medium text-gray-800 outline-none focus:ring-2 focus:ring-[#8C3A7A]/20 h-24"
                  placeholder="..."
                />
             </div>
             <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">NOTE TO PARTICIPANTS (OPTIONAL)</label>
                <div className="relative h-24">
                   <textarea 
                     value={note}
                     onChange={(e) => setNote(e.target.value)}
                     className="w-full px-4 py-3.5 bg-white border border-gray-100 rounded-xl text-sm font-medium text-gray-800 outline-none focus:ring-2 focus:ring-[#8C3A7A]/20 h-full"
                     placeholder="..."
                   />
                   <img src="https://api.dicebear.com/7.x/notionists/svg?seed=Ngoc" className="absolute bottom-3 right-3 w-6 h-6 rounded-full border border-white shadow-sm" alt="Me" />
                </div>
             </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-8 bg-[#8C3A7A] flex items-center justify-between gap-6">
           <button 
             onClick={onClose}
             className="px-8 py-3 bg-white/20 text-white rounded-lg font-bold text-sm hover:bg-white/30 transition-all border border-white/30"
           >
             Cancel
           </button>
           <button 
             onClick={handleSubmit}
             disabled={mutation.isPending}
             className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#FCE7EF] text-[#8C3A7A] rounded-lg font-bold text-sm hover:bg-white transition-all shadow-lg"
           >
             <Zap size={16} fill="currentColor" />
             {mutation.isPending ? "Starting..." : "Start Matching"}
           </button>
        </div>
      </div>
    </div>
  );
}

