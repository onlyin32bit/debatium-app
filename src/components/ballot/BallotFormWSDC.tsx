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

const WSDC_TEAMS = ["Proposition", "Opposition"] as const;
type WSDCTeam = typeof WSDC_TEAMS[number];

const TEAM_META: Record<WSDCTeam, { colorClass: string; bgGradient: string; textColor: string }> = {
  Proposition: { colorClass: "bg-primary-600", bgGradient: "from-primary-600 to-primary-500", textColor: "text-white" },
  Opposition: { colorClass: "bg-secondary-600", bgGradient: "from-secondary-400 to-secondary-300", textColor: "text-white" },
};

const SPEAKER_POSITIONS = ["Speaker 1 (Substantive)", "Speaker 2 (Substantive)", "Speaker 3 (Substantive)"];

function roundHalf(n: number) {
  return Math.round(n * 2) / 2;
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function ScoreStepper({ value, onChange, min, max }: { value: number; onChange: (v: number) => void; min: number; max: number }) {
  const [raw, setRaw] = useState(value.toFixed(1));

  useEffect(() => { setRaw(value.toFixed(1)); }, [value]);

  const commit = (str: string) => {
    const parsed = parseFloat(str);
    if (isNaN(parsed)) { setRaw(value.toFixed(1)); return; }
    const snapped = roundHalf(clamp(parsed, min, max));
    onChange(snapped);
    setRaw(snapped.toFixed(1));
  };

  const decrement = () => { onChange(Math.max(min, roundHalf(value - 0.5))); };
  const increment = () => { onChange(Math.min(max, roundHalf(value + 0.5))); };

  return (
    <div
      className="flex items-center rounded-xl overflow-hidden shrink-0"
      style={{ background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.25)" }}
    >
      <button
        type="button"
        onClick={decrement}
        disabled={value <= min}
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
        disabled={value >= max}
        className="px-2.5 py-2 hover:bg-white/20 transition-colors text-white disabled:opacity-30"
      >
        <ChevronUp size={14} />
      </button>
    </div>
  );
}

type SpeakerState = { userId: string; score: number; reason: string };
type ReplyState = { userId: string; score: number } | null;
type TeamState = { speakers: SpeakerState[]; reply: ReplyState; teamFeedback: string };

function initTeams(debaters: Debater[]): Record<WSDCTeam, TeamState> {
  const DEFAULT_SCORE = 75;
  const prop = debaters.slice(0, 3);
  const opp = debaters.slice(3, 6);
  const makeSpk = (d: Debater | undefined) => ({ userId: d?.userId || "", score: DEFAULT_SCORE, reason: "" });
  return {
    Proposition: { speakers: [makeSpk(prop[0]), makeSpk(prop[1]), makeSpk(prop[2])], reply: null, teamFeedback: "" },
    Opposition: { speakers: [makeSpk(opp[0]), makeSpk(opp[1]), makeSpk(opp[2])], reply: null, teamFeedback: "" },
  };
}

export function BallotFormWSDC({ sparId, motion, debaters, judgeRole, onSubmit, isSubmitting }: Props) {
  const [teams, setTeams] = useState<Record<WSDCTeam, TeamState>>(() => initTeams(debaters));
  const [rfd, setRfd] = useState("");
  const [error, setError] = useState<string | null>(null);

  const teamTotals = useMemo(() => {
    const result: Record<WSDCTeam, number> = { Proposition: 0, Opposition: 0 };
    for (const key of WSDC_TEAMS) {
      result[key] = teams[key].speakers.reduce((sum, s) => sum + s.score, 0)
        + (teams[key].reply?.score || 0);
    }
    return result;
  }, [teams]);

  const hasTie = useMemo(() => teamTotals.Proposition === teamTotals.Opposition, [teamTotals]);

  const allAssigned = useMemo(() => {
    const allIds = WSDC_TEAMS.flatMap(k => teams[k].speakers.map(s => s.userId));
    return allIds.every(Boolean) && new Set(allIds).size === allIds.length;
  }, [teams]);

  const isValid = allAssigned && !hasTie;

  const updateSpeaker = (team: WSDCTeam, idx: number, field: keyof SpeakerState, value: string | number) => {
    setTeams(prev => ({
      ...prev,
      [team]: {
        ...prev[team],
        speakers: prev[team].speakers.map((s, i) => i === idx ? { ...s, [field]: value } : s),
      },
    }));
  };

  const toggleReply = (team: WSDCTeam) => {
    setTeams(prev => ({
      ...prev,
      [team]: {
        ...prev[team],
        reply: prev[team].reply ? null : { userId: prev[team].speakers[0]?.userId || "", score: 35 },
      },
    }));
  };

  const updateReply = (team: WSDCTeam, field: "userId" | "score", value: string | number) => {
    setTeams(prev => ({
      ...prev,
      [team]: { ...prev[team], reply: { ...(prev[team].reply!), [field]: value } },
    }));
  };

  const handleSubmit = async () => {
    setError(null);
    if (!allAssigned) { setError("Please assign all debaters to their positions."); return; }
    if (hasTie) { setError("Tied scores — adjust to produce a clear winner."); return; }

    const teamsPayload: Record<string, BallotSpeakerPayload[]> = {};
    const replyPayload: Record<string, BallotSpeakerPayload> = {};
    const teamFeedbacksPayload: Record<string, string> = {};
    for (const key of WSDC_TEAMS) {
      teamsPayload[key] = teams[key].speakers.map(s => ({
        userId: s.userId,
        score: s.score,
        ...(s.reason.trim() ? { reason: s.reason.trim() } : {}),
      }));
      if (teams[key].reply) {
        replyPayload[key] = { userId: teams[key].reply!.userId, score: teams[key].reply!.score };
      }
      if (teams[key].teamFeedback.trim()) {
        teamFeedbacksPayload[key] = teams[key].teamFeedback.trim();
      }
    }
    const hasTeamFeedbacks = Object.keys(teamFeedbacksPayload).length > 0;
    try {
      await onSubmit({
        sparId,
        teams: teamsPayload,
        replySpeeches: Object.keys(replyPayload).length ? replyPayload : undefined,
        ...(hasTeamFeedbacks ? { teamFeedbacks: teamFeedbacksPayload } : {}),
        ...(rfd.trim() ? { rfd: rfd.trim() } : {}),
      });
    } catch (err: any) {
      setError(err?.message || "Failed to submit ballot.");
    }
  };

  const usedInTeam = (team: WSDCTeam) => new Set(teams[team].speakers.map(s => s.userId));

  return (
    <div className="min-h-screen bg-primary-50/30">
      {/* Header */}
      <div className="bg-white border-b border-neutral-100 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-black text-primary-600">Ballot Submission (WSDC)</h1>
            {motion && (
              <p className="text-xs text-primary-400 font-medium truncate mt-0.5">Motion: {motion}</p>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        {/* 2-column team layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {WSDC_TEAMS.map((teamKey) => {
            const meta = TEAM_META[teamKey];
            const teamData = teams[teamKey];
            const total = teamTotals[teamKey];
            const isWinner = !hasTie && total > teamTotals[teamKey === "Proposition" ? "Opposition" : "Proposition"];
            const speakerIds = usedInTeam(teamKey);

            return (
              <div key={teamKey} className={`rounded-2xl overflow-hidden text-white shadow-lg bg-linear-to-br ${meta.bgGradient}`}>
                {/* Team header */}
                <div className="px-5 py-4 bg-black/20 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ClipboardList size={14} className="opacity-70" />
                    <span className="text-xs font-black uppercase tracking-wider">{teamKey}</span>
                    {isWinner && <span className="px-2 py-0.5 bg-white/20 rounded-full text-[9px] font-black uppercase">Winner</span>}
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] opacity-60 uppercase">Total Score</p>
                    <p className="text-2xl font-black">{total.toFixed(1)}</p>
                  </div>
                </div>

                <div className="p-4 space-y-4">
                  {/* Speakers */}
                  {teamData.speakers.map((speaker, idx) => {
                    const availableDebaters = debaters.filter(d => !speakerIds.has(d.userId) || d.userId === speaker.userId);
                    return (
                      <div key={idx} className="space-y-1.5">
                        <p className="text-[9px] font-black uppercase tracking-widest opacity-60">{SPEAKER_POSITIONS[idx]}</p>
                        <p className="text-[10px] opacity-50 uppercase tracking-wider">Score (60-80)</p>
                        <div className="flex items-center gap-2">
                          <select
                            value={speaker.userId}
                            onChange={(e) => updateSpeaker(teamKey, idx, "userId", e.target.value)}
                            className="flex-1 bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-sm font-bold text-white focus:outline-none focus:border-white/40 transition-colors appearance-none"
                          >
                            <option value="" className="bg-primary-900 text-white">Select speaker...</option>
                            {availableDebaters.map(d => (
                              <option key={d.userId} value={d.userId} className="bg-primary-900 text-white">{d.name}</option>
                            ))}
                          </select>
                          <ScoreStepper value={speaker.score} onChange={(v) => updateSpeaker(teamKey, idx, "score", v)} min={60} max={80} />
                        </div>
                        <input
                          type="text"
                          value={speaker.reason}
                          onChange={(e) => updateSpeaker(teamKey, idx, "reason", e.target.value)}
                          placeholder="Personal feedback (optional)"
                          className="w-full bg-white/10 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-white/30 focus:outline-none focus:border-white/30 transition-colors"
                        />
                      </div>
                    );
                  })}

                  {/* Reply Speech */}
                  <div className={`rounded-xl p-3 transition-colors ${teamData.reply ? "bg-pink-500/20 border border-pink-300/30" : "bg-white/5 border border-white/10"}`}>
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-[9px] font-black uppercase tracking-widest text-pink-200">Reply Speech</p>
                      <button
                        type="button"
                        onClick={() => toggleReply(teamKey)}
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-lg transition-colors ${teamData.reply ? "bg-pink-400/30 text-pink-100 hover:bg-pink-400/40" : "bg-white/10 text-white/60 hover:bg-white/20"}`}
                      >
                        {teamData.reply ? "Remove" : "+ Add Reply"}
                      </button>
                    </div>
                    {teamData.reply && (
                      <>
                        <p className="text-[9px] opacity-50 uppercase tracking-wider mb-1.5">Score (30-40)</p>
                        <div className="flex items-center gap-2">
                          <select
                            value={teamData.reply.userId}
                            onChange={(e) => updateReply(teamKey, "userId", e.target.value)}
                            className="flex-1 bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-sm font-bold text-white focus:outline-none appearance-none"
                          >
                            {teamData.speakers.filter(s => s.userId).map(s => {
                              const d = debaters.find(d => d.userId === s.userId);
                              return d ? <option key={d.userId} value={d.userId} className="bg-primary-900">{d.name}</option> : null;
                            })}
                          </select>
                          <ScoreStepper value={teamData.reply.score} onChange={(v) => updateReply(teamKey, "score", v)} min={30} max={40} />
                        </div>
                      </>
                    )}
                  </div>

                  {/* Team feedback */}
                  <div className="pt-2 border-t border-white/10">
                    <p className="text-[9px] font-black uppercase tracking-widest opacity-60 mb-1.5">Team Feedback</p>
                    <textarea
                      value={teamData.teamFeedback}
                      onChange={(e) => setTeams(prev => ({ ...prev, [teamKey]: { ...prev[teamKey], teamFeedback: e.target.value } }))}
                      placeholder="General comments on team performance..."
                      rows={2}
                      className="w-full bg-white/10 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-white/30 focus:outline-none focus:border-white/30 transition-colors resize-none"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* RFD */}
        <div className="bg-white rounded-2xl p-6 border border-primary-400/10 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <ClipboardList size={16} className="text-primary-300" />
            <h3 className="font-black text-primary-600 text-sm">Reason for Decision (RFD)</h3>
          </div>
          <textarea
            value={rfd}
            onChange={(e) => setRfd(e.target.value)}
            placeholder="Outline your key reasons for awarding the win..."
            rows={5}
            className="w-full px-4 py-3 bg-primary-50/30 border border-primary-400/10 rounded-xl text-sm text-primary-600 placeholder-primary-400/30 focus:outline-none focus:border-primary-300/40 transition-colors resize-none"
          />
        </div>

        {error && (
          <div className="flex items-center gap-2 bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm font-medium">
            <AlertCircle size={16} className="shrink-0" /> {error}
          </div>
        )}
        {hasTie && (
          <div className="flex items-center gap-2 bg-amber-50 text-amber-700 px-4 py-3 rounded-xl text-sm font-medium">
            <AlertCircle size={16} className="shrink-0" /> Scores are tied — adjust to determine a winner.
          </div>
        )}
      </div>

      {/* Sticky footer */}
      <div className="sticky bottom-0 bg-white/95 backdrop-blur-md border-t border-neutral-100 py-4 px-6 z-10">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isValid ? "bg-accent-400" : "bg-amber-400"}`} />
            <span className={`text-xs font-bold ${isValid ? "text-accent-500" : "text-amber-600"}`}>
              {isValid ? "Ballot Valid" : "Ballot Invalid"}
            </span>
          </div>
          <span className="text-[10px] font-bold text-primary-400/60 uppercase tracking-wider">{judgeRole}</span>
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
