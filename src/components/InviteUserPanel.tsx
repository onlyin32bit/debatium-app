import { useState, useEffect } from "react";
import { Search, Plus, Gavel, X, Activity } from "lucide-react";
import { request, handleResponse } from "../services/api-client";
import { avatarUrlFromApi } from "../utils/apiMappers";

interface Props {
  sparId: string;
  onClose: () => void;
  onInvite: (sparId: string, userId: string, role: string) => void;
}

const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export function InviteUserPanel({ sparId, onClose, onInvite }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<{ userId: string; username: string; fullName: string; avatarURL: string }[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await request("GET", `/users/search?q=${encodeURIComponent(query)}`);
        const data = await handleResponse<typeof results>(res);
        setResults(data.slice(0, 5));
      } catch { /* ignore */ }
      setSearching(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const handleInvite = (userId: string, role: string) => {
    onInvite(sparId, userId, role);
    setQuery("");
    setResults([]);
  };

  return (
    <div className="absolute inset-0 bg-white/98 z-40 p-4 flex flex-col rounded-[2rem]" onClick={(e) => e.stopPropagation()}>
      <div className="flex justify-between items-center mb-3">
        <h4 className="font-bold text-primary-600 text-xs flex items-center gap-2">
          <Plus size={14} className="text-primary-300" /> Invite Users
        </h4>
        <button onClick={onClose} className="p-1 hover:bg-neutral-50 rounded-full"><X size={14} /></button>
      </div>

      <div className="relative mb-3">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-300" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search username or email..."
          className="w-full pl-8 pr-3 py-2 bg-primary-50 border border-transparent rounded-xl text-xs text-primary-600 outline-none focus:border-primary-200 placeholder-primary-300"
          autoFocus
        />
      </div>

      <div className="flex-1 overflow-y-auto space-y-1.5">
        {/* Email invite option */}
        {isValidEmail(query.trim()) && (
          <button
            onClick={() => onInvite(sparId, query.trim(), "email")}
            className="w-full flex items-center justify-between p-2 bg-primary-50/50 rounded-xl hover:bg-primary-50 transition-colors"
          >
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-primary-50 flex items-center justify-center"><Plus size={12} className="text-primary-400" /></div>
              <div className="text-left">
                <p className="text-[10px] font-bold text-primary-600">Invite by email</p>
                <p className="text-[9px] text-primary-300">{query.trim()}</p>
              </div>
            </div>
          </button>
        )}

        {searching ? (
          <div className="py-4 text-center"><Activity size={16} className="animate-spin mx-auto text-primary-300" /></div>
        ) : results.length > 0 ? (
          results.map((u) => (
            <div key={u.userId} className="flex items-center justify-between p-2 bg-primary-50/50 rounded-xl">
              <div className="flex items-center gap-2">
                <img src={avatarUrlFromApi(u.avatarURL) || "/1.webp"} className="w-7 h-7 rounded-full border border-white shadow-sm object-cover" />
                <div>
                  <p className="text-[10px] font-bold text-primary-600">{u.fullName}</p>
                  <p className="text-[9px] text-primary-300">@{u.username}</p>
                </div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => handleInvite(u.userId, "debater")}
                  className="px-2 py-1 bg-secondary-50 text-secondary-300 rounded-lg text-[9px] font-bold hover:bg-secondary-100 hover:text-white transition-all">
                  Debater
                </button>
                <button onClick={() => handleInvite(u.userId, "judge")}
                  className="px-2 py-1 bg-primary-50 text-primary-300 rounded-lg text-[9px] font-bold hover:bg-primary-300 hover:text-white transition-all">
                  <Gavel size={10} />
                </button>
              </div>
            </div>
          ))
        ) : query.trim() && !isValidEmail(query.trim()) ? (
          <p className="text-center text-[10px] text-primary-300 py-4">No users found</p>
        ) : null}
      </div>
    </div>
  );
}
