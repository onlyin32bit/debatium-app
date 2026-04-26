import { useState } from "react";
import { Trophy, Plus, X, Medal } from "lucide-react";
import type { TournamentEntry, RoleType, RuleFormatType, AchievementType, ValidationErrors } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface Props {
  entries: TournamentEntry[];
  onChange: (entries: TournamentEntry[]) => void;
  errors: ValidationErrors["experience"];
}

const RULES: RuleFormatType[] = ["BP", "Asian Parliamentary", "WSDC"];
const ACHIEVEMENTS: AchievementType[] = ["Octo Finalist", "Quarter Finalist", "Semi Finalist", "Runner-up", "Champion"];
const YEARS = Array.from({ length: 27 }, (_, i) => 2000 + i).reverse();

export function Experience({ entries, onChange, errors }: Props) {
  const [isAdding, setIsAdding] = useState(false);
  const [newEntry, setNewEntry] = useState<Partial<TournamentEntry>>({
    name: "",
    year: new Date().getFullYear(),
    scale: 100,
    rule: "BP",
    role: "Debater",
    debaterDetails: { achievement: undefined }
  });

  const handleAdd = () => {
    if (!newEntry.name) return; // basic validation
    onChange([...entries, newEntry as TournamentEntry]);
    setIsAdding(false);
    setNewEntry({ name: "", year: new Date().getFullYear(), scale: 100, rule: "BP", role: "Debater", debaterDetails: {} });
  };

  const removeTournament = (index: number) => onChange(entries.filter((_, i) => i !== index));

  return (
    <div className="flex flex-col md:flex-row items-start gap-8 mt-8">
      {/* Left: Calculated Level */}
      <div className="w-full md:w-64 shrink-0">
        <div className="bg-white border border-[#8C3A7A]/20 rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-10 h-10 bg-[#8C3A7A] rounded-lg flex items-center justify-center text-white shadow-md">
               <Medal size={20} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">YOUR CALCULATED LEVEL</p>
              <h3 className="text-xl font-black text-[#8C3A7A] uppercase">NOVICE</h3>
            </div>
          </div>
          <div className="flex justify-between items-center text-sm">
             <span className="text-gray-500 font-medium">Initial Elo</span>
             <span className="font-bold text-gray-900">1200 (Base)</span>
          </div>
        </div>
      </div>

      {/* Right: Tournament History */}
      <div className="flex-1 w-full space-y-4">
        <div className="flex items-center justify-between mb-2">
           <h3 className="text-lg font-bold text-gray-900">Tournament History</h3>
           <button 
             onClick={() => setIsAdding(true)}
             disabled={isAdding || entries.length >= 20}
             className="text-[#8C3A7A] text-xs font-bold flex items-center gap-1 hover:text-[#7a326a] transition-colors disabled:opacity-50"
           >
             <Plus size={14} /> Add Tournament
           </button>
        </div>

        {entries.length === 0 && !isAdding ? (
          <div className="w-full py-16 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center text-gray-400">
            <Trophy size={32} className="mb-3 text-gray-300" />
            <p className="text-sm font-medium">No tournaments added yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {entries.map((entry, index) => (
              <div key={index} className="bg-white border border-gray-200 rounded-xl p-4 flex justify-between items-center shadow-sm">
                 <div>
                    <h4 className="font-bold text-gray-900">{entry.name} <span className="text-gray-400 font-normal ml-2">{entry.year}</span></h4>
                    <p className="text-xs text-gray-500 mt-1">{entry.role} • {entry.rule} • {entry.debaterDetails?.achievement || "Participant"}</p>
                 </div>
                 <button onClick={() => removeTournament(index)} className="text-gray-400 hover:text-red-500 p-2">
                   <X size={16} />
                 </button>
              </div>
            ))}
          </div>
        )}

        <AnimatePresence>
          {isAdding && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-[#FDF8F9] border border-[#FCE7EF] rounded-xl p-6 mt-4 relative overflow-hidden"
            >
              <button onClick={() => setIsAdding(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                 <X size={20} />
              </button>
              
              <div className="flex items-center gap-2 mb-6">
                 <span className="text-[#8C3A7A]">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/></svg>
                 </span>
                 <h3 className="font-bold text-gray-900">Add Tournament Entry</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 mb-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-800 uppercase tracking-widest">TOURNAMENT NAME</label>
                  <input type="text" value={newEntry.name} onChange={e => setNewEntry({...newEntry, name: e.target.value})} className="w-full px-4 py-2.5 bg-white border border-[#8C3A7A] rounded-lg text-sm text-gray-800 outline-none" placeholder="e.g. WSDC 2025" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-800 uppercase tracking-widest">COMPETITION YEAR</label>
                  <select value={newEntry.year} onChange={e => setNewEntry({...newEntry, year: Number(e.target.value)})} className="w-full px-4 py-2.5 bg-white border border-[#8C3A7A] rounded-lg text-sm text-gray-800 outline-none appearance-none">
                     {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-800 uppercase tracking-widest">SCALE (PARTICIPATING TEAMS)</label>
                  <select value={newEntry.scale} onChange={e => setNewEntry({...newEntry, scale: Number(e.target.value)})} className="w-full px-4 py-2.5 bg-white border border-[#8C3A7A] rounded-lg text-sm text-gray-800 outline-none appearance-none">
                     <option value={100}>100</option>
                     <option value={200}>200</option>
                     <option value={300}>300+</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-800 uppercase tracking-widest">ACHIEVEMENT</label>
                  <select value={newEntry.debaterDetails?.achievement || ""} onChange={e => setNewEntry({...newEntry, debaterDetails: { achievement: e.target.value as AchievementType }})} className="w-full px-4 py-2.5 bg-white border border-[#8C3A7A] rounded-lg text-sm text-gray-800 outline-none appearance-none">
                     <option value="">Participant</option>
                     {ACHIEVEMENTS.map(a => <option key={a} value={a}>{a}</option>)}
                  </select>
                </div>
              </div>

              <div className="mb-6 space-y-2">
                 <label className="text-[10px] font-bold text-gray-800 uppercase tracking-widest">DEBATE FORMAT</label>
                 <div className="flex flex-wrap gap-2">
                    {RULES.map(r => (
                       <button key={r} onClick={() => setNewEntry({...newEntry, rule: r})} className={`px-4 py-2 text-xs font-bold rounded-full transition-colors ${newEntry.rule === r ? 'bg-[#8C3A7A] text-white' : 'bg-[#BCE6F5] text-[#1A779C] hover:bg-[#a5dced]'}`}>
                         {r === "WSDC" ? "World Schools Debate Tournament" : r}
                       </button>
                    ))}
                 </div>
              </div>

              <div className="space-y-1 mb-8">
                 <label className="text-[10px] font-bold text-gray-800 uppercase tracking-widest">PRIMARY ROLE</label>
                 <select value={newEntry.role} onChange={e => setNewEntry({...newEntry, role: e.target.value as RoleType})} className="w-full px-4 py-2.5 bg-white border border-[#8C3A7A] rounded-lg text-sm text-gray-800 outline-none appearance-none">
                     <option value="Debater">Debater (Speaker)</option>
                     <option value="Independent Adjudicator">Independent Adjudicator</option>
                 </select>
              </div>

              <div className="flex justify-end gap-4 border-t border-[#FCE7EF] pt-4">
                 <button onClick={() => setIsAdding(false)} className="px-6 py-2 text-xs font-bold text-gray-500 hover:text-gray-700">Cancel</button>
                 <button onClick={handleAdd} className="px-6 py-2 bg-[#8C3A7A] text-white text-xs font-bold rounded-lg hover:bg-[#7a326a] flex items-center gap-2 shadow-md">
                    Add to History <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                 </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
