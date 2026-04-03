import { useState } from "react";
import { User, Mail, AtSign, Building2, X } from "lucide-react";
import type { BasicInfoData, ValidationErrors } from "../types";
import { AVATAR_PRESETS } from "../utils/apiMappers";

interface Props {
  data: BasicInfoData;
  onChange: (data: BasicInfoData) => void;
  errors: ValidationErrors["basicInfo"];
}

export function BasicInfo({ data, onChange, errors }: Props) {
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
        <div className="shrink-0">
          <div className="relative w-24">
            <div className="w-24 h-24 rounded-[2rem] overflow-hidden border-4 border-white shadow-xl bg-primary-50">
              <img src={data.avatarUrl || AVATAR_PRESETS[0]} alt="Profile" className="w-full h-full object-cover" />
            </div>
            <button type="button" onClick={() => setShowAvatarPicker(true)}
              className="absolute -bottom-2 -right-2 bg-primary-600 text-white p-2 rounded-xl shadow-md border-2 border-white hover:scale-110 transition-transform cursor-pointer text-xs font-bold">
              ✏️
            </button>
          </div>
        </div>
        <div className="flex-1 space-y-3">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-primary-300/10 rounded-full text-primary-300 mt-1"><User size={20} /></div>
            <div>
              <h2 className="text-2xl font-bold text-primary-600 tracking-tight mb-2">Basic Info</h2>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-primary-50 text-primary-400 text-xs font-bold rounded-full border border-primary-300/20">Judge level: {data.judgeLevel || "Novice"}</span>
                <span className="px-3 py-1 bg-primary-50 text-primary-400 text-xs font-bold rounded-full border border-primary-300/20">Debater level: {data.debaterLevel || "Novice"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showAvatarPicker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => setShowAvatarPicker(false)}>
          <div className="bg-white rounded-3xl shadow-2xl p-6 w-[320px]" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-primary-600">Choose Avatar</h3>
              <button type="button" onClick={() => setShowAvatarPicker(false)} className="p-1.5 rounded-lg hover:bg-primary-50 text-primary-400 hover:text-primary-300 transition-colors"><X size={16} /></button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {AVATAR_PRESETS.map((url, idx) => (
                <button key={idx} type="button" onClick={() => { onChange({ ...data, avatarUrl: url }); setShowAvatarPicker(false); }}
                  className={`w-full aspect-square rounded-2xl overflow-hidden border-2 transition-all hover:scale-105 ${data.avatarUrl === url ? "border-primary-300 shadow-md shadow-primary-50" : "border-transparent hover:border-primary-200"}`}>
                  <img src={url} alt={`Avatar ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-1 md:col-span-2">
          <label className="text-sm font-medium text-primary-400 ml-1">Full Name</label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><User size={16} className="text-primary-400/50 group-focus-within:text-primary-300 transition-colors" /></div>
            <input type="text" value={data.fullName} maxLength={100} onChange={(e) => onChange({ ...data, fullName: e.target.value })}
              className={`w-full pl-10 pr-4 py-3.5 bg-primary-50 border text-primary-600 font-medium ${errors.fullName ? "border-red-400 ring-2 ring-red-100" : "border-white focus:ring-2 focus:ring-primary-200"} rounded-xl outline-none transition-all placeholder-primary-400/30 shadow-inner`}
              placeholder="Nguyen Van A" />
          </div>
          {errors.fullName && <p className="text-xs text-red-500 ml-1">{errors.fullName}</p>}
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-primary-400 ml-1">Email</label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><Mail size={16} className="text-primary-400/50" /></div>
            <input type="email" value={data.email || ""} readOnly className="w-full pl-10 pr-4 py-3.5 bg-primary-50/50 border border-white text-primary-600/50 font-medium rounded-xl outline-none cursor-not-allowed shadow-inner" />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-primary-400 ml-1">Username</label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><AtSign size={16} className="text-primary-400/50 group-focus-within:text-primary-300 transition-colors" /></div>
            <input type="text" value={data.username} onChange={(e) => onChange({ ...data, username: e.target.value })}
              className={`w-full pl-10 pr-4 py-3.5 bg-primary-50 border text-primary-600 font-medium ${errors.username ? "border-red-400 ring-2 ring-red-100" : "border-white focus:ring-2 focus:ring-primary-200"} rounded-xl outline-none transition-all placeholder-primary-400/30 shadow-inner`}
              placeholder="unique_user_123" />
          </div>
          {errors.username && <p className="text-xs text-red-500 ml-1">{errors.username}</p>}
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-primary-400 ml-1 flex items-center gap-2"><Building2 size={16} /> Institution <span className="text-primary-400/60 font-normal">(Optional)</span></label>
          <input type="text" maxLength={200} value={data.institution || ""} onChange={(e) => onChange({ ...data, institution: e.target.value })}
            className="w-full px-4 py-3.5 bg-primary-50 border border-white text-primary-600 font-medium rounded-xl outline-none focus:ring-2 focus:ring-primary-200 transition-all placeholder-primary-400/30 shadow-inner"
            placeholder="e.g. Yale Debate" />
        </div>
      </div>
    </div>
  );
}
