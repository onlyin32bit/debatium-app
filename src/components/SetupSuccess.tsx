import { CheckCircle2, ArrowRight } from "lucide-react";
import type { FormState } from "../types";

interface Props {
  data: FormState;
  onFinish: () => void;
}

export function SetupSuccess({ data, onFinish }: Props) {
  // Compute some basic stats to show
  const debatesWon = data.experience.filter(e => e.debaterDetails?.achievement === "Champion").length;
  
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center max-w-2xl mx-auto">
      {/* Big Check Icon */}
      <div className="w-20 h-20 bg-[#FCE7EF] rounded-3xl flex items-center justify-center mb-6 shadow-sm">
        <div className="w-10 h-10 bg-[#8C3A7A] rounded-full flex items-center justify-center text-white">
           <CheckCircle2 size={24} />
        </div>
      </div>

      <h1 className="text-4xl font-black text-[#8C3A7A] tracking-tight mb-4">
        Profile set up!
      </h1>
      <p className="text-gray-600 text-sm font-medium leading-relaxed max-w-md mx-auto mb-12">
        Your intellectual blueprint is now active. To begin engaging in high-stakes forums, please define your availability for upcoming sparring sessions.
      </p>

      {/* User Info Card */}
      <div className="flex flex-col md:flex-row items-center md:items-stretch gap-8 w-full max-w-lg mx-auto mb-12">
        <div className="w-48 h-48 shrink-0 rounded-2xl overflow-hidden shadow-lg border border-gray-100">
           <img 
              src={data.basicInfo.avatarUrl || "https://api.dicebear.com/7.x/notionists/svg?seed=Felix"} 
              alt="Avatar" 
              className="w-full h-full object-cover" 
           />
        </div>
        <div className="flex-1 flex flex-col justify-center text-left space-y-4">
           <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">AUTHENTICATED IDENTITY</p>
              <div className="flex items-center gap-3">
                 <h2 className="text-2xl font-black text-gray-900">{data.basicInfo.fullName || "User"}</h2>
                 <span className="px-2 py-0.5 bg-green-600 text-white text-[10px] font-bold rounded-full uppercase shadow-sm">LEVEL 04 PRO</span>
              </div>
           </div>
           
           <div className="grid grid-cols-2 gap-4">
              <div>
                 <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">PRIMARY ROLE</p>
                 <p className="text-sm font-bold text-gray-700">First Speaker</p>
              </div>
              <div>
                 <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">HISTORY</p>
                 <p className="text-sm font-bold text-gray-700">{data.experience.length} Tournaments</p>
              </div>
           </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-6">
         <button 
           onClick={onFinish}
           className="px-6 py-3.5 bg-[#8C3A7A] text-white font-bold text-sm tracking-wide rounded-lg hover:bg-[#7a326a] transition-all shadow-md flex items-center gap-2"
         >
           Set Up My Availability <ArrowRight size={16} />
         </button>
         <button 
           onClick={onFinish}
           className="px-6 py-3.5 text-[#8C3A7A] font-bold text-sm hover:bg-[#FCE7EF]/50 rounded-lg transition-all"
         >
           Back home
         </button>
      </div>
    </div>
  );
}
