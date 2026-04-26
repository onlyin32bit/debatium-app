import { useState, useRef } from "react";
import { Camera } from "lucide-react";
import type { BasicInfoData, ValidationErrors } from "../types";
import { AVATAR_PRESETS } from "../utils/apiMappers";

interface Props {
  data: BasicInfoData;
  onChange: (data: BasicInfoData) => void;
  errors: ValidationErrors["basicInfo"];
}

export function BasicInfo({ data, onChange, errors }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      // In a real app we would upload the file here and get a URL.
      // For now we'll just set it as a preview blob or use a random preset to simulate.
      const preset = AVATAR_PRESETS[Math.floor(Math.random() * AVATAR_PRESETS.length)];
      onChange({ ...data, avatarUrl: preset });
    }
  };

  return (
    <div className="flex flex-col md:flex-row items-start gap-12 md:gap-24 mt-8">
      {/* Left: Avatar Upload */}
      <div className="w-full md:w-48 shrink-0 flex flex-col items-center">
        <div className="relative w-40 h-40 rounded-3xl overflow-hidden bg-gray-100 mb-6 border-4 border-white shadow-sm">
          <img 
             src={data.avatarUrl || "https://api.dicebear.com/7.x/notionists/svg?seed=Felix"} 
             alt="Profile" 
             className="w-full h-full object-cover" 
          />
          <button 
             type="button" 
             onClick={() => fileInputRef.current?.click()}
             className="absolute bottom-2 right-2 bg-[#8C3A7A] text-white p-2 rounded-lg shadow-md hover:bg-[#7a326a] transition-colors"
          >
            <Camera size={16} />
          </button>
        </div>
        
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/jpeg, image/png" 
          onChange={handleFileChange} 
        />
        
        <div className="w-full space-y-2">
          <button 
             type="button" 
             onClick={() => fileInputRef.current?.click()}
             className="w-full py-2.5 bg-[#8C3A7A] text-white text-xs font-bold rounded-lg shadow-sm hover:bg-[#7a326a] transition-colors"
          >
            Upload Photo
          </button>
          <button 
             type="button" 
             onClick={() => onChange({ ...data, avatarUrl: "" })}
             className="w-full py-2.5 bg-white border border-gray-300 text-gray-800 text-xs font-bold rounded-lg hover:bg-gray-50 transition-colors"
          >
            Remove current
          </button>
        </div>
        <p className="text-[10px] text-gray-400 font-bold mt-4 uppercase tracking-wider">
          JPEG OR PNG. MAX SIZE 2MB.
        </p>
      </div>

      {/* Right: Form Fields */}
      <div className="flex-1 w-full space-y-8 max-w-lg">
        <h3 className="text-[10px] font-bold text-[#8C3A7A] uppercase tracking-widest mb-6">
          FUNDAMENTAL IDENTITY
        </h3>

        <div className="space-y-1">
          <label className="text-[10px] font-bold text-gray-800 uppercase tracking-widest">
            FULL NAME *
          </label>
          <input 
            type="text" 
            value={data.fullName} 
            maxLength={100} 
            onChange={(e) => onChange({ ...data, fullName: e.target.value })}
            className={`w-full py-3 bg-transparent border-b-2 text-sm text-gray-800 outline-none transition-colors ${errors.fullName ? "border-red-400" : "border-[#8C3A7A] focus:border-[#8C3A7A]"}`}
            placeholder="e.g. Julian Sterling" 
          />
          {errors.fullName && <p className="text-[10px] text-red-500 font-bold uppercase mt-1">{errors.fullName}</p>}
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-bold text-gray-800 uppercase tracking-widest">
            USERNAME *
          </label>
          <div className="relative">
             <span className="absolute left-0 top-1/2 -translate-y-1/2 text-[#8C3A7A] text-sm font-bold">@</span>
             <input 
               type="text" 
               value={(data.username || "").startsWith('@') ? (data.username || "").slice(1) : (data.username || "")} 
               onChange={(e) => onChange({ ...data, username: `@${e.target.value.replace(/^@/, '')}` })}
               className={`w-full pl-5 py-3 bg-transparent border-b text-sm text-gray-600 outline-none transition-colors ${errors.username ? "border-red-400" : "border-gray-300 focus:border-[#8C3A7A]"}`}
               placeholder="j_sterling_architect" 
             />
          </div>
          {errors.username && <p className="text-[10px] text-red-500 font-bold uppercase mt-1">{errors.username}</p>}
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-bold text-gray-800 uppercase tracking-widest">
            INSTITUTION
          </label>
          <input 
            type="text" 
            maxLength={200} 
            value={data.institution || ""} 
            onChange={(e) => onChange({ ...data, institution: e.target.value })}
            className="w-full py-3 bg-transparent border-b border-gray-300 text-sm text-gray-600 outline-none focus:border-[#8C3A7A] transition-colors"
            placeholder="Oxford Union or Independent Researcher" 
          />
        </div>
      </div>
    </div>
  );
}
