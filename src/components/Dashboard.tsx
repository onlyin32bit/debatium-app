import { useState, useEffect } from "react";
import { SlidersHorizontal, Filter, Trash2, ChevronLeft, ChevronRight, Activity } from "lucide-react";
import { MatchCard, type MatchData } from "./MatchCard";

interface Props {
  discoverMatches: MatchData[];
  myMatches: MatchData[];
  historyMatches: MatchData[];
  currentUsername?: string;
  isLoading?: boolean;
  onRefresh?: () => void;
  onViewDetails?: (matchId: string) => void;
  onRequestJoin?: (id: string, role: "Debater" | "Judge") => void;
  onQuit?: (id: string) => void;
  onCancel?: (id: string) => void;
  onEdit?: (matchId: string) => void;
  onInvite?: (sparId: string, userId: string, role: string) => void;
  onAcceptRequest?: (sparId: string, targetUserId: string) => void;
  onDeclineRequest?: (sparId: string, targetUserId: string) => void;
  onKick?: (sparId: string, targetUserId: string) => void;
  onEvaluate?: (sparId: string) => void;
  onStartDebate?: (sparId: string) => void;
  onStartEvaluation?: (sparId: string) => void;
}

type ViewMode = "Discover" | "My Spars" | "History";
type FormatFilter = "BP" | "WSDC";
type LevelFilter = "Novice" | "Open" | "Pro";

const ITEMS_PER_PAGE = 15;

export function Dashboard({
  discoverMatches, myMatches, historyMatches,
  currentUsername, isLoading, onRefresh, onViewDetails,
  onRequestJoin, onQuit, onCancel, onEdit, onInvite, onAcceptRequest, onDeclineRequest, onKick, onEvaluate, onStartDebate, onStartEvaluation,
}: Props) {
  const [viewMode, setViewMode] = useState<ViewMode>("Discover");
  const [isFilterExpanded, setIsFilterExpanded] = useState(false);
  const [selectedFormats, setSelectedFormats] = useState<FormatFilter[]>([]);
  const [selectedLevels, setSelectedLevels] = useState<LevelFilter[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => { setCurrentPage(1); }, [viewMode, selectedFormats, selectedLevels, selectedStatus]);

  const sourceMatches = viewMode === "Discover" ? discoverMatches : viewMode === "History" ? historyMatches : myMatches;

  const filteredMatches = sourceMatches.filter(m => {
    if (selectedFormats.length > 0 && !selectedFormats.includes(m.format as FormatFilter)) return false;
    if (selectedLevels.length > 0 && m.competitorLevel && !selectedLevels.includes(m.competitorLevel as LevelFilter)) return false;
    if (selectedStatus.length > 0) {
      const ok = selectedStatus.some(s => {
        if (s === "Live Debates") return m.status === "Live" || m.status === "Ongoing";
        if (s === "Seeking Debaters") return m.status === "Seeking";
        if (s === "Seeking Judges") return !!m.expectedJudgeLevel && (m.judges?.length || 0) === 0;
        return false;
      });
      if (!ok) return false;
    }
    return true;
  });

  const totalPages = Math.ceil(filteredMatches.length / ITEMS_PER_PAGE);
  const displayedMatches = filteredMatches.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
  const activeFilterCount = selectedFormats.length + selectedLevels.length + selectedStatus.length;

  const toggle = <T,>(item: T, list: T[], setList: (l: T[]) => void) => {
    list.includes(item) ? setList(list.filter(i => i !== item)) : setList([...list, item]);
  };

  const clearFilters = () => { setSelectedFormats([]); setSelectedLevels([]); setSelectedStatus([]); };

  return (
    <div className="max-w-[1600px] mx-auto w-full p-6 lg:p-10 space-y-8">
      {/* View Mode Tabs + Filter Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 bg-white/60 backdrop-blur-md p-1 rounded-2xl border border-white shadow-sm">
          {(["Discover", "My Spars", "History"] as const).map(mode => (
            <button key={mode} onClick={() => setViewMode(mode)}
              className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${viewMode === mode ? "bg-primary-600 text-white shadow-md" : "text-primary-400 hover:bg-primary-50"}`}>
              {mode}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => setIsFilterExpanded(!isFilterExpanded)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${isFilterExpanded || activeFilterCount > 0 ? "bg-primary-50 text-primary-300 border-primary-300/20" : "bg-white/60 text-primary-400 border-transparent hover:bg-white"}`}>
            <SlidersHorizontal size={14} />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="bg-primary-300 text-white text-[9px] w-4 h-4 flex items-center justify-center rounded-full">{activeFilterCount}</span>
            )}
          </button>
          {onRefresh && (
            <button onClick={onRefresh} disabled={isLoading}
              className="p-2 rounded-xl text-primary-400 bg-white/60 hover:bg-white transition-all border border-transparent shadow-sm disabled:opacity-50">
              <Activity size={18} className={isLoading ? "animate-spin" : ""} />
            </button>
          )}
        </div>
      </div>

      {/* Filter Panel */}
      {isFilterExpanded && (
        <div className="bg-white/70 backdrop-blur-xl rounded-[2rem] p-8 border border-white shadow-sm">
          <div className="flex justify-between items-center pb-6 border-b border-primary-400/5 mb-6">
            <h3 className="font-bold text-primary-600 flex items-center gap-2 text-sm"><Filter size={16} /> Refine Results</h3>
            {activeFilterCount > 0 && (
              <button onClick={clearFilters} className="text-xs font-bold text-primary-300 hover:text-primary-400 flex items-center gap-1 transition-colors"><Trash2 size={12} /> Clear All</button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-3">
              <label className="text-[10px] font-bold text-primary-400/60 uppercase tracking-widest">Format</label>
              <div className="flex flex-wrap gap-2">
                {(["BP", "WSDC"] as FormatFilter[]).map(fmt => (
                  <button key={fmt} onClick={() => toggle(fmt, selectedFormats, setSelectedFormats)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${selectedFormats.includes(fmt) ? "bg-secondary-50/20 border-secondary-100 text-secondary-300" : "bg-white border-transparent text-primary-400 hover:border-secondary-100/30"}`}>
                    {fmt}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-bold text-primary-400/60 uppercase tracking-widest">Competitor Level</label>
              <div className="flex flex-wrap gap-2">
                {(["Novice", "Open", "Pro"] as LevelFilter[]).map(lvl => (
                  <button key={lvl} onClick={() => toggle(lvl, selectedLevels, setSelectedLevels)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${selectedLevels.includes(lvl) ? "bg-primary-300/10 border-primary-300 text-primary-300" : "bg-white border-transparent text-primary-400 hover:border-primary-300/30"}`}>
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-bold text-primary-400/60 uppercase tracking-widest">Status</label>
              <div className="flex flex-col gap-2">
                {["Live Debates", "Seeking Debaters", "Seeking Judges"].map(st => (
                  <button key={st} onClick={() => toggle(st, selectedStatus, setSelectedStatus)}
                    className={`px-3 py-2 rounded-lg text-xs font-bold border text-left flex items-center gap-2 transition-all ${selectedStatus.includes(st) ? "bg-accent-50/20 border-accent-50 text-accent-400" : "bg-white border-transparent text-primary-400 hover:bg-primary-50"}`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${selectedStatus.includes(st) ? "bg-accent-50" : "bg-neutral-200"}`} />
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Match Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {displayedMatches.map(match => (
          <MatchCard
            key={match.id}
            match={match}
            currentUsername={currentUsername}
            onRequestJoin={onRequestJoin}
            onQuit={() => onQuit?.(match.id)}
            onCancel={() => onCancel?.(match.id)}
            onViewDetails={() => onViewDetails?.(match.id)}
            onEdit={() => onEdit?.(match.id)}
            onInvite={onInvite}
            onAcceptRequest={onAcceptRequest}
            onDeclineRequest={onDeclineRequest}
            onKick={onKick}
            onEvaluate={() => onEvaluate?.(match.id)}
            onStartDebate={() => onStartDebate?.(match.id)}
            onStartEvaluation={() => onStartEvaluation?.(match.id)}
          />
        ))}
        {filteredMatches.length === 0 && (
          <div className="col-span-full text-center py-24 bg-white/40 rounded-[2.5rem] border border-dashed border-primary-400/20">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-6 text-primary-400 shadow-sm">
              {isLoading ? <Activity size={24} className="animate-spin" /> : <SlidersHorizontal size={24} />}
            </div>
            <h3 className="text-primary-600 font-bold text-lg mb-2">{isLoading ? "Loading spars..." : "No matches found"}</h3>
            <p className="text-primary-400 text-sm font-medium mb-6">{isLoading ? "Syncing the latest spars." : "Adjust your filters or create a new room."}</p>
            {activeFilterCount > 0 && (
              <button onClick={clearFilters} className="px-6 py-2.5 bg-primary-600 text-white rounded-xl text-xs font-bold hover:bg-primary-500 transition-colors">Clear Filters</button>
            )}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 pt-4">
          <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}
            className="p-3 bg-white hover:bg-primary-50 rounded-full shadow-sm disabled:opacity-50 disabled:cursor-not-allowed text-primary-600 transition-colors">
            <ChevronLeft size={18} />
          </button>
          <span className="text-xs font-bold text-primary-400">Page {currentPage} of {totalPages}</span>
          <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}
            className="p-3 bg-white hover:bg-primary-50 rounded-full shadow-sm disabled:opacity-50 disabled:cursor-not-allowed text-primary-600 transition-colors">
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
