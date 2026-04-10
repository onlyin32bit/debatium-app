import { useState, useMemo, useEffect } from "react";
import { ChevronUp, ChevronDown, AlertCircle, CheckCircle2, ClipboardList } from "lucide-react";
import type { BallotSpeakerPayload, SubmitBallotPayload } from "../../services/evaluation-api";

interface Debater {
  userId: string;
  name: string;
  avatarUrl?: string;
}

interface Props {
  sparId: string;
  motion?: string;
  debaters: Debater[];
  judgeRole: string;
  onSubmit: (payload: SubmitBallotPayload) => Promise<void>;
  isSubmitting?: boolean;
}

const BP_TEAMS = ["OG", "OO", "CG", "CO"] as const;
type BPTeam = typeof BP_TEAMS[number];

const TEAM_META: Record<BPTeam, {
  label: string;
  abbrev: string;
  positions: string[];
  bg: string;       // card background hex
  headerBg: string; // slightly darker header overlay hex
}> = {
  OG: {
    label: "Opening Government",
    abbrev: "OG",
    positions: ["Prime Minister", "Deputy Prime Minister"],
    bg: "#1E0017",
    headerBg: "#130010",
  },
  OO: {
    label: "Opening Opposition",
    abbrev: "OO",
    positions: ["Leader of Opposition", "Deputy Leader of Opposition"],
    bg: "#334155",
    headerBg: "#1e293b",
  },
  CG: {
    label: "Closing Government",
    abbrev: "CG",
    positions: ["Member of Government", "Government Whip"],
    bg: "#A22D86",
    headerBg: "#7d1f66",
  },
  CO: {
    label: "Closing Opposition",
    abbrev: "CO",
    positions: ["Member of Opposition", "Opposition Whip"],
    bg: "#94A3B8",
    headerBg: "#7b8fa6",
  },
};

const RANK_LABELS = ["1st Rank", "2nd Rank", "3rd Rank", "4th Rank"];

const MIN_SCORE = 60;
const MAX_SCORE = 80;

function roundHalf(n: number) {
  return Math.round(n * 2) / 2;
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function ScoreStepper({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [raw, setRaw] = useState(value.toFixed(1));

  // Keep raw in sync when value changes from outside (e.g. ± buttons)
  useEffect(() => { setRaw(value.toFixed(1)); }, [value]);

  const commit = (str: string) => {
    const parsed = parseFloat(str);
    if (isNaN(parsed)) { setRaw(value.toFixed(1)); return; }
    const snapped = roundHalf(clamp(parsed, MIN_SCORE, MAX_SCORE));
    onChange(snapped);
    setRaw(snapped.toFixed(1));
  };

  const decrement = () => { onChange(Math.max(MIN_SCORE, roundHalf(value - 0.5))); };
  const increment = () => { onChange(Math.min(MAX_SCORE, roundHalf(value + 0.5))); };

  return (
    <div
      className="flex items-center rounded-xl overflow-hidden shrink-0"
      style={{ background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.25)" }}
    >
      <button
        type="button"
        onClick={decrement}
        disabled={value <= MIN_SCORE}
        className="px-2.5 py-2 hover:bg-white/20 transition-colors text-white disabled:opacity-30"
      >
        <ChevronDown size={14} />
      </button>
      <input
        type="text"
        inputMode="decimal"
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
        onBlur={(e) => commit(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") commit(raw); }}
        className="w-14 text-center text-base font-black text-white bg-transparent focus:outline-none"
        style={{ caretColor: "white" }}
      />
      <button
        type="button"
        onClick={increment}
        disabled={value >= MAX_SCORE}
        className="px-2.5 py-2 hover:bg-white/20 transition-colors text-white disabled:opacity-30"
      >
        <ChevronUp size={14} />
      </button>
    </div>
  );
}

type TeamState = {
  speakers: { userId: string; score: number; reason: string }[];
  teamFeedback: string;
};

function initTeams(debaters: Debater[]): Record<BPTeam, TeamState> {
  const DEFAULT_SCORE = 75;
  return {
    OG: { speakers: [{ userId: debaters[0]?.userId || "", score: DEFAULT_SCORE, reason: "" }, { userId: debaters[1]?.userId || "", score: DEFAULT_SCORE, reason: "" }], teamFeedback: "" },
    OO: { speakers: [{ userId: debaters[2]?.userId || "", score: DEFAULT_SCORE, reason: "" }, { userId: debaters[3]?.userId || "", score: DEFAULT_SCORE, reason: "" }], teamFeedback: "" },
    CG: { speakers: [{ userId: debaters[4]?.userId || "", score: DEFAULT_SCORE, reason: "" }, { userId: debaters[5]?.userId || "", score: DEFAULT_SCORE, reason: "" }], teamFeedback: "" },
    CO: { speakers: [{ userId: debaters[6]?.userId || "", score: DEFAULT_SCORE, reason: "" }, { userId: debaters[7]?.userId || "", score: DEFAULT_SCORE, reason: "" }], teamFeedback: "" },
  };
}

export function BallotFormBP({ sparId, motion, debaters, judgeRole, onSubmit, isSubmitting }: Props) {
  const [teams, setTeams] = useState<Record<BPTeam, TeamState>>(() => initTeams(debaters));
  const [rfd, setRfd] = useState("");
  const [error, setError] = useState<string | null>(null);

  const teamTotals = useMemo(() => {
    const result: Record<BPTeam, number> = { OG: 0, OO: 0, CG: 0, CO: 0 };
    for (const key of BP_TEAMS) {
      result[key] = teams[key].speakers.reduce((sum, s) => sum + s.score, 0);
    }
    return result;
  }, [teams]);

  const sortedRanks = useMemo(() => {
    return [...BP_TEAMS].sort((a, b) => teamTotals[b] - teamTotals[a]);
  }, [teamTotals]);

  const hasTies = useMemo(() => {
    const scores = BP_TEAMS.map(k => teamTotals[k]);
    return new Set(scores).size !== scores.length;
  }, [teamTotals]);

  const allAssigned = useMemo(() => {
    const allIds = BP_TEAMS.flatMap(k => teams[k].speakers.map(s => s.userId));
    return allIds.every(Boolean) && new Set(allIds).size === allIds.length;
  }, [teams]);

  const isValid = allAssigned && !hasTies;

  const usedIds = useMemo(() => {
    return new Set(BP_TEAMS.flatMap(k => teams[k].speakers.map(s => s.userId)));
  }, [teams]);

  const updateSpeaker = (team: BPTeam, idx: number, field: "userId" | "score" | "reason", value: string | number) => {
    setTeams(prev => {
      const updated = { ...prev[team], speakers: prev[team].speakers.map((s, i) => i === idx ? { ...s, [field]: value } : s) };
      return { ...prev, [team]: updated };
    });
  };

  const updateTeamFeedback = (team: BPTeam, value: string) => {
    setTeams(prev => ({ ...prev, [team]: { ...prev[team], teamFeedback: value } }));
  };

  const handleSubmit = async () => {
    setError(null);
    if (!allAssigned) { setError("Please assign all debaters to their positions."); return; }
    if (hasTies) { setError("Scores produce a tied ranking. Adjust at least one score to break the tie."); return; }

    const teamsPayload: Record<string, BallotSpeakerPayload[]> = {};
    const teamFeedbacksPayload: Record<string, string> = {};
    for (const key of BP_TEAMS) {
      teamsPayload[key] = teams[key].speakers.map(s => ({
        userId: s.userId,
        score: s.score,
        ...(s.reason.trim() ? { reason: s.reason.trim() } : {}),
      }));
      if (teams[key].teamFeedback.trim()) {
        teamFeedbacksPayload[key] = teams[key].teamFeedback.trim();
      }
    }
    const hasTeamFeedbacks = Object.keys(teamFeedbacksPayload).length > 0;
    try {
      await onSubmit({
        sparId,
        teams: teamsPayload,
        ...(hasTeamFeedbacks ? { teamFeedbacks: teamFeedbacksPayload } : {}),
        ...(rfd.trim() ? { rfd: rfd.trim() } : {}),
      });
    } catch (err: any) {
      setError(err?.message || "Failed to submit ballot.");
    }
  };

  return (
    <div className="min-h-screen bg-primary-50/30">
      {/* Top header */}
      <div className="bg-white border-b border-neutral-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-black text-primary-600">Ballot Submission (BP)</h1>
            {motion && (
              <p className="text-xs text-primary-400 font-medium truncate mt-0.5">Motion: {motion}</p>
            )}
          </div>
          <div className="text-right shrink-0">
            <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Time Status</p>
            <div className="flex items-center gap-1.5 text-primary-500 font-bold text-sm">
              <span className="w-2 h-2 bg-primary-400 rounded-full animate-pulse" />
              LIVE
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        {/* 2×2 Team Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {BP_TEAMS.map((teamKey) => {
            const meta = TEAM_META[teamKey];
            const teamData = teams[teamKey];
            const total = teamTotals[teamKey];
            const rank = sortedRanks.indexOf(teamKey);
            const rankLabel = RANK_LABELS[rank] || "";

            return (
              <div
                key={teamKey}
                className="rounded-2xl overflow-hidden shadow-lg text-white"
                style={{ backgroundColor: meta.bg }}
              >
                {/* Header strip */}
                <div
                  className="px-5 py-3.5 flex items-center justify-between"
                  style={{ backgroundColor: meta.headerBg }}
                >
                  <div className="flex items-center gap-2.5">
                    <ClipboardList size={14} className="opacity-60" />
                    <div>
                      <span className="text-[8px] font-black opacity-50 uppercase tracking-widest block leading-none mb-0.5">{meta.abbrev}</span>
                      <span className="text-xs font-black uppercase tracking-wider">{meta.label}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-[8px] opacity-50 uppercase tracking-wider">Total</p>
                      <p className="text-2xl font-black leading-none">{total.toFixed(1)}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg text-[10px] font-black" style={{ background: "rgba(255,255,255,0.18)" }}>
                      {rankLabel}
                    </span>
                  </div>
                </div>

                {/* Body — speaker rows */}
                <div className="p-5 space-y-4">
                  {teamData.speakers.map((speaker, idx) => {
                    const posLabel = meta.positions[idx];
                    const availableDebaters = debaters.filter(d => !usedIds.has(d.userId) || d.userId === speaker.userId);

                    return (
                      <div key={idx} className="space-y-2">
                        <p className="text-[9px] font-black opacity-50 uppercase tracking-widest">{posLabel}</p>
                        <div className="flex items-center gap-2">
                          <select
                            value={speaker.userId}
                            onChange={(e) => updateSpeaker(teamKey, idx, "userId", e.target.value)}
                            className="flex-1 rounded-xl px-3 py-2.5 text-sm font-semibold text-white focus:outline-none appearance-none cursor-pointer transition-colors"
                            style={{
                              backgroundColor: "rgba(255,255,255,0.12)",
                              border: "1px solid rgba(255,255,255,0.22)",
                            }}
                          >
                            <option value="" style={{ background: "#1a1a2e", color: "#fff" }}>Select debater...</option>
                            {availableDebaters.map(d => (
                              <option key={d.userId} value={d.userId} style={{ background: "#1a1a2e", color: "#fff" }}>{d.name}</option>
                            ))}
                          </select>
                          <ScoreStepper
                            value={speaker.score}
                            onChange={(v) => updateSpeaker(teamKey, idx, "score", v)}
                          />
                        </div>
                        <input
                          type="text"
                          value={speaker.reason}
                          onChange={(e) => updateSpeaker(teamKey, idx, "reason", e.target.value)}
                          placeholder="Personal feedback (optional)"
                          className="w-full rounded-xl px-3 py-2 text-xs text-white placeholder-white/30 focus:outline-none transition-colors"
                          style={{
                            backgroundColor: "rgba(255,255,255,0.08)",
                            border: "1px solid rgba(255,255,255,0.12)",
                          }}
                        />
                      </div>
                    );
                  })}

                  {/* Team feedback */}
                  <div className="pt-3" style={{ borderTop: "1px solid rgba(255,255,255,0.12)" }}>
                    <p className="text-[9px] font-black opacity-50 uppercase tracking-widest mb-1.5">Team Feedback</p>
                    <textarea
                      value={teamData.teamFeedback}
                      onChange={(e) => updateTeamFeedback(teamKey, e.target.value)}
                      placeholder="General comments on team performance..."
                      rows={2}
                      className="w-full rounded-xl px-3 py-2 text-xs text-white placeholder-white/30 focus:outline-none transition-colors resize-none"
                      style={{
                        backgroundColor: "rgba(255,255,255,0.08)",
                        border: "1px solid rgba(255,255,255,0.12)",
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Reason for Decision */}
        <div className="bg-white rounded-2xl p-6 border border-neutral-200 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <ClipboardList size={16} className="text-primary-400" />
            <h3 className="font-black text-primary-600 text-sm">Reason for Decision (RFD)</h3>
          </div>
          <textarea
            value={rfd}
            onChange={(e) => setRfd(e.target.value)}
            placeholder="Outline your key reasons for awarding the ranks..."
            rows={5}
            className="w-full px-4 py-3 bg-primary-50/40 border border-primary-100 rounded-xl text-sm text-primary-700 placeholder-primary-300/50 focus:outline-none focus:border-primary-300 focus:bg-white transition-colors resize-none"
          />
        </div>

        {error && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-sm font-medium">
            <AlertCircle size={16} className="shrink-0" /> {error}
          </div>
        )}

        {hasTies && (
          <div className="flex items-center gap-2 bg-amber-50 border border-amber-100 text-amber-700 px-4 py-3 rounded-xl text-sm font-medium">
            <AlertCircle size={16} className="shrink-0" />
            Tied scores detected — adjust to produce a clear ranking before submitting.
          </div>
        )}

        <div className="h-4" />
      </div>

      {/* Sticky footer */}
      <div className="sticky bottom-0 bg-white border-t border-neutral-200 py-4 px-6 z-10 shadow-[0_-4px_12px_rgba(0,0,0,0.06)]">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isValid ? "bg-green-400" : "bg-amber-400"}`} />
            <span className={`text-xs font-bold ${isValid ? "text-green-600" : "text-amber-600"}`}>
              {isValid ? "Ballot Valid" : "Ballot Invalid"}
            </span>
          </div>
          <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider hidden sm:block">
            {judgeRole}
          </span>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting || !isValid}
            className="px-8 py-3 bg-primary-600 text-white rounded-xl text-sm font-black hover:bg-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg flex items-center gap-2"
          >
            {isSubmitting ? (
              <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Submitting...</>
            ) : (
              <><CheckCircle2 size={14} /> Submit Ballot</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
