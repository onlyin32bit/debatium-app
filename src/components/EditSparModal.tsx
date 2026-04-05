import { useState } from "react";
import { X, Zap, Calendar, Clock } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateSpar, type UpdateSparPayload } from "../services/spars-api";
import { ApiException } from "../services/api-client";
import { AlertBadge } from "./AlertBadge";
import type { MatchData } from "./MatchCard";
import type { CompetitorLevelType, JudgeLevelType } from "../types";

interface Props {
  onClose: () => void;
  onUpdated: () => void;
  match: MatchData;
}

const COMPETITOR_LEVELS: CompetitorLevelType[] = ["Novice", "Open", "Pro"];
const JUDGE_LEVELS: JudgeLevelType[] = ["Novice", "Intermediate", "Advanced", "Expert"];

const isValidDMY = (dmy: string): boolean => {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(dmy)) return false;
  const [d, m, y] = dmy.split("/").map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
};

// Convert YYYY-MM-DD → DD/MM/YYYY
const toDMY = (iso?: string) => {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};

const levelMap: Record<string, string> = { Novice: "novice", Open: "open", Pro: "pro" };
const jLevelMap: Record<string, string> = { Novice: "novice", Intermediate: "intermediate", Advanced: "advanced", Expert: "expert" };
const reverseLevelMap: Record<string, string> = { novice: "Novice", open: "Open", pro: "Pro" };
const reverseJLevelMap: Record<string, string> = { novice: "Novice", intermediate: "Intermediate", advanced: "Advanced", expert: "Expert" };

export function EditSparModal({ onClose, onUpdated, match }: Props) {
  const [roomName, setRoomName] = useState(match.tournamentName);
  const [dateInput, setDateInput] = useState(toDMY(match.date));
  const [dateError, setDateError] = useState("");
  const [time, setTime] = useState(match.startTime || "20:00");
  const [motion, setMotion] = useState(match.motion || "");
  const [targetLevel, setTargetLevel] = useState<CompetitorLevelType>(
    (reverseLevelMap[match.competitorLevel?.toLowerCase() ?? ""] as CompetitorLevelType) || "Open"
  );
  const [judgeLevel, setJudgeLevel] = useState(
    reverseJLevelMap[match.expectedJudgeLevel?.toLowerCase() ?? ""] || ""
  );
  const [alert, setAlert] = useState<{ type: "info" | "error" | "confirm"; message: string } | null>(null);

  const queryClient = useQueryClient();

  const timeOptions = (() => {
    const times = [];
    for (let i = 8; i < 24; i++) {
      times.push(`${String(i).padStart(2, "0")}:00`);
      if (i < 23) times.push(`${String(i).padStart(2, "0")}:30`);
    }
    times.push("23:30");
    return times;
  })();

  const mutation = useMutation({
    mutationFn: (payload: UpdateSparPayload) => updateSpar(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["spars"] });
      setAlert({ type: "confirm", message: "Spar updated successfully!" });
      setTimeout(() => onUpdated(), 800);
    },
    onError: (err) => {
      const msg = err instanceof ApiException ? err.message : "Failed to update spar.";
      setAlert({ type: "error", message: msg });
    },
  });

  const handleSubmit = () => {
    setAlert(null);
    if (!roomName.trim()) { setAlert({ type: "error", message: "Room name is required." }); return; }
    if (dateError || !isValidDMY(dateInput)) { setAlert({ type: "error", message: "Please enter a valid date in DD/MM/YYYY format." }); return; }

    mutation.mutate({
      sparId: match.id,
      name: roomName,
      time: `${dateInput} ${time}`,
      expectedDebaterLevel: levelMap[targetLevel],
      ...(judgeLevel ? { expectedJudgeLevel: jLevelMap[judgeLevel] } : {}),
      ...(motion ? { motion } : {}),
    });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-primary-600/20 backdrop-blur-md" onClick={onClose} />
      <div className="relative w-full max-w-xl bg-white/95 rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-8 py-5 border-b border-primary-400/10 bg-white/50 backdrop-blur-sm">
          <div>
            <h2 className="text-2xl font-black text-primary-600 tracking-tight">Edit Spar</h2>
            <p className="text-sm text-primary-400 font-medium">Update match settings</p>
          </div>
          <button onClick={onClose} className="p-2.5 hover:bg-primary-50 text-primary-400 rounded-full transition-all"><X size={20} /></button>
        </div>

        <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6">
          {/* Room Name */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-primary-400 uppercase tracking-widest ml-1">Room Name</label>
            <input type="text" value={roomName} onChange={(e) => setRoomName(e.target.value)}
              className="w-full px-5 py-3.5 bg-primary-50 border border-white rounded-2xl text-primary-600 font-bold outline-none focus:ring-2 focus:ring-primary-200 shadow-inner" />
          </div>

          {/* Date + Time */}
          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="text-[10px] font-bold text-primary-400 uppercase tracking-widest ml-1 mb-2 block">Date</label>
              <div className="relative">
                <input type="text" value={dateInput} onChange={(e) => { setDateInput(e.target.value); setDateError(isValidDMY(e.target.value) ? "" : "Invalid date"); }}
                  placeholder="DD/MM/YYYY" maxLength={10}
                  className={`w-full px-4 py-3 bg-primary-50 border rounded-2xl text-primary-600 font-bold outline-none focus:ring-2 focus:ring-primary-200 shadow-sm ${dateError ? "border-red-400" : "border-white"}`} />
                <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 text-primary-400/40 pointer-events-none" size={16} />
              </div>
            </div>
            <div>
              <label className="text-[10px] font-bold text-primary-400 uppercase tracking-widest ml-1 mb-2 block">Time</label>
              <div className="relative">
                <select value={time} onChange={(e) => setTime(e.target.value)}
                  className="w-full px-4 py-3 bg-primary-50 border border-white rounded-2xl text-primary-600 font-bold outline-none appearance-none cursor-pointer focus:ring-2 focus:ring-primary-200 shadow-sm">
                  {timeOptions.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                <Clock className="absolute right-4 top-1/2 -translate-y-1/2 text-primary-400/40 pointer-events-none" size={16} />
              </div>
            </div>
          </div>

          {/* Levels */}
          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="text-[10px] font-bold text-primary-400 uppercase tracking-widest ml-1 mb-2 block">Debater Level</label>
              <select value={targetLevel} onChange={(e) => setTargetLevel(e.target.value as CompetitorLevelType)}
                className="w-full px-4 py-3 bg-primary-50 border border-white rounded-2xl text-primary-600 font-bold outline-none appearance-none cursor-pointer focus:ring-2 focus:ring-primary-200 shadow-sm">
                {COMPETITOR_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-bold text-primary-400 uppercase tracking-widest ml-1 mb-2 block">Judge Level</label>
              <select value={judgeLevel} onChange={(e) => setJudgeLevel(e.target.value)}
                className="w-full px-4 py-3 bg-primary-50 border border-white rounded-2xl text-primary-600 font-bold outline-none appearance-none cursor-pointer focus:ring-2 focus:ring-primary-200 shadow-sm">
                <option value="">Any level</option>
                {JUDGE_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>

          {/* Motion */}
          <div>
            <label className="text-[10px] font-bold text-primary-400 uppercase tracking-widest ml-1 mb-2 block">Motion</label>
            <input type="text" value={motion} onChange={(e) => setMotion(e.target.value)}
              className="w-full px-5 py-3 bg-primary-50 border border-white rounded-2xl text-primary-600 font-medium placeholder-primary-400/30 outline-none focus:ring-2 focus:ring-primary-200 shadow-sm"
              placeholder="Enter motion..." />
          </div>
        </div>

        <div className="flex flex-col gap-5 p-6 bg-white/50 backdrop-blur-sm border-t border-primary-400/10">
          {alert && <AlertBadge type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}
          <button onClick={handleSubmit} disabled={mutation.isPending}
            className="w-full py-4 rounded-2xl bg-primary-600 text-white font-bold text-lg hover:shadow-xl hover:-translate-y-0.5 transition-all shadow-lg shadow-primary-600/20 flex items-center justify-center gap-2 disabled:opacity-70">
            <Zap size={20} className="text-accent-50" />
            {mutation.isPending ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
