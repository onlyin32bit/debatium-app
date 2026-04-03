import { Trophy, Plus, X, Mic2, CheckCircle2 } from "lucide-react";
import type { TournamentEntry, RoleType, RankType, RuleFormatType, AchievementType, ValidationErrors, DebaterDetails, JudgeDetails } from "../types";

interface Props {
  entries: TournamentEntry[];
  onChange: (entries: TournamentEntry[]) => void;
  errors: ValidationErrors["experience"];
}

const RULES: RuleFormatType[] = ["BP", "WSDC"];
const RANKS: RankType[] = ["Trainee", "Panel", "Chair"];
const ACHIEVEMENTS: AchievementType[] = ["Octo Finalist", "Quarter Finalist", "Semi Finalist", "Runner-up", "Champion"];
const YEARS = Array.from({ length: 27 }, (_, i) => 2000 + i).reverse();

export function Experience({ entries, onChange, errors }: Props) {
  const addTournament = () => {
    if (entries.length >= 20) return;
    onChange([...entries, { name: "", year: 2026, role: "Debater", scale: 4, rule: "BP", debaterDetails: {} }]);
  };

  const removeTournament = (index: number) => onChange(entries.filter((_, i) => i !== index));

  const updateEntry = (index: number, updates: Partial<TournamentEntry>) => {
    onChange(entries.map((e, i) => {
      if (i !== index) return e;
      const updated = { ...e, ...updates };
      if (updates.role !== undefined) {
        if (updates.role === "Debater") { updated.debaterDetails = updated.debaterDetails || {}; delete updated.judgeDetails; }
        else { updated.judgeDetails = updated.judgeDetails || { rounds: 1, highestRank: "Trainee" }; delete updated.debaterDetails; }
      }
      return updated;
    }));
  };

  const updateDebaterDetails = (index: number, updates: Partial<DebaterDetails>) => {
    updateEntry(index, { debaterDetails: { ...entries[index].debaterDetails, ...updates } });
  };

  const updateJudgeDetails = (index: number, updates: Partial<JudgeDetails>) => {
    const e = entries[index];
    updateEntry(index, { judgeDetails: { rounds: e.judgeDetails?.rounds ?? 1, highestRank: e.judgeDetails?.highestRank ?? "Trainee", ...updates } });
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-primary-50 rounded-2xl text-primary-300 shadow-sm"><Trophy size={24} /></div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold text-primary-600 tracking-tight">Experience</h2>
              <span className="text-sm font-medium text-primary-400 bg-primary-50 px-2 py-0.5 rounded-lg border border-white">(Optional)</span>
            </div>
            <p className="text-sm text-primary-400/70">Tournament history & achievements</p>
          </div>
        </div>
        <span className="text-sm font-bold text-primary-400 bg-white/60 px-4 py-2 rounded-xl shadow-sm">{entries.length} / 20</span>
      </div>

      <div className="space-y-6">
        {entries.map((entry, index) => {
          const entryErrors = errors[entry.id || String(index)] || {};
          const isDebater = entry.role === "Debater";
          const isJudge = !!(entry.role && entry.role.includes("Adjudicator"));
          const showRounds = isJudge && (entry.judgeDetails?.highestRank === "Panel" || entry.judgeDetails?.highestRank === "Chair");

          return (
            <div key={entry.id || index} className="relative bg-white/90 rounded-[2rem] p-8 shadow-lg shadow-primary-600/5 transition-all hover:shadow-xl hover:-translate-y-1">
              <button onClick={() => removeTournament(index)} className="absolute top-6 right-6 p-2 rounded-full text-primary-400/50 hover:bg-primary-50 hover:text-primary-300 transition-colors"><X size={20} /></button>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-x-8 gap-y-6">
                <div className="md:col-span-12 mb-2"><h3 className="text-sm font-bold text-primary-400 uppercase tracking-widest mb-4">Tournament Details</h3></div>

                <div className="md:col-span-8 space-y-2">
                  <label className="text-sm font-semibold text-primary-400 ml-1">Tournament Name</label>
                  <input type="text" maxLength={200} value={entry.name} onChange={(e) => updateEntry(index, { name: e.target.value })}
                    className={`w-full px-5 py-3.5 bg-primary-50 border text-primary-600 ${entryErrors.name ? "border-red-400 bg-red-50/50" : "border-white"} rounded-2xl focus:ring-2 focus:ring-primary-200 outline-none placeholder-primary-400/30 font-medium transition-all`}
                    placeholder="e.g. Vietnam Open 2024" />
                  {entryErrors.name && <p className="text-xs text-red-500 font-medium ml-1">{entryErrors.name}</p>}
                </div>

                <div className="md:col-span-4 space-y-2">
                  <label className="text-sm font-semibold text-primary-400 ml-1">Year</label>
                  <div className="relative">
                    <select value={entry.year} onChange={(e) => updateEntry(index, { year: Number(e.target.value) })}
                      className="w-full px-5 py-3.5 bg-primary-50 border border-white text-primary-600 rounded-2xl focus:ring-2 focus:ring-primary-200 outline-none appearance-none cursor-pointer font-medium">
                      {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"><ChevronDownIcon /></div>
                  </div>
                </div>

                <div className="md:col-span-6 space-y-2">
                  <label className="text-sm font-semibold text-primary-400 ml-1">Scale (Teams)</label>
                  <input type="number" min={4} max={500} value={entry.scale || ""} onChange={(e) => updateEntry(index, { scale: Number(e.target.value) })}
                    className="w-full px-5 py-3.5 bg-primary-50 border border-white text-primary-600 rounded-2xl focus:ring-2 focus:ring-primary-200 outline-none font-medium" />
                </div>

                <div className="md:col-span-6 space-y-2">
                  <label className="text-sm font-semibold text-primary-400 ml-1">Format</label>
                  <div className="relative">
                    <select value={entry.rule} onChange={(e) => updateEntry(index, { rule: e.target.value as RuleFormatType })}
                      className="w-full px-5 py-3.5 bg-primary-50 border border-white text-primary-600 rounded-2xl focus:ring-2 focus:ring-primary-200 outline-none appearance-none cursor-pointer font-medium">
                      {RULES.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"><ChevronDownIcon /></div>
                  </div>
                </div>

                <div className="md:col-span-12 mt-4">
                  <h3 className="text-sm font-bold text-primary-400 uppercase tracking-widest mb-4">Your Role (Select One)</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button onClick={() => updateEntry(index, { role: "Debater" })}
                      className={`relative p-4 rounded-2xl border-2 text-left transition-all ${isDebater ? "border-secondary-100 bg-secondary-50 text-secondary-600 shadow-md" : "border-transparent bg-primary-50 hover:bg-white text-primary-400"}`}>
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl ${isDebater ? "bg-secondary-100 text-white" : "bg-gray-200 text-gray-500"}`}><Mic2 size={20} /></div>
                        <span className="font-bold">Debater</span>
                        {isDebater && <CheckCircle2 size={20} className="ml-auto text-secondary-100" />}
                      </div>
                    </button>
                  </div>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {(["Independent Adjudicator", "Subsidized Adjudicator", "Invited Adjudicator"] as RoleType[]).map(jRole => (
                      <button key={jRole} onClick={() => updateEntry(index, { role: jRole })}
                        className={`px-4 py-3 rounded-xl text-xs font-bold border transition-all ${entry.role === jRole ? "bg-primary-300 text-white border-primary-300 shadow-lg shadow-primary-50" : "bg-white border-white text-primary-400 hover:border-primary-200"}`}>
                        {jRole}
                      </button>
                    ))}
                  </div>
                  {entryErrors.role && <p className="text-xs text-red-500 mt-2 font-medium">{entryErrors.role}</p>}
                </div>

                {isDebater && (
                  <div className="md:col-span-12 bg-secondary-50/50 rounded-2xl p-6 border border-secondary-100/30 mt-2">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                      <div className="md:col-span-4 space-y-2">
                        <label className="text-sm font-semibold text-secondary-300 ml-1">Breaking Rank (1–16)</label>
                        <input type="number" min={1} max={16} value={entry.debaterDetails?.breakingRank || ""} placeholder="e.g. 5"
                          onChange={(e) => updateDebaterDetails(index, { breakingRank: e.target.value ? Math.min(16, Math.max(1, Number(e.target.value))) : null })}
                          className="w-full px-5 py-3.5 bg-white border border-secondary-100 text-secondary-600 rounded-2xl focus:ring-2 focus:ring-secondary-100 outline-none font-medium placeholder-secondary-300/50" />
                      </div>
                      <div className="md:col-span-12 space-y-2">
                        <label className="text-sm font-semibold text-secondary-300 ml-1">Achievement</label>
                        <div className="flex flex-wrap gap-2">
                          {ACHIEVEMENTS.map(ach => (
                            <button key={ach} onClick={() => updateDebaterDetails(index, { achievement: entry.debaterDetails?.achievement === ach ? undefined : ach })}
                              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${entry.debaterDetails?.achievement === ach ? "bg-secondary-100 text-white border-secondary-100 shadow-md" : "bg-white text-secondary-300 border-white hover:border-secondary-100"}`}>
                              {ach}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {isJudge && (
                  <div className="md:col-span-12 bg-primary-50/50 rounded-2xl p-6 border border-primary-200/30 mt-2">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                      <div className="md:col-span-6 space-y-2">
                        <label className="text-sm font-semibold text-primary-600 ml-1">Highest Rank</label>
                        <div className="flex gap-2">
                          {RANKS.map(rank => (
                            <button key={rank} onClick={() => updateJudgeDetails(index, { highestRank: rank })}
                              className={`flex-1 py-3 rounded-xl text-xs font-bold border transition-all ${entry.judgeDetails?.highestRank === rank ? "bg-primary-300 text-white border-primary-300 shadow-md" : "bg-white text-primary-400 border-white hover:border-primary-200"}`}>
                              {rank}
                            </button>
                          ))}
                        </div>
                      </div>
                      {showRounds && (
                        <div className="md:col-span-6 space-y-2">
                          <label className="text-sm font-semibold text-primary-600 ml-1">Rounds <span className="text-primary-400/60 font-normal">(1–10)</span></label>
                          <input type="number" min={1} max={10} value={entry.judgeDetails?.rounds || ""}
                            onChange={(e) => updateJudgeDetails(index, { rounds: Math.min(10, Math.max(1, Number(e.target.value))) })}
                            className="w-full px-5 py-3.5 bg-white border border-primary-200 text-primary-600 rounded-2xl focus:ring-2 focus:ring-primary-200 outline-none font-medium" />
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <button onClick={addTournament} disabled={entries.length >= 20}
        className="w-full py-6 mt-6 border-2 border-dashed border-primary-300/30 bg-primary-50/50 text-primary-300 rounded-[2rem] flex items-center justify-center gap-3 hover:bg-primary-50 hover:border-primary-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed group shadow-sm">
        <div className="p-2 bg-primary-50 rounded-full text-primary-300 group-hover:scale-110 transition-transform"><Plus size={24} /></div>
        <span className="font-bold text-lg">Add Tournament Entry</span>
      </button>
    </div>
  );
}

function ChevronDownIcon() {
  return <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>;
}
