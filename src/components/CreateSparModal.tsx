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
  const [myRole, setMyRole] = useState<"Debater" | "Adjudicator">("Debater");
  const [format, setFormat] = useState<RuleFormatType>("BP");
  const [targetLevel, setTargetLevel] = useState<CompetitorLevelType>("Open");
  const [dateInput, setDateInput] = useState(todayDMY());
  const [dateError, setDateError] = useState("");
  const [time, setTime] = useState("20:00");
  const [motion, setMotion] = useState("");
  const [judgeLevel, setJudgeLevel] = useState("");
  // mutation.isPending now managed by mutation.isPending
  const [alert, setAlert] = useState<{
    type: "info" | "error" | "confirm";
    message: string;
  } | null>(null);

  // Invitations
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<
    { userId: string; username: string; fullName: string; avatarURL: string }[]
  >([]);
  const [isSearching, setIsSearching] = useState(false);
  const [invitedUsers, setInvitedUsers] = useState<InvitedUser[]>([]);

  const timeOptions = useMemo(() => {
    const times = [];
    for (let i = 8; i < 24; i++) {
      times.push(`${String(i).padStart(2, "0")}:00`);
      if (i < 23) times.push(`${String(i).padStart(2, "0")}:30`);
    }
    times.push("23:30");
    return times;
  }, []);

  // Search users with debounce
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await request(
          "GET",
          `/users/search?q=${encodeURIComponent(searchQuery)}`,
        );
        const data = await handleResponse<
          {
            userId: string;
            username: string;
            fullName: string;
            avatarURL: string;
          }[]
        >(res);
        setSearchResults(data.slice(0, 5));
      } catch {
        /* ignore */
      }
      setIsSearching(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleDateChange = (val: string) => {
    setDateInput(val);
    setDateError(isValidDMY(val) ? "" : "Invalid date. Use DD/MM/YYYY");
  };

  const handleInvite = (
    user: (typeof searchResults)[0],
    role: "Debater" | "Judge",
  ) => {
    if (invitedUsers.find((u) => u.username === user.username)) return;
    setInvitedUsers([
      ...invitedUsers,
      {
        userId: user.userId,
        username: user.username,
        role,
        avatarUrl: avatarUrlFromApi(user.avatarURL),
      },
    ]);
    setSearchQuery("");
  };

  const handleEmailInvite = () => {
    const email = searchQuery.trim();
    if (!isValidEmail(email)) return;
    if (invitedUsers.find((u) => u.email === email)) return;
    setInvitedUsers([
      ...invitedUsers,
      { email, role: "Debater" },
    ]);
    setSearchQuery("");
  };

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: CreateSparPayload) => {
      return createSpar(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["spars"] });
      setAlert({ type: "confirm", message: "Spar created successfully!" });
      setTimeout(() => onCreated(), 800);
    },
    onError: (err) => {
      const msg = err instanceof ApiException ? err.message : "Failed to create spar. Please try again.";
      setAlert({ type: "error", message: msg });
    },
  });

  const handleSubmit = () => {
    setAlert(null);
    if (!roomName.trim()) { setAlert({ type: "error", message: "Room name is required." }); return; }
    if (dateError || !isValidDMY(dateInput)) { setAlert({ type: "error", message: "Please enter a valid date in DD/MM/YYYY format." }); return; }

    const ruleMap: Record<string, string> = { BP: "bp", WSDC: "wsdc" };
    const levelMap: Record<string, string> = { Novice: "novice", Open: "open", Pro: "pro" };
    const jLevelMap: Record<string, string> = { Novice: "novice", Intermediate: "intermediate", Advanced: "advanced", Expert: "expert" };

    const invites: InviteEntry[] = invitedUsers.map((u) => {
      if (u.username) return { username: u.username };
      return { email: u.email };
    });

    mutation.mutate({
      name: roomName,
      time: `${dateInput} ${time}`,
      rule: ruleMap[format],
      role: myRole === "Adjudicator" ? "judge" : "debater",
      expectedDebaterLevel: levelMap[targetLevel],
      ...(judgeLevel && myRole !== "Adjudicator" ? { expectedJudgeLevel: jLevelMap[judgeLevel] } : {}),
      ...(motion ? { motion } : {}),
      ...(invites.length > 0 ? { invites } : {}),
    });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-primary-600/20 backdrop-blur-md"
        onClick={onClose}
      />
      <div className="relative w-full max-w-xl bg-white/95 rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-5 border-b border-primary-400/10 bg-white/50 backdrop-blur-sm">
          <div>
            <h2 className="text-2xl font-black text-primary-600 tracking-tight">
              Create Spar
            </h2>
            <p className="text-sm text-primary-400 font-medium">
              Configure match settings
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 hover:bg-primary-50 text-primary-400 rounded-full transition-all"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-8 py-6 space-y-8">
          {/* Room Name */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-primary-400 uppercase tracking-widest ml-1 block">
              Room Name <span className="text-primary-300">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                className="w-full px-5 py-3.5 bg-primary-50 border border-white rounded-2xl text-primary-600 font-bold outline-none focus:ring-2 focus:ring-primary-200 placeholder-primary-400/30 shadow-inner"
                placeholder={`${userName}'s Spar`}
              />
              <Home
                className="absolute right-5 top-1/2 -translate-y-1/2 text-primary-400/40 pointer-events-none"
                size={18}
              />
            </div>
          </div>

          {/* Role */}
          <div className="space-y-3">
            <label className="text-[10px] font-bold text-primary-400 uppercase tracking-widest ml-1 block">
              Your Role <span className="text-primary-300">*</span>
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => {
                  setMyRole("Debater");
                  setInvitedUsers([]);
                }}
                className={`p-4 rounded-2xl border-2 transition-all flex items-center justify-center gap-2 ${myRole === "Debater" ? "bg-secondary-50 border-secondary-100 text-secondary-600 shadow-md" : "bg-white/50 border-white text-primary-400 hover:bg-white"}`}
              >
                <Mic2 size={20} /> <span className="font-bold">Debater</span>
              </button>
              <button
                onClick={() => {
                  setMyRole("Adjudicator");
                  setInvitedUsers([]);
                }}
                className={`p-4 rounded-2xl border-2 transition-all flex items-center justify-center gap-2 ${myRole === "Adjudicator" ? "bg-primary-50 border-primary-300 text-primary-600 shadow-md" : "bg-white/50 border-white text-primary-400 hover:bg-white"}`}
              >
                <Gavel size={20} /> <span className="font-bold">Judge</span>
              </button>
            </div>
          </div>

          {/* Format */}
          <div>
            <label className="text-[10px] font-bold text-primary-400 uppercase tracking-widest ml-1 mb-2 block">
              Format <span className="text-primary-300">*</span>
            </label>
            <div className="relative">
              <select
                value={format}
                onChange={(e) => {
                  setFormat(e.target.value as RuleFormatType);
                  setInvitedUsers([]);
                }}
                className="w-full px-4 py-3 bg-primary-50 border border-white rounded-2xl text-primary-600 font-bold outline-none appearance-none cursor-pointer focus:ring-2 focus:ring-primary-200 shadow-sm"
              >
                {FORMATS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="absolute right-4 top-1/2 -translate-y-1/2 text-primary-400/40 pointer-events-none"
                size={16}
              />
            </div>
          </div>

          {/* Levels */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="text-[10px] font-bold text-primary-400 uppercase tracking-widest ml-1 mb-2 block">
                {myRole === "Adjudicator"
                  ? "Target Debater Level"
                  : "Team Level"}
              </label>
              <div className="relative">
                <select
                  value={targetLevel}
                  onChange={(e) =>
                    setTargetLevel(e.target.value as CompetitorLevelType)
                  }
                  className="w-full px-4 py-3 bg-primary-50 border border-white rounded-2xl text-primary-600 font-bold outline-none appearance-none cursor-pointer focus:ring-2 focus:ring-primary-200 shadow-sm"
                >
                  {COMPETITOR_LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-primary-400/40 pointer-events-none"
                  size={16}
                />
              </div>
            </div>
            {myRole !== "Adjudicator" && (
              <div>
                <label className="text-[10px] font-bold text-primary-400 uppercase tracking-widest ml-1 mb-2 block">
                  Judge Level
                </label>
                <div className="relative">
                  <select
                    value={judgeLevel}
                    onChange={(e) => setJudgeLevel(e.target.value)}
                    className="w-full px-4 py-3 bg-primary-50 border border-white rounded-2xl text-primary-600 font-bold outline-none appearance-none cursor-pointer focus:ring-2 focus:ring-primary-200 shadow-sm"
                  >
                    <option value="">Any level</option>
                    {JUDGE_LEVELS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-primary-400/40 pointer-events-none"
                    size={16}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Date + Time */}
          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="text-[10px] font-bold text-primary-400 uppercase tracking-widest ml-1 mb-2 block">
                Date <span className="text-primary-300">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={dateInput}
                  onChange={(e) => handleDateChange(e.target.value)}
                  placeholder="DD/MM/YYYY"
                  maxLength={10}
                  className={`w-full px-4 py-3 bg-primary-50 border rounded-2xl text-primary-600 font-bold outline-none focus:ring-2 focus:ring-primary-200 shadow-sm placeholder-primary-400/40 ${dateError ? "border-red-400 ring-1 ring-red-200" : "border-white"}`}
                />
                <Calendar
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-primary-400/40 pointer-events-none"
                  size={16}
                />
              </div>
              {dateError && (
                <p className="text-[10px] text-red-500 ml-1 mt-1">
                  {dateError}
                </p>
              )}
            </div>
            <div>
              <label className="text-[10px] font-bold text-primary-400 uppercase tracking-widest ml-1 mb-2 block">
                Time <span className="text-primary-300">*</span>
              </label>
              <div className="relative">
                <select
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full px-4 py-3 bg-primary-50 border border-white rounded-2xl text-primary-600 font-bold outline-none appearance-none cursor-pointer focus:ring-2 focus:ring-primary-200 shadow-sm"
                >
                  {timeOptions.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <Clock
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-primary-400/40 pointer-events-none"
                  size={16}
                />
              </div>
            </div>
          </div>

          {/* Invitations */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-bold text-primary-400 uppercase tracking-widest ml-1">
                Invitations
              </label>
              <span className="text-xs font-bold text-primary-300 bg-primary-50 px-2 py-1 rounded-lg">
                {invitedUsers.length}
              </span>
            </div>
            <div className="bg-primary-50/50 rounded-2xl border border-white/60">
              <div className="py-3 text-xs font-bold flex items-center justify-center gap-2 bg-white text-primary-400 shadow-sm rounded-t-2xl border-b border-white/60">
                <Users size={14} /> Invite Users
              </div>
              <div className="p-4 space-y-4 relative">
                <div className="flex flex-wrap gap-2">
                  {invitedUsers.map((u, idx) => {
                    const key = u.username ?? u.email ?? idx;
                    const label = u.username ? `@${u.username}` : u.email;
                    return (
                      <div
                        key={key}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold border ${u.role === "Judge" ? "bg-primary-50 text-primary-300 border-primary-200" : "bg-secondary-50 text-secondary-300 border-secondary-100"}`}
                      >
                        {u.avatarUrl && (
                          <img
                            src={u.avatarUrl}
                            className="w-4 h-4 rounded-full"
                          />
                        )}
                        <span>{label}</span>
                        <span className="text-[10px] opacity-60">({u.role})</span>
                        <button
                          onClick={() =>
                            setInvitedUsers(
                              invitedUsers.filter((_, i) => i !== idx),
                            )
                          }
                          className="hover:text-red-500 ml-1"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    );
                  })}
                  {invitedUsers.length === 0 && (
                    <p className="text-xs text-primary-400/50 italic">
                      No users invited yet.
                    </p>
                  )}
                </div>

                <div className="relative group">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-400/40 group-focus-within:text-primary-300 transition-colors"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && isValidEmail(searchQuery.trim())) {
                        e.preventDefault();
                        handleEmailInvite();
                      }
                    }}
                    placeholder="Search username or type an email..."
                    className="w-full pl-9 pr-4 py-3 bg-white border border-white rounded-xl text-sm font-medium text-primary-600 outline-none focus:ring-2 focus:ring-primary-200 placeholder-primary-400/40 shadow-sm"
                  />
                  {searchQuery && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-white z-50 max-h-60 overflow-y-auto ring-1 ring-black/5">
                      {/* Email invite option */}
                      {isValidEmail(searchQuery.trim()) && !invitedUsers.find((u) => u.email === searchQuery.trim()) && (
                        <button
                          onClick={handleEmailInvite}
                          className="w-full text-left px-4 py-3 hover:bg-primary-50/30 flex items-center justify-between border-b border-primary-400/5 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center">
                              <Plus size={18} className="text-primary-400" />
                            </div>
                            <div>
                              <p className="text-sm font-bold text-primary-600">
                                Invite by email
                              </p>
                              <p className="text-xs text-primary-400">
                                {searchQuery.trim()}
                              </p>
                            </div>
                          </div>
                          <span className="px-3 py-1.5 bg-primary-50 text-primary-400 rounded-lg text-[10px] font-black">
                            Enter ↵
                          </span>
                        </button>
                      )}
                      {isSearching ? (
                        <div className="p-4 text-center text-primary-400">
                          <Activity
                            size={18}
                            className="animate-spin mx-auto"
                          />
                        </div>
                      ) : searchResults.length > 0 ? (
                        searchResults.map((u) => (
                          <div
                            key={u.username}
                            className="w-full text-left px-4 py-3 hover:bg-primary-50/30 flex items-center justify-between border-b border-primary-400/5 last:border-0 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <img
                                src={avatarUrlFromApi(u.avatarURL) || "/1.webp"}
                                className="w-10 h-10 rounded-xl shadow-sm"
                              />
                              <div>
                                <p className="text-sm font-bold text-primary-600">
                                  {u.fullName}
                                </p>
                                <p className="text-xs text-primary-400">
                                  @{u.username}
                                </p>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleInvite(u, "Debater")}
                                className="px-3 py-1.5 bg-secondary-50 text-secondary-300 rounded-lg text-[10px] font-black hover:bg-secondary-100 hover:text-white transition-all flex items-center gap-1"
                              >
                                <Plus size={12} /> Debater
                              </button>
                              <button
                                onClick={() => handleInvite(u, "Judge")}
                                className="px-3 py-1.5 bg-primary-50 text-primary-300 rounded-lg text-[10px] font-black hover:bg-primary-300 hover:text-white transition-all flex items-center gap-1"
                              >
                                <Gavel size={12} /> Judge
                              </button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-4 text-center text-xs text-primary-400/50">
                          No users found
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Motion */}
          <div className="space-y-3">
            <label className="text-[10px] font-bold text-primary-400 uppercase tracking-widest ml-1 block">
              Motion
            </label>
            <input
              type="text"
              value={motion}
              onChange={(e) => setMotion(e.target.value)}
              className="w-full px-5 py-3 bg-primary-50 border border-white rounded-2xl text-primary-600 font-medium placeholder-primary-400/30 outline-none focus:ring-2 focus:ring-primary-200 shadow-sm"
              placeholder="Enter custom motion..."
            />
          </div>
        </div>

        {/* Footer */}
        <div className=" flex flex-col gap-5 p-6 bg-white/50 backdrop-blur-sm border-t border-primary-400/10">
          {alert && (
            <AlertBadge
              type={alert.type}
              message={alert.message}
              onClose={() => setAlert(null)}
            />
          )}
          <button
            onClick={handleSubmit}
            disabled={mutation.isPending}
            className="w-full py-4 rounded-2xl bg-primary-600 text-white font-bold text-lg hover:shadow-xl hover:-translate-y-0.5 transition-all shadow-lg shadow-primary-600/20 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            <Zap size={20} className="text-accent-50" />{" "}
            {mutation.isPending ? "Creating..." : "Create Spar"}
          </button>
        </div>
      </div>
    </div>
  );
}
